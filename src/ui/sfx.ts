import type { CardType, ElementTag, WorldId } from '../core/types';

export type AudioScene = 'title' | 'explore' | 'combat' | 'boss';

const BGM_PREF_KEY = 'baishi-wending-bgm-v2';
const MUTE_PREF_KEY = 'baishi-wending-mute-v2';
const SFX_VOL_KEY = 'baishi-wending-sfx-vol';
const BGM_VOL_KEY = 'baishi-wending-bgm-vol';
const VISUAL_PREF_KEY = 'baishi-wending-visual-prefs';

export interface VisualPrefs {
  reducedShake: boolean;
  lowPowerParticles: boolean;
}

export function getVisualPrefs(): VisualPrefs {
  try {
    const raw = localStorage.getItem(VISUAL_PREF_KEY);
    if (!raw) return { reducedShake: false, lowPowerParticles: false };
    const p = JSON.parse(raw) as Partial<VisualPrefs>;
    return {
      reducedShake: Boolean(p.reducedShake),
      lowPowerParticles: Boolean(p.lowPowerParticles),
    };
  } catch {
    return { reducedShake: false, lowPowerParticles: false };
  }
}

export function setVisualPrefs(next: VisualPrefs): void {
  try {
    localStorage.setItem(VISUAL_PREF_KEY, JSON.stringify(next));
  } catch {}
}

// 三界五声调式音高表（Hz）：人界 D 宫清幽调、灵界 B 羽苍茫调、仙界 F# 徵/仙乐恢弘调
const SCALES: Record<WorldId, number[]> = {
  mortal: [146.83, 164.81, 185.0, 220.0, 246.94, 293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0, 1174.66],
  spirit: [123.47, 146.83, 164.81, 185.0, 220.0, 246.94, 293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 987.77],
  immortal: [185.0, 207.65, 233.08, 277.18, 311.13, 369.99, 415.3, 466.16, 554.37, 622.25, 739.99, 830.61, 932.33, 1108.73, 1479.98],
};

class AAAXianxiaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxDryBus: GainNode | null = null;
  private sfxRoomSend: GainNode | null = null;
  private sfxHallSend: GainNode | null = null;
  private bgmDuckBus: GainNode | null = null;
  private bgmMasterBus: GainNode | null = null;
  private driveCurve: Float32Array<ArrayBuffer> | null = null;

  private pinkNoiseBuf: AudioBuffer | null = null;
  private whiteNoiseBuf: AudioBuffer | null = null;
  private pluckCache = new Map<number, AudioBuffer>();

  private sfxMuted: boolean = (() => {
    try {
      return localStorage.getItem(MUTE_PREF_KEY) === '1';
    } catch {
      return false;
    }
  })();

  // 默认开启自适应仙乐，首次点击交互自动唤醒 AudioContext 并淡入
  private bgmEnabled: boolean = (() => {
    try {
      return localStorage.getItem(BGM_PREF_KEY) !== '0';
    } catch {
      return true;
    }
  })();

  private sfxVol: number = (() => {
    try {
      const v = Number(localStorage.getItem(SFX_VOL_KEY));
      return Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0.9;
    } catch {
      return 0.9;
    }
  })();

  private bgmVol: number = (() => {
    try {
      const v = Number(localStorage.getItem(BGM_VOL_KEY));
      return Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0.72;
    } catch {
      return 0.72;
    }
  })();

  public getVolumes(): { sfx: number; bgm: number } {
    return { sfx: this.sfxVol, bgm: this.bgmVol };
  }

  public setSfxVolume(vol: number): void {
    this.sfxVol = Math.max(0, Math.min(1, vol));
    try {
      localStorage.setItem(SFX_VOL_KEY, String(this.sfxVol));
    } catch {}
    if (this.sfxDryBus && this.ctx) {
      // audio-design Pattern 1: 平方听感曲线（gain = v * v），保证 0~100% 滑块听感均匀
      const curved = this.sfxVol <= 0.001 ? 0.0001 : Math.max(0.0001, this.sfxVol * this.sfxVol * 0.95);
      this.sfxDryBus.gain.setTargetAtTime(curved, this.ctx.currentTime, 0.03);
    }
  }

  public setBgmVolume(vol: number): void {
    this.bgmVol = Math.max(0, Math.min(1, vol));
    try {
      localStorage.setItem(BGM_VOL_KEY, String(this.bgmVol));
    } catch {}
    if (this.bgmMasterBus && this.ctx) {
      const curved = this.bgmVol <= 0.001 ? 0.0001 : Math.max(0.0001, this.bgmVol * this.bgmVol * 0.48);
      const target = this.bgmEnabled && !this.sfxMuted ? curved : 0.0001;
      this.bgmMasterBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
    }
  }

  private scene: AudioScene = 'title';
  private world: WorldId = 'mortal';
  private lowHpDanger = false;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;
  private windSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private roundRobin = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const c = new AudioCtx();
      this.ctx = c;

      // 1. 温暖磁带软削波曲线（赋予打击乐与雷法饱满谐波，消除数码干瘪感）
      const curveLen = 2048;
      const curve = new Float32Array(new ArrayBuffer(curveLen * 4));
      for (let i = 0; i < curveLen; i++) {
        const x = (i * 2) / curveLen - 1;
        curve[i] = Math.tanh(x * 1.65);
      }
      this.driveCurve = curve;

      // 2. 母带级防削波压限器
      const limiter = c.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.knee.value = 10;
      limiter.ratio.value = 10;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.14;

      const master = c.createGain();
      master.gain.value = this.sfxMuted ? 0.0001 : 0.9;

      // 3. 双混响空间架构：近场木石早期反射 (0.32s) + 昆仑云谷大堂混响 (2.1s)
      const sfxDry = c.createGain();
      sfxDry.gain.value = 0.92;

      const roomSend = c.createGain();
      roomSend.gain.value = 0.28;
      const roomConv = c.createConvolver();
      roomConv.buffer = this.createStereoImpulse(c, 0.32, 3.8, 4200);

      const hallSend = c.createGain();
      hallSend.gain.value = 0.36;
      const hallConv = c.createConvolver();
      hallConv.buffer = this.createStereoImpulse(c, 2.15, 2.3, 2800);

      // 4. BGM 专用总线 + Sidechain Ducking（大招/共鸣时自动闪避压低 BGM，突出打击感！）
      const bgmDuck = c.createGain();
      bgmDuck.gain.value = 1.0;
      const bgmMaster = c.createGain();
      bgmMaster.gain.value = this.bgmEnabled && !this.sfxMuted ? 0.58 : 0.0001;

      sfxDry.connect(master);
      roomSend.connect(roomConv);
      roomConv.connect(master);
      hallSend.connect(hallConv);
      hallConv.connect(master);

      bgmDuck.connect(bgmMaster);
      bgmMaster.connect(master);
      bgmMaster.connect(hallSend);

      master.connect(limiter);
      limiter.connect(c.destination);

      this.masterGain = master;
      this.sfxDryBus = sfxDry;
      this.sfxRoomSend = roomSend;
      this.sfxHallSend = hallSend;
      this.bgmDuckBus = bgmDuck;
      this.bgmMasterBus = bgmMaster;

      this.pinkNoiseBuf = this.createPinkNoiseBuffer(c, 2.5);
      this.whiteNoiseBuf = this.createWhiteNoiseBuffer(c, 1.5);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.bgmEnabled && !this.sfxMuted && this.schedulerTimer === null) {
      this.startAdaptiveSoundtrack();
    }
    return this.ctx;
  }

  /** 立体声真实空间脉冲响应（带高频自然空气吸收阻尼） */
  private createStereoImpulse(c: AudioContext, duration: number, decay: number, dampFreq: number): AudioBuffer {
    const length = Math.floor(c.sampleRate * duration);
    const impulse = c.createBuffer(2, length, c.sampleRate);
    const alpha = Math.min(0.92, (2 * Math.PI * dampFreq) / c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // 模拟早期反射簇 + 丝滑尾音
        const early = i < c.sampleRate * 0.04 && i % 190 < 8 ? 1.45 : 1.0;
        const env = Math.pow(1 - t, decay) * early;
        const raw = (Math.random() * 2 - 1) * env * 0.48;
        lp = lp + alpha * (raw - lp);
        data[i] = lp;
      }
    }
    return impulse;
  }

  private createPinkNoiseBuffer(c: AudioContext, duration: number): AudioBuffer {
    const length = Math.floor(c.sampleRate * duration);
    const buf = c.createBuffer(1, length, c.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      b3 = 0.1848 * white;
      data[i] = (b0 + b1 + b2 + b3) * 0.18;
    }
    return buf;
  }

  private createWhiteNoiseBuffer(c: AudioContext, duration: number): AudioBuffer {
    const length = Math.floor(c.sampleRate * duration);
    const buf = c.createBuffer(1, length, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.75;
    }
    return buf;
  }

  /**
   * Karplus-Strong 物理弦振动波导合成（真实还原古琴/琵琶拨弦指甲瞬态与丝桐琴腔尾韵！）
   */
  private getPluckedStringBuffer(c: AudioContext, freq: number, brightness = 0.52): AudioBuffer {
    const key = Math.round(freq * 10) * 100 + Math.round(brightness * 100);
    const cached = this.pluckCache.get(key);
    if (cached) return cached;

    const duration = 2.4;
    const length = Math.floor(c.sampleRate * duration);
    const buf = c.createBuffer(1, length, c.sampleRate);
    const out = buf.getChannelData(0);
    const period = Math.max(8, Math.round(c.sampleRate / freq));
    const ring = new Float32Array(period);

    // 拨弦激励：短促拨片冲击 + 粉噪泛音
    for (let i = 0; i < period; i++) {
      const pos = i / period;
      const pluckShape = Math.sin(pos * Math.PI);
      ring[i] = (Math.random() * 2 - 1) * pluckShape * 0.9;
    }

    let prev = 0;
    const stretch = 0.9945 - (1 - brightness) * 0.008;
    for (let i = 0; i < length; i++) {
      const idx = i % period;
      const curr = ring[idx];
      out[i] = curr;
      // 低通阻尼反馈环路
      const avg = (curr * brightness + prev * (1 - brightness)) * stretch;
      ring[idx] = avg;
      prev = curr;
    }

    if (this.pluckCache.size > 96) this.pluckCache.clear();
    this.pluckCache.set(key, buf);
    return buf;
  }

  private nextRR(spread = 0.035): number {
    this.roundRobin = (this.roundRobin + 1) % 5;
    const offsets = [-1, 0.6, -0.4, 0.9, 0.15];
    return 1 + offsets[this.roundRobin] * spread;
  }

  private jitter(base: number, pct = 0.03): number {
    return base * (1 + (Math.random() * 2 - 1) * pct);
  }

  /** 侧链闪避（Sidechain Ducking）：重音爆发时瞬时压低 BGM，制造 3A 大片级冲击呼吸感 */
  private duckBgm(depth = 0.38, holdSec = 0.18, releaseSec = 0.45) {
    if (!this.ctx || !this.bgmDuckBus) return;
    const t = this.ctx.currentTime;
    const g = this.bgmDuckBus.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(depth, t + 0.018);
    g.setValueAtTime(depth, t + holdSec);
    g.linearRampToValueAtTime(1.0, t + holdSec + releaseSec);
  }

  /** 统一 3D 声像与双混响空间路由（支持左我方 -0.42 / 右敌方 +0.42 立体声场摆位） */
  private routeSfx(node: AudioNode, opts: { pan?: number; room?: number; hall?: number; toBgm?: boolean } = {}) {
    const c = this.ctx;
    if (!c || !this.sfxDryBus || !this.sfxRoomSend || !this.sfxHallSend) return;

    let tail: AudioNode = node;
    if (opts.pan !== undefined && typeof c.createStereoPanner === 'function') {
      const panner = c.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, opts.pan));
      tail.connect(panner);
      tail = panner;
    }

    if (opts.toBgm && this.bgmDuckBus) {
      tail.connect(this.bgmDuckBus);
      return;
    }

    tail.connect(this.sfxDryBus);
    if ((opts.room ?? 0.25) > 0) {
      const rs = c.createGain();
      rs.gain.value = opts.room ?? 0.25;
      tail.connect(rs);
      rs.connect(this.sfxRoomSend);
    }
    if ((opts.hall ?? 0.2) > 0) {
      const hs = c.createGain();
      hs.gain.value = opts.hall ?? 0.2;
      tail.connect(hs);
      hs.connect(this.sfxHallSend);
    }
  }

  // ==================== 物理建模国风乐器群 ====================

  /** 弹奏物理建模古琴/琵琶弦音 */
  private playString(
    freq: number,
    opts: { delay?: number; volume?: number; brightness?: number; pan?: number; hall?: number; toBgm?: boolean } = {},
  ) {
    const c = this.ensureContext();
    if (!c || this.sfxMuted) return;
    const t = c.currentTime + (opts.delay ?? 0);
    const src = c.createBufferSource();
    src.buffer = this.getPluckedStringBuffer(c, freq, opts.brightness ?? 0.56);
    src.playbackRate.setValueAtTime(this.jitter(1, 0.004), t);

    // 琴箱木腔共振峰
    const body = c.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 285;
    body.Q.value = 1.6;
    body.gain.value = 3.5;

    const gain = c.createGain();
    gain.gain.setValueAtTime(opts.volume ?? 0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 2.2);

    src.connect(body);
    body.connect(gain);
    this.routeSfx(gain, {
      pan: opts.pan ?? 0,
      room: 0.25,
      hall: opts.hall ?? 0.55,
      toBgm: opts.toBgm,
    });
    src.start(t);
    src.stop(t + 2.3);
  }

  /** 吹奏空灵洞箫/竹笛（含唇齿气声 Chiff 与自然气息颤音 Vibrato） */
  private playXiaoFlute(
    freq: number,
    duration: number,
    opts: { delay?: number; volume?: number; pan?: number; toBgm?: boolean } = {},
  ) {
    const c = this.ensureContext();
    if (!c || !this.pinkNoiseBuf || this.sfxMuted) return;
    const t = c.currentTime + (opts.delay ?? 0);
    const vol = opts.volume ?? 0.07;

    const osc = c.createOscillator();
    const harm = c.createOscillator();
    osc.type = 'sine';
    harm.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.988, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.09); // 自然滑音起腔
    harm.frequency.setValueAtTime(freq * 2, t);

    // 洞箫自然颤音 LFO
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = 5.1;
    lfoGain.gain.setValueAtTime(0, t);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.011, t + Math.min(0.45, duration * 0.4));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    // 竹管气息声
    const breath = c.createBufferSource();
    breath.buffer = this.pinkNoiseBuf;
    breath.loop = true;
    const bf = c.createBiquadFilter();
    bf.type = 'bandpass';
    bf.frequency.value = freq * 2.5;
    bf.Q.value = 5.5;
    const bg = c.createGain();
    bg.gain.setValueAtTime(0.0001, t);
    bg.gain.linearRampToValueAtTime(vol * 0.35, t + 0.06);
    bg.gain.exponentialRampToValueAtTime(vol * 0.12, t + duration);

    const harmGain = c.createGain();
    harmGain.gain.value = 0.18;

    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.14);
    env.gain.setValueAtTime(vol * 0.88, t + Math.max(0.16, duration - 0.25));
    env.gain.exponentialRampToValueAtTime(0.0006, t + duration);

    osc.connect(env);
    harm.connect(harmGain);
    harmGain.connect(env);
    breath.connect(bf);
    bf.connect(bg);
    bg.connect(env);

    this.routeSfx(env, { pan: opts.pan ?? -0.15, room: 0.2, hall: 0.78, toBgm: opts.toBgm });

    osc.start(t);
    harm.start(t);
    lfo.start(t);
    breath.start(t, Math.random());
    osc.stop(t + duration + 0.05);
    harm.stop(t + duration + 0.05);
    lfo.stop(t + duration + 0.05);
    breath.stop(t + duration + 0.05);
  }

  /** 曾侯乙青铜编钟 / 玉磬双音 FM 调制合成 */
  private playBianzhong(
    freq: number,
    duration: number,
    opts: { delay?: number; volume?: number; pan?: number; hall?: number; toBgm?: boolean } = {},
  ) {
    const c = this.ensureContext();
    if (!c || this.sfxMuted) return;
    const t = c.currentTime + (opts.delay ?? 0);
    const vol = opts.volume ?? 0.1;

    const carrier = c.createOscillator();
    const modulator = c.createOscillator();
    const modGain = c.createGain();

    carrier.type = 'sine';
    modulator.type = 'sine';
    carrier.frequency.setValueAtTime(freq, t);
    // 非整数泛音比塑造真实青铜钟磬余韵
    modulator.frequency.setValueAtTime(freq * 2.414, t);

    modGain.gain.setValueAtTime(freq * 1.85, t);
    modGain.gain.exponentialRampToValueAtTime(freq * 0.08, t + duration * 0.65);

    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0006, t + duration);

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);

    this.routeSfx(env, { pan: opts.pan ?? 0.15, room: 0.3, hall: opts.hall ?? 0.72, toBgm: opts.toBgm });

    carrier.start(t);
    modulator.start(t);
    carrier.stop(t + duration + 0.04);
    modulator.stop(t + duration + 0.04);
  }

  /** 中国大堂鼓 / 雷音战鼓（次低频胸腔重锤 + 牛皮鼓面瞬态） */
  private playTanggu(
    opts: { delay?: number; pitch?: number; volume?: number; pan?: number; toBgm?: boolean; heavy?: boolean } = {},
  ) {
    const c = this.ensureContext();
    if (!c || !this.whiteNoiseBuf || this.sfxMuted) return;
    const t = c.currentTime + (opts.delay ?? 0);
    const base = opts.pitch ?? 96;
    const vol = opts.volume ?? 0.24;

    const body = c.createOscillator();
    body.type = 'sine';
    body.frequency.setValueAtTime(base * 1.55, t);
    body.frequency.exponentialRampToValueAtTime(base * 0.44, t + (opts.heavy ? 0.36 : 0.22));

    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0008, t + (opts.heavy ? 0.46 : 0.28));

    // 牛皮鼓面敲击瞬态
    const skin = c.createBufferSource();
    skin.buffer = this.whiteNoiseBuf;
    const sf = c.createBiquadFilter();
    sf.type = 'bandpass';
    sf.frequency.value = this.jitter(580, 0.08);
    sf.Q.value = 1.8;
    const sg = c.createGain();
    sg.gain.setValueAtTime(vol * 0.55, t);
    sg.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);

    if (opts.heavy && this.driveCurve) {
      const shaper = c.createWaveShaper();
      shaper.curve = this.driveCurve;
      body.connect(shaper);
      shaper.connect(env);
    } else {
      body.connect(env);
    }
    skin.connect(sf);
    sf.connect(sg);
    sg.connect(env);

    this.routeSfx(env, {
      pan: opts.pan ?? 0,
      room: 0.38,
      hall: opts.heavy ? 0.52 : 0.24,
      toBgm: opts.toBgm,
    });

    body.start(t);
    skin.start(t, Math.random() * 0.4, 0.06);
    body.stop(t + 0.5);
  }

  /** 竹梆 / 木鱼清脆节奏击打 */
  private playWoodClack(delay = 0, freq = 1120, volume = 0.055, pan = 0.25, toBgm = false) {
    const c = this.ensureContext();
    if (!c || this.sfxMuted) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.jitter(freq, 0.03), t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.68, t + 0.035);
    const g = c.createGain();
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);
    osc.connect(g);
    this.routeSfx(g, { pan, room: 0.35, hall: 0.15, toBgm });
    osc.start(t);
    osc.stop(t + 0.05);
  }

  /** 滤波噪声层（剑风、雷暴、烈焰、寒潮、碎石、符纸） */
  private noiseSweep(opts: {
    delay?: number;
    duration: number;
    white?: boolean;
    filterType: BiquadFilterType;
    freqStart: number;
    freqEnd: number;
    q?: number;
    volume: number;
    attack?: number;
    pan?: number;
    hall?: number;
    distort?: boolean;
  }) {
    const c = this.ensureContext();
    const buf = opts.white ? this.whiteNoiseBuf : this.pinkNoiseBuf;
    if (!c || !buf || this.sfxMuted) return;
    const t = c.currentTime + (opts.delay ?? 0);

    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = c.createBiquadFilter();
    filter.type = opts.filterType;
    filter.Q.value = opts.q ?? 1.4;
    filter.frequency.setValueAtTime(this.jitter(opts.freqStart, 0.05), t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(35, opts.freqEnd), t + opts.duration);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(opts.volume, t + (opts.attack ?? 0.008));
    gain.gain.exponentialRampToValueAtTime(0.0007, t + opts.duration);

    src.connect(filter);
    if (opts.distort && this.driveCurve) {
      const shaper = c.createWaveShaper();
      shaper.curve = this.driveCurve;
      filter.connect(shaper);
      shaper.connect(gain);
    } else {
      filter.connect(gain);
    }

    this.routeSfx(gain, { pan: opts.pan ?? 0, room: 0.32, hall: opts.hall ?? 0.35 });
    src.start(t, Math.random() * 0.8);
    src.stop(t + opts.duration + 0.04);
  }

  // ==================== 四态三界自适应互动配乐引擎（Lookahead 无漂移节拍器） ====================

  setScene(scene: AudioScene, world: WorldId = 'mortal', lowHpDanger = false) {
    const worldChanged = this.world !== world;
    this.scene = scene;
    this.world = world;
    this.lowHpDanger = lowHpDanger;

    if (this.windFilter && this.ctx) {
      const targetFreq = scene === 'boss' ? 420 : scene === 'combat' ? 320 : world === 'immortal' ? 360 : 240;
      this.windFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.8);
    }
    if (worldChanged && this.ctx) {
      // 跨界或换章时轻轻拂过一缕仙磬泛音
      const scale = SCALES[world];
      this.playBianzhong(scale[7], 1.6, { volume: 0.035, toBgm: true });
    }
  }

  private startAdaptiveSoundtrack() {
    const c = this.ctx;
    if (!c || !this.pinkNoiseBuf || this.schedulerTimer !== null) return;

    // 持续动态山海云风底景（随场景自动滤波调制）
    const wind = c.createBufferSource();
    wind.buffer = this.pinkNoiseBuf;
    wind.loop = true;
    const wf = c.createBiquadFilter();
    wf.type = 'bandpass';
    wf.frequency.value = 240;
    wf.Q.value = 2.4;
    const wg = c.createGain();
    wg.gain.setValueAtTime(0.0001, c.currentTime);
    wg.gain.linearRampToValueAtTime(0.022, c.currentTime + 1.8);

    wind.connect(wf);
    wf.connect(wg);
    this.routeSfx(wg, { toBgm: true });
    wind.start();

    this.windSource = wind;
    this.windFilter = wf;
    this.windGain = wg;

    this.nextStepTime = c.currentTime + 0.08;
    this.stepIndex = 0;

    const tick = () => {
      if (!this.bgmEnabled || this.sfxMuted || !this.ctx) return;
      const now = this.ctx.currentTime;
      while (this.nextStepTime < now + 0.18) {
        this.scheduleMusicStep(this.stepIndex, Math.max(0, this.nextStepTime - now));
        const stepDur =
          this.scene === 'boss' ? 0.135 : this.scene === 'combat' ? 0.165 : 0.34;
        this.nextStepTime += stepDur;
        this.stepIndex = (this.stepIndex + 1) % 32;
      }
      this.schedulerTimer = window.setTimeout(tick, 75);
    };
    this.schedulerTimer = window.setTimeout(tick, 60);
  }

  private scheduleMusicStep(step: number, delay: number) {
    const scale = SCALES[this.world];
    const barStep = step % 16;

    if (this.scene === 'title' || this.scene === 'explore') {
      // 寻仙/星图态：留白禅意古琴分解 + 悠远洞箫长音 + 仙界编钟星芒
      const arpPattern = [0, -1, 2, -1, 4, -1, 6, -1, 5, -1, 3, -1, 4, -1, -1, -1];
      const deg = arpPattern[barStep];
      if (deg >= 0 && Math.random() < 0.78) {
        const pan = ((barStep % 4) - 1.5) * 0.22;
        this.playString(scale[deg + 3], { delay, volume: 0.068, brightness: 0.48, pan, toBgm: true });
      }
      if (step === 0 || (step === 16 && Math.random() < 0.75)) {
        // 根音低音弦托底
        this.playString(scale[0], { delay, volume: 0.085, brightness: 0.38, pan: 0, toBgm: true });
      }
      if (step === 4) {
        // 洞箫悠远长句
        const xiaoDeg = [5, 6, 7, 8][Math.floor(Math.random() * 4)];
        this.playXiaoFlute(scale[xiaoDeg], 2.1, { delay, volume: 0.048, pan: -0.25, toBgm: true });
      }
      if (this.world === 'immortal' && step === 24) {
        this.playBianzhong(scale[10], 1.8, { delay, volume: 0.028, pan: 0.35, toBgm: true });
      }
      return;
    }

    if (this.scene === 'combat') {
      // 普通/精英斗法态：大堂鼓切分律动 + 琵琶低音疾行 + 剑意五声主旋律
      if (barStep === 0 || barStep === 6 || barStep === 10) {
        this.playTanggu({ delay, pitch: 88, volume: barStep === 0 ? 0.14 : 0.095, toBgm: true });
      }
      if (barStep === 4 || barStep === 12) {
        this.playWoodClack(delay, 1080, 0.04, 0.3, true);
      }
      // 琵琶低音推进（Ostinato）
      if (barStep % 2 === 0) {
        const bassDeg = barStep < 8 ? 0 : barStep < 12 ? 2 : 3;
        this.playString(scale[bassDeg], { delay, volume: 0.062, brightness: 0.66, pan: -0.2, toBgm: true });
      }
      // 斗法旋律拨弦
      const combatMel = [5, -1, 7, 6, -1, 8, -1, 7, 5, -1, 9, -1, 8, 7, 5, -1];
      const mDeg = combatMel[barStep];
      if (mDeg >= 0 && Math.random() < 0.72) {
        this.playString(scale[mDeg], { delay, volume: 0.072, brightness: 0.68, pan: 0.22, toBgm: true });
      }
    } else {
      // Boss / 天劫决战态：高速雷音战鼓双踩 + 青铜警世钟 + 急促琵琶轮指！
      const drumHits = [0, 3, 6, 8, 10, 12, 14];
      if (drumHits.includes(barStep)) {
        this.playTanggu({
          delay,
          pitch: barStep === 0 ? 76 : 92,
          volume: barStep === 0 || barStep === 8 ? 0.18 : 0.11,
          heavy: barStep === 0,
          toBgm: true,
        });
      }
      if (barStep % 4 === 2) {
        this.playWoodClack(delay, 1320, 0.048, -0.32, true);
      }
      if (step === 0) {
        // 镇关大钟轰鸣
        this.playBianzhong(scale[2], 1.6, { delay, volume: 0.055, pan: 0, toBgm: true });
      }
      // 密集琵琶轮指战曲
      const bossMel = [5, 7, 8, 7, 9, 8, 7, 5, 6, 8, 10, 9, 8, 7, 6, 5];
      if (barStep % 2 === 0 || barStep >= 12) {
        const deg = bossMel[barStep];
        this.playString(scale[deg], {
          delay,
          volume: 0.08,
          brightness: 0.76,
          pan: (barStep % 3 - 1) * 0.28,
          toBgm: true,
        });
      }
    }

    // 濒死危急态（HP ≤ 30%）：自动叠加紧迫双心跳低频脉冲！
    if (this.lowHpDanger && (barStep === 0 || barStep === 2)) {
      this.playTanggu({ delay, pitch: 54, volume: barStep === 0 ? 0.15 : 0.1, toBgm: true });
    }
  }

  private stopAdaptiveSoundtrack() {
    if (this.schedulerTimer !== null) {
      clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.windSource && this.windGain && this.ctx) {
      try {
        this.windGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.25);
        this.windSource.stop(this.ctx.currentTime + 0.3);
      } catch {}
      this.windSource = null;
      this.windGain = null;
      this.windFilter = null;
    }
  }

  // ==================== 静音与仙乐开关控制 ====================

  setMuted(value: boolean) {
    this.sfxMuted = value;
    try {
      localStorage.setItem(MUTE_PREF_KEY, value ? '1' : '0');
    } catch {}
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(value ? 0.0001 : 0.9, this.ctx.currentTime, 0.04);
    }
    if (value) this.stopAdaptiveSoundtrack();
    else if (this.bgmEnabled && this.ctx) this.startAdaptiveSoundtrack();
  }

  isMuted() {
    return this.sfxMuted;
  }

  isBgmEnabled() {
    return this.bgmEnabled;
  }

  setBgmEnabled(enabled: boolean) {
    this.bgmEnabled = enabled;
    try {
      localStorage.setItem(BGM_PREF_KEY, enabled ? '1' : '0');
    } catch {}
    const c = this.ensureContext();
    if (c && this.bgmMasterBus) {
      this.bgmMasterBus.gain.setTargetAtTime(enabled && !this.sfxMuted ? 0.58 : 0.0001, c.currentTime, 0.12);
    }
    if (enabled && !this.sfxMuted) {
      this.startAdaptiveSoundtrack();
    } else {
      this.stopAdaptiveSoundtrack();
    }
  }

  // ==================== 3A 精细拟音（Foley）与分层神通打击音效 ====================

  /** 温润和田玉简轻叩（带 5 组微变调轮替，连续点击绝不机械重复！） */
  click() {
    const rr = this.nextRR(0.045);
    this.playBianzhong(1360 * rr, 0.075, { volume: 0.042, hall: 0.18, pan: (Math.random() - 0.5) * 0.2 });
    this.playWoodClack(0, 1850 * rr, 0.025, 0);
  }

  /** 手牌点选抬起：丝帛宣纸摩挲 + 灵气微鸣 */
  cardSelect() {
    const rr = this.nextRR(0.04);
    this.noiseSweep({
      duration: 0.085,
      white: true,
      filterType: 'bandpass',
      freqStart: 1800 * rr,
      freqEnd: 3400 * rr,
      q: 2.2,
      volume: 0.055,
      attack: 0.004,
      hall: 0.12,
    });
    this.playString(SCALES[this.world][8] * rr, { volume: 0.055, brightness: 0.65, hall: 0.25 });
  }

  /** 发牌/抽牌扇面刷刷声 */
  cardDraw(count = 3) {
    const n = Math.min(5, Math.max(1, count));
    for (let i = 0; i < n; i++) {
      const d = i * 0.045;
      const pan = -0.35 + (i / n) * 0.7;
      this.noiseSweep({
        delay: d,
        duration: 0.065,
        white: true,
        filterType: 'bandpass',
        freqStart: 2200 + i * 220,
        freqEnd: 4200,
        q: 2.6,
        volume: 0.048,
        attack: 0.003,
        pan,
        hall: 0.1,
      });
    }
  }

  /** 结束回合：沉稳玉玺落印 + 铜磬余音 */
  endTurnStamp() {
    this.playTanggu({ pitch: 112, volume: 0.16 });
    this.playBianzhong(SCALES[this.world][5], 0.35, { delay: 0.015, volume: 0.055, hall: 0.45 });
  }

  /** 山海灵脉踏步：云靴踏石 + 罗盘星鸣 */
  mapStep() {
    this.playTanggu({ pitch: 128, volume: 0.14 });
    this.playString(SCALES[this.world][6], { delay: 0.02, volume: 0.08, brightness: 0.62, hall: 0.45 });
    this.playBianzhong(SCALES[this.world][9], 0.26, { delay: 0.04, volume: 0.04, hall: 0.5 });
  }

  /** 灵石碰撞清脆叮当（多层玉石银钱散落） */
  coin() {
    [1680, 2120, 2680].forEach((f, idx) => {
      this.playBianzhong(this.jitter(f, 0.03), 0.22, {
        delay: idx * 0.042,
        volume: 0.052,
        pan: (idx - 1) * 0.25,
        hall: 0.35,
      });
    });
  }

  /** 百造山铁锤锻宝：重锤砸铁砧 + 淬火白汽嘶鸣 */
  forge() {
    this.duckBgm(0.45, 0.15, 0.35);
    this.playBianzhong(440, 0.65, { volume: 0.16, hall: 0.5 });
    this.playBianzhong(1188, 0.45, { volume: 0.12, hall: 0.5 });
    this.playTanggu({ pitch: 95, volume: 0.22, heavy: true });
    this.noiseSweep({
      delay: 0.14,
      duration: 0.45,
      white: true,
      filterType: 'highpass',
      freqStart: 4800,
      freqEnd: 1800,
      volume: 0.11,
      hall: 0.45,
    });
  }

  /** 服丹：拔塞清响 + 灵液入喉温润泛音 */
  pill() {
    this.playWoodClack(0, 720, 0.08, -0.15);
    const s = SCALES[this.world];
    [s[6], s[8], s[10]].forEach((f, i) => {
      this.playString(f, { delay: 0.05 + i * 0.055, volume: 0.09, brightness: 0.52, hall: 0.65 });
    });
  }

  /** 祭符：符纸疾抖破风 + 灵火瞬燃 */
  talisman() {
    this.noiseSweep({
      duration: 0.14,
      white: true,
      filterType: 'bandpass',
      freqStart: 3200,
      freqEnd: 1200,
      q: 2.0,
      volume: 0.12,
      attack: 0.003,
    });
    this.fire(0.04, 0.7);
  }

  /** 庚金飞剑斩击：拔剑金属摩擦 + 破空剑啸 + 命中金铁震鸣（支持多段连斩声场横扫！） */
  slash(delay = 0, intensity = 1, pan = 0.25) {
    const c = this.ensureContext();
    if (!c || this.sfxMuted) return;
    const rr = this.nextRR(0.05) * (0.96 + intensity * 0.06);
    const t = c.currentTime + delay;

    // 1. 破空剑风（左至右疾掠）
    this.noiseSweep({
      delay,
      duration: 0.17,
      white: true,
      filterType: 'bandpass',
      freqStart: 3600 * rr,
      freqEnd: 580,
      q: 1.9,
      volume: 0.16 * intensity,
      attack: 0.005,
      pan,
      hall: 0.28,
    });

    // 2. 双振荡器剑锋龙吟谐波
    [1580 * rr, 2370 * rr].forEach((f, idx) => {
      const osc = c.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.34, t + 0.16);
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2100 * rr;
      bp.Q.value = 3.6;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime((idx === 0 ? 0.095 : 0.06) * intensity, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0007, t + 0.21);
      osc.connect(bp);
      bp.connect(g);
      this.routeSfx(g, { pan, room: 0.35, hall: 0.38 });
      osc.start(t);
      osc.stop(t + 0.23);
    });

    // 3. 命中扎实肉感低频顿挫（Hit-stop Thud）
    this.playTanggu({ delay: delay + 0.025, pitch: 118 * rr, volume: 0.14 * intensity, pan });
  }

  /** 辟邪神雷 / 九霄天劫：高压电弧撕裂 + 磁饱轰炸 + 36Hz 胸腔滚雷 */
  thunder(delay = 0, intensity = 1) {
    this.duckBgm(0.42, 0.16, 0.4);
    const rr = this.nextRR(0.05);
    // 高频电弧瞬爆
    this.noiseSweep({
      delay,
      duration: 0.12,
      white: true,
      filterType: 'highpass',
      freqStart: 3800 * rr,
      freqEnd: 950,
      volume: 0.22 * intensity,
      attack: 0.002,
      pan: 0.2,
      hall: 0.45,
      distort: true,
    });
    // 远山滚雷余威
    this.noiseSweep({
      delay: delay + 0.035,
      duration: 0.68,
      filterType: 'lowpass',
      freqStart: 480 * rr,
      freqEnd: 58,
      q: 1.2,
      volume: 0.28 * intensity,
      attack: 0.015,
      hall: 0.82,
      distort: true,
    });
    this.playTanggu({ delay, pitch: 68, volume: 0.28 * intensity, heavy: true, pan: 0.15 });
  }

  /** 离火焚天：低频轰燃爆涌 + 火星噼啪爆裂 */
  fire(delay = 0, intensity = 1) {
    const rr = this.nextRR(0.05);
    this.noiseSweep({
      delay,
      duration: 0.36,
      filterType: 'bandpass',
      freqStart: 280 * rr,
      freqEnd: 1550 * rr,
      q: 1.3,
      volume: 0.22 * intensity,
      attack: 0.02,
      pan: 0.22,
      hall: 0.45,
      distort: true,
    });
    // 火星爆豆声
    for (let i = 0; i < 3; i++) {
      this.playWoodClack(delay + 0.05 + i * 0.055, 2400 + i * 400, 0.035 * intensity, (i - 1) * 0.3);
    }
    this.playTanggu({ delay: delay + 0.02, pitch: 86, volume: 0.15 * intensity, pan: 0.2 });
  }

  /** 玄冥真水 / 乾蓝冰焰：深海潮涌 + 寒冰晶簇清脆迸裂 */
  water(delay = 0, intensity = 1) {
    const rr = this.nextRR(0.04);
    this.noiseSweep({
      delay,
      duration: 0.34,
      filterType: 'bandpass',
      freqStart: 420 * rr,
      freqEnd: 1900 * rr,
      q: 2.4,
      volume: 0.16 * intensity,
      attack: 0.03,
      pan: 0.18,
      hall: 0.65,
    });
    // 冰晶碎裂高频泛音簇
    [2280, 2960, 3720].forEach((f, idx) => {
      this.playBianzhong(f * rr, 0.26, {
        delay: delay + 0.03 + idx * 0.035,
        volume: 0.055 * intensity,
        pan: (idx - 1) * 0.32,
        hall: 0.65,
      });
    });
  }

  /** 戊土镇岳 / 元磁神山：地壳重岩崩砸 + 碎石飞溅 */
  earth(delay = 0, intensity = 1) {
    this.playTanggu({ delay, pitch: 62, volume: 0.28 * intensity, heavy: true, pan: 0.1 });
    this.noiseSweep({
      delay: delay + 0.02,
      duration: 0.32,
      filterType: 'lowpass',
      freqStart: 620,
      freqEnd: 110,
      q: 1.5,
      volume: 0.22 * intensity,
      attack: 0.006,
      hall: 0.42,
      distort: true,
    });
    for (let i = 0; i < 3; i++) {
      this.playWoodClack(delay + 0.04 + i * 0.045, 520 + i * 160, 0.06 * intensity, (i - 1) * 0.25);
    }
  }

  /** 百草丹毒 / 噬金虫群：振翅毒雾高频嘶鸣 + 腐蚀毒液沸腾 */
  poison(delay = 0, intensity = 1) {
    const c = this.ensureContext();
    if (!c || this.sfxMuted) return;
    this.noiseSweep({
      delay,
      duration: 0.28,
      white: true,
      filterType: 'bandpass',
      freqStart: 2800,
      freqEnd: 1450,
      q: 3.8,
      volume: 0.11 * intensity,
      pan: 0.25,
      hall: 0.42,
    });
    [0, 0.06, 0.12, 0.18].forEach((d, idx) => {
      const t = c.currentTime + delay + d;
      const osc = c.createOscillator();
      osc.type = 'sine';
      const base = 310 + idx * 115;
      osc.frequency.setValueAtTime(this.jitter(base, 0.07), t);
      osc.frequency.exponentialRampToValueAtTime(base * 2.15, t + 0.075);
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.075 * intensity, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.085);
      osc.connect(g);
      this.routeSfx(g, { pan: 0.2 + (idx % 2) * 0.15, hall: 0.45 });
      osc.start(t);
      osc.stop(t + 0.095);
    });
  }

  /** 梵圣真魔煞 / 燃血禁术：深渊魔吼失真低频 + 摄魂风啸 */
  sha(delay = 0, intensity = 1) {
    const c = this.ensureContext();
    if (!c || this.sfxMuted) return;
    this.duckBgm(0.5, 0.14, 0.35);
    const t = c.currentTime + delay;
    [108, 114.5, 162].forEach((freq, idx) => {
      const osc = c.createOscillator();
      osc.type = idx === 2 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(this.jitter(freq, 0.03), t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.46, t + 0.38);
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(980, t);
      filter.frequency.exponentialRampToValueAtTime(150, t + 0.38);
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085 * intensity, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.4);
      osc.connect(filter);
      if (this.driveCurve) {
        const shaper = c.createWaveShaper();
        shaper.curve = this.driveCurve;
        filter.connect(shaper);
        shaper.connect(g);
      } else {
        filter.connect(g);
      }
      this.routeSfx(g, { pan: 0.15, hall: 0.58 });
      osc.start(t);
      osc.stop(t + 0.42);
    });
    this.noiseSweep({
      delay,
      duration: 0.28,
      filterType: 'bandpass',
      freqStart: 1100,
      freqEnd: 280,
      q: 2.2,
      volume: 0.15 * intensity,
      hall: 0.55,
    });
  }

  /** 九宫阵盘落定：罗盘机括咬合 + 三音仙磬成阵 */
  arrayDeploy() {
    this.playWoodClack(0, 680, 0.08, -0.2);
    this.playWoodClack(0.05, 920, 0.08, 0.2);
    const s = SCALES[this.world];
    [s[5], s[7], s[10]].forEach((f, idx) => {
      this.playBianzhong(f, 0.55, { delay: 0.08 + idx * 0.06, volume: 0.065, pan: (idx - 1) * 0.25, hall: 0.7 });
    });
  }

  /** 护体罡气凝结：金钟罩浑厚嗡鸣（偏左侧我方声场） */
  shield() {
    const rr = this.nextRR(0.03);
    this.playBianzhong(329.63 * rr, 0.52, { volume: 0.095, pan: -0.32, hall: 0.58 });
    this.playString(SCALES[this.world][7], { delay: 0.02, volume: 0.07, brightness: 0.48, pan: -0.25 });
  }

  /** 护盾完美格挡：清脆金铁交鸣迸火花！ */
  blockHit() {
    const rr = this.nextRR(0.04);
    this.playBianzhong(980 * rr, 0.3, { volume: 0.13, pan: -0.3, hall: 0.45 });
    this.playBianzhong(1480 * rr, 0.22, { delay: 0.015, volume: 0.09, pan: -0.2, hall: 0.45 });
    this.noiseSweep({
      duration: 0.08,
      white: true,
      filterType: 'highpass',
      freqStart: 3200,
      freqEnd: 1400,
      volume: 0.13,
      attack: 0.002,
      pan: -0.3,
    });
  }

  /** 我方受创：沉重闷击（从敌方右侧砸向我方左侧！） */
  hurt() {
    this.playTanggu({ pitch: 82, volume: 0.26, heavy: true, pan: -0.35 });
    this.noiseSweep({
      duration: 0.14,
      filterType: 'lowpass',
      freqStart: 760,
      freqEnd: 130,
      volume: 0.18,
      attack: 0.003,
      pan: -0.35,
      distort: true,
    });
  }

  /** 吐纳运功 / 回春调息 */
  heal() {
    const s = SCALES[this.world];
    [s[6], s[8], s[10]].forEach((f, idx) => {
      this.playString(f, { delay: idx * 0.065, volume: 0.085, brightness: 0.54, pan: -0.2 + idx * 0.15, hall: 0.68 });
    });
    this.playXiaoFlute(s[10], 0.55, { delay: 0.08, volume: 0.04, pan: -0.15 });
  }

  /**
   * 核心卡牌全维声学调度：支持 7 大元素专有音色 + 多段连斩声场递进 + 同回合 Combo 升调爽感！
   */
  playCardSignature(params: {
    element: ElementTag;
    type: CardType;
    hits?: number;
    comboCount?: number;
    isHeavy?: boolean;
    selfHpBurn?: boolean;
  }) {
    const { element, type, hits = 1, comboCount = 1, isHeavy = false, selfHpBurn = false } = params;
    const scale = SCALES[this.world];

    // 1. 同回合连击音阶递进激励（每多打 1 张牌，叠加一缕逐级攀升的清越泛音！）
    const comboDeg = Math.min(scale.length - 1, 5 + (comboCount - 1));
    this.playString(scale[comboDeg], {
      volume: 0.045 + Math.min(0.04, comboCount * 0.006),
      brightness: 0.65,
      pan: -0.25,
      hall: 0.35,
    });

    if (selfHpBurn) {
      this.noiseSweep({
        duration: 0.16,
        filterType: 'bandpass',
        freqStart: 1600,
        freqEnd: 620,
        q: 2.2,
        volume: 0.11,
        pan: -0.35,
      });
    }

    if (type === 'array') {
      this.arrayDeploy();
      if (hits <= 1 && !isHeavy) return;
    }

    if (type === 'defense' && hits <= 0) {
      if (element === 'water') this.water(0, 0.85);
      else if (element === 'earth') this.earth(0, 0.85);
      else this.shield();
      return;
    }

    // 2. 多段攻击声场排布（如三叠剑、诛仙剑阵：快速交替横扫并在尾刀重击收尾！）
    const clampedHits = Math.min(5, Math.max(1, hits));
    const intensityBase = isHeavy ? 1.2 : 1.0;

    for (let h = 0; h < clampedHits; h++) {
      const d = h * 0.078;
      const isFinisher = h === clampedHits - 1 && clampedHits > 1;
      const power = isFinisher ? intensityBase * 1.18 : intensityBase * 0.88;
      const pan = clampedHits === 1 ? 0.25 : -0.15 + (h / (clampedHits - 1)) * 0.65;

      if (element === 'thunder') this.thunder(d, power);
      else if (element === 'sha') this.sha(d, power);
      else if (element === 'fire') this.fire(d, power);
      else if (element === 'water') this.water(d, power);
      else if (element === 'earth') this.earth(d, power);
      else if (element === 'wood') this.poison(d, power);
      else if (type === 'attack' || type === 'forbidden') this.slash(d, power, pan);
      else if (h === 0) this.heal();
    }
  }

  /** 五行灵印相生共鸣：侧链压低 BGM + 古琴五声扫弦流光 + 编钟震鸣！ */
  resonance() {
    this.duckBgm(0.35, 0.22, 0.5);
    const s = SCALES[this.world];
    [s[4], s[6], s[8], s[10], s[12]].forEach((f, idx) => {
      this.playString(f, {
        delay: idx * 0.042,
        volume: 0.1,
        brightness: 0.72,
        pan: -0.4 + idx * 0.2,
        hall: 0.75,
      });
    });
    this.playBianzhong(s[11], 0.9, { delay: 0.16, volume: 0.085, hall: 0.8 });
    this.playTanggu({ delay: 0.02, pitch: 84, volume: 0.18 });
  }

  /** Boss 二阶段破境化相怒吼：震天战鼓 + 威压法螺低鸣 + 碎界雷暴 */
  phase2Roar() {
    this.duckBgm(0.28, 0.45, 0.7);
    const c = this.ensureContext();
    if (!c || this.sfxMuted) return;
    this.thunder(0, 1.25);
    // 低音法螺/铜钦威压长号
    const t = c.currentTime + 0.04;
    [73.42, 110.0, 146.83].forEach((freq, idx) => {
      const osc = c.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 0.96, t);
      osc.frequency.linearRampToValueAtTime(freq, t + 0.25);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(540, t);
      lp.frequency.linearRampToValueAtTime(980, t + 0.5);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.08, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.15);
      osc.connect(lp);
      lp.connect(g);
      this.routeSfx(g, { pan: 0.2, hall: 0.85 });
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }

  /** 祭出本命法宝：古鼎宏钟 + 天威落雷 */
  treasure() {
    this.duckBgm(0.32, 0.28, 0.55);
    this.playBianzhong(196, 1.25, { volume: 0.16, hall: 0.82 });
    this.thunder(0.04, 1.1);
    const s = SCALES[this.world];
    this.playString(s[9], { delay: 0.08, volume: 0.12, brightness: 0.75, hall: 0.75 });
  }

  /** 斗法凯旋：清亮五声凯歌琶音 + 仙箫收韵 */
  victory() {
    this.duckBgm(0.45, 0.35, 0.6);
    const s = SCALES[this.world];
    [s[5], s[7], s[9], s[10], s[12]].forEach((f, idx) => {
      this.playString(f, {
        delay: idx * 0.085,
        volume: 0.11,
        brightness: 0.68,
        pan: -0.3 + idx * 0.15,
        hall: 0.75,
      });
    });
    this.playBianzhong(s[10], 1.2, { delay: 0.34, volume: 0.085, hall: 0.82 });
    this.playXiaoFlute(s[10], 1.1, { delay: 0.36, volume: 0.055, pan: 0.1 });
  }

  /** 破境飞升 / 参悟至尊法则：九霄云钟齐鸣 + 瑶池天籁大琶音 */
  breakthrough() {
    this.duckBgm(0.25, 0.6, 0.8);
    const s = SCALES[this.world];
    this.playTanggu({ pitch: 65, volume: 0.26, heavy: true });
    this.playBianzhong(s[0], 2.1, { volume: 0.16, hall: 0.9 });
    this.playBianzhong(s[5], 1.8, { delay: 0.08, volume: 0.11, hall: 0.9 });
    [s[3], s[5], s[7], s[8], s[10], s[12], s[14]].forEach((n, i) => {
      this.playString(n, {
        delay: 0.1 + i * 0.072,
        volume: 0.11,
        brightness: 0.74,
        pan: -0.45 + i * 0.15,
        hall: 0.85,
      });
    });
    this.playXiaoFlute(s[12], 1.6, { delay: 0.55, volume: 0.06, pan: 0 });
  }

  /** 道消身陨：苍凉洞箫呜咽 + 断弦低沉下行 */
  defeat() {
    this.duckBgm(0.3, 0.6, 0.8);
    const s = SCALES[this.world];
    this.playXiaoFlute(s[6], 1.5, { volume: 0.065, pan: 0 });
    [s[7], s[5], s[3], s[0]].forEach((f, idx) => {
      this.playString(f, { delay: idx * 0.24, volume: 0.1, brightness: 0.38, hall: 0.88 });
    });
  }

  /** 兼容旧版快捷元素接口 */
  playElemental(element: ElementTag, isAttack: boolean, isDefense: boolean, isPoison: boolean) {
    this.playCardSignature({
      element,
      type: isDefense && !isAttack ? 'defense' : isAttack ? 'attack' : 'skill',
      hits: isAttack || isPoison ? 1 : 0,
    });
  }

  /** 破盾冰晶碎裂声（高Q玻璃晶振泛音 + 清脆碎裂噪） */
  shieldShatter() {
    [2240, 2980, 3620, 4450].forEach((f, i) => {
      this.playBianzhong(this.jitter(f, 0.04), 0.24, {
        delay: i * 0.024,
        volume: 0.075,
        pan: 0.22 + (i - 1.5) * 0.12,
        hall: 0.42,
      });
    });
    this.noiseSweep({
      duration: 0.18,
      white: true,
      filterType: 'highpass',
      freqStart: 5200,
      freqEnd: 2400,
      volume: 0.14,
      attack: 0.002,
      pan: 0.28,
      hall: 0.35,
    });
  }

  /** 消耗牌紫焰化灰焚烧声 */
  cardExhaust() {
    this.noiseSweep({
      duration: 0.28,
      white: false,
      filterType: 'bandpass',
      freqStart: 920,
      freqEnd: 2800,
      q: 1.8,
      volume: 0.12,
      attack: 0.012,
      pan: 0.1,
      hall: 0.48,
    });
    this.playBianzhong(392, 0.42, { delay: 0.03, volume: 0.055, hall: 0.65 });
  }

  /** 能力/阵盘牌融入主角金光共鸣声 */
  powerAbsorb() {
    const s = SCALES[this.world];
    [s[4], s[6], s[8], s[10]].forEach((f, i) => {
      this.playBianzhong(f, 0.55, {
        delay: i * 0.045,
        volume: 0.068,
        pan: -0.32,
        hall: 0.72,
      });
    });
  }

  /** 三费构筑大核 / 玄天钻晶卡奥义切屏震撼音效 */
  ultimateCast() {
    this.duckBgm(0.28, 0.25, 0.55);
    this.playTanggu({ pitch: 64, volume: 0.3, heavy: true });
    const s = SCALES[this.world];
    [s[3], s[5], s[7], s[10]].forEach((f, i) => {
      this.playBianzhong(f, 0.95, {
        delay: 0.03 + i * 0.05,
        volume: 0.085,
        pan: (i - 1.5) * 0.24,
        hall: 0.85,
      });
    });
    this.noiseSweep({
      delay: 0.04,
      duration: 0.38,
      white: true,
      filterType: 'bandpass',
      freqStart: 2800,
      freqEnd: 720,
      q: 1.6,
      volume: 0.14,
      hall: 0.65,
    });
  }

  /** Boss / 镇关强敌进场低沉青铜号角 */
  bossHorn() {
    const c = this.ensureContext();
    if (!c || this.sfxMuted) return;
    this.duckBgm(0.35, 0.3, 0.6);
    const t = c.currentTime;
    [110, 165].forEach((freq, i) => {
      const osc = c.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 0.96, t);
      osc.frequency.linearRampToValueAtTime(freq, t + 0.18);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, t);
      lp.frequency.linearRampToValueAtTime(980, t + 0.28);
      lp.frequency.exponentialRampToValueAtTime(240, t + 1.05);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.11 : 0.06, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 1.1);
      osc.connect(lp);
      lp.connect(g);
      this.routeSfx(g, { pan: 0.2, room: 0.35, hall: 0.82 });
      osc.start(t);
      osc.stop(t + 1.15);
    });
    this.playTanggu({ pitch: 72, volume: 0.24, heavy: true });
  }
}

const audio = new AAAXianxiaAudioEngine();

export const setSfxMuted = (v: boolean) => audio.setMuted(v);
export const isSfxMuted = () => audio.isMuted();
export const setBgmEnabled = (v: boolean) => audio.setBgmEnabled(v);
export const isBgmEnabled = () => audio.isBgmEnabled();
export const getAudioVolumes = () => audio.getVolumes();
export const setSfxVolume = (v: number) => audio.setSfxVolume(v);
export const setBgmVolume = (v: number) => audio.setBgmVolume(v);
export const syncAudioScene = (scene: AudioScene, world: WorldId, lowHpDanger = false) =>
  audio.setScene(scene, world, lowHpDanger);

export const sfx = {
  click: () => audio.click(),
  cardSelect: () => audio.cardSelect(),
  cardDraw: (count?: number) => audio.cardDraw(count),
  endTurnStamp: () => audio.endTurnStamp(),
  mapStep: () => audio.mapStep(),
  coin: () => audio.coin(),
  forge: () => audio.forge(),
  pill: () => audio.pill(),
  talisman: () => audio.talisman(),
  slash: () => audio.slash(),
  thunder: () => audio.thunder(),
  fire: () => audio.fire(),
  water: () => audio.water(),
  earth: () => audio.earth(),
  poison: () => audio.poison(),
  sha: () => audio.sha(),
  arrayDeploy: () => audio.arrayDeploy(),
  shield: () => audio.shield(),
  blockHit: () => audio.blockHit(),
  hurt: () => audio.hurt(),
  heal: () => audio.heal(),
  resonance: () => audio.resonance(),
  phase2Roar: () => audio.phase2Roar(),
  treasure: () => audio.treasure(),
  victory: () => audio.victory(),
  breakthrough: () => audio.breakthrough(),
  defeat: () => audio.defeat(),
  shieldShatter: () => audio.shieldShatter(),
  cardExhaust: () => audio.cardExhaust(),
  powerAbsorb: () => audio.powerAbsorb(),
  ultimateCast: () => audio.ultimateCast(),
  bossHorn: () => audio.bossHorn(),
  playCardSignature: (params: {
    element: ElementTag;
    type: CardType;
    hits?: number;
    comboCount?: number;
    isHeavy?: boolean;
    selfHpBurn?: boolean;
  }) => audio.playCardSignature(params),
  playElemental: (el: ElementTag, atk: boolean, def: boolean, poi: boolean) =>
    audio.playElemental(el, atk, def, poi),
};
