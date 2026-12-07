import { useEffect, useState } from 'preact/hooks';
import { ACT_TITLES, getRootById, getWorldByAct, LINEAGE_LIST, REALM_NAMES } from '../content/lineages';
import {
  ACHIEVEMENTS,
  ASCENSION_TIERS,
  DAILY_MUTATORS,
  decodeCustomRunCode,
  encodeCustomRunCode,
} from '../content/methods';
import { activateTreasure, endPlayerTurn, playCardOnTarget, resolveCombatChoice, rewindCombatTurn, switchCombatTarget, useConsumable } from '../core/combat-engine';
import {
  buyMetaTalent,
  buyRerollUpgradeInMeta,
  loadActiveRun,
  loadMetaSave,
  parseChallengeCode,
  settleRunIntoMeta,
  unlockLineageInMeta,
} from '../core/meta-save';
import {
  abodeBrewElixir,
  abodeCleanseSha,
  abodeForgeVerdantKey,
  abodeFuseCards,
  abodePurgeCard,
  abodeSpendDaoToken,
  abodeUpgradeOrEnchant,
  auctionAmbushBuyer,
  auctionBuyLot,
  chooseEncounterOption,
  chooseStartingBlessing,
  claimBreakthroughLaw,
  claimPastLifeRemnant,
  claimRewardCard,
  claimRewardConsumable,
  claimRewardMaterial,
  claimRewardRelic,
  claimRewardTreasure,
  claimSecondaryMethod,
  claimSupremeLaw,
  claimTrueSpirit,
  createNewRun,
  enterMapNode,
  finishRewardAndAdvance,
  getDailyChallengeConfig,
  leaveSubSceneToMap,
  resolveCombatVictory,
  rollRandomRoot,
  shopBuyCard,
  shopBuyConsumable,
  shopBuyElixir,
  shopBuyHeavenKey,
  shopBuyMaterial,
  shopBuyRelic,
  shopExpandPouch,
  shopForgeTreasure,
  shopPurgeCard,
  shopRestock,
} from '../core/run-manager';
import type { ChallengeTarget, LineageId, MetaSave, RunState } from '../core/types';
import { CardView } from './components/CardView';
import { getArenaStageBackdrop } from './components/ArenaBackdrops';
import { PLAYER_BATTLE_SPRITES } from './components/BattleSprites';
import { PLAYER_PORTRAITS } from './components/Portraits';
import { TopHud } from './components/TopHud';
import { BattleArena } from './screens/BattleArena';
import { SandboxView } from './screens/SandboxView';
import { StarMapView } from './screens/StarMapView';
import {
  AbodeView,
  AuctionView,
  BlessingView,
  CodexScreen,
  EventView,
  RemnantView,
  RewardView,
  SettlementView,
  ShopView,
} from './screens/SubViews';
import { initGamepadEngine } from './gamepad';
import {
  type AudioScene,
  isBgmEnabled,
  isSfxMuted,
  setBgmEnabled,
  setSfxMuted,
  sfx,
  syncAudioScene,
} from './sfx';

type Screen = 'title' | 'setup' | 'run' | 'codex' | 'sandbox';

export function App() {
  const [meta, setMeta] = useState<MetaSave>(() => loadMetaSave());
  const [run, setRun] = useState<RunState | null>(() => loadActiveRun());
  const [screen, setScreen] = useState<Screen>('title');
  const [muted, setMuted] = useState<boolean>(() => isSfxMuted());
  const [bgmOn, setBgmOn] = useState<boolean>(() => isBgmEnabled());
  const [fastPlay, setFastPlay] = useState<boolean>(() => {
    try {
      return localStorage.getItem('baishi-wending-fastplay') === '1';
    } catch {
      return false;
    }
  });
  const [deckOpen, setDeckOpen] = useState(false);
  const [mapPeekOpen, setMapPeekOpen] = useState(false);
  const [landscapeNudgeDismissed, setLandscapeNudgeDismissed] = useState(false);
  const [gamepadConnected, setGamepadConnected] = useState(false);

  useEffect(() => initGamepadEngine(setGamepadConnected), []);

  // 全局热键：M 键随时呼出/关闭星图预览，Esc 关闭星图或牌库浮窗
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        if (mapPeekOpen) {
          setMapPeekOpen(false);
          return;
        }
        if (deckOpen) {
          setDeckOpen(false);
          return;
        }
      }
      if (
        e.code === 'KeyM' &&
        screen === 'run' &&
        run &&
        run.phase !== 'map' &&
        run.phase !== 'gameover' &&
        run.phase !== 'victory'
      ) {
        e.preventDefault();
        sfx.click();
        setMapPeekOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [screen, run?.phase, mapPeekOpen, deckOpen]);

  const [charName, setCharName] = useState('韩立');
  const [selectedLineage, setSelectedLineage] = useState<LineageId>('sword');
  const [runMode, setRunMode] = useState<'standard' | 'wild' | 'boss-rush'>('standard');
  const [selectedMutators, setSelectedMutators] = useState<string[]>([]);
  const [seed, setSeed] = useState(() => Date.now() & 0xfffffff);
  const [rootId, setRootId] = useState(() => rollRandomRoot(Date.now() & 0xfffffff));
  const [rerollsLeft, setRerollsLeft] = useState(meta.rerollCharges);
  const [ascension, setAscension] = useState(0);
  const [pureMode, setPureMode] = useState(false);
  const [seedInput, setSeedInput] = useState('');
  const [challengeInput, setChallengeInput] = useState('');
  const [customCodeInput, setCustomCodeInput] = useState('');
  const [customCodeCopied, setCustomCodeCopied] = useState(false);
  const [activeChallenge, setActiveChallenge] = useState<ChallengeTarget | null>(null);
  const [settledKarma, setSettledKarma] = useState<number | null>(null);
  const [newAchievements, setNewAchievements] = useState<string[]>([]);

  const root = getRootById(rootId);
  const daily = getDailyChallengeConfig();
  const todayBest = meta.dailyBestScores[daily.dateKey] ?? 0;

  // 实时同步 3A 自适应配乐状态机（人/灵/仙三界调式 × 寻仙/普通斗法/Boss大劫/濒死心跳）
  useEffect(() => {
    if (screen !== 'run' || !run) {
      syncAudioScene('title', 'mortal', false);
      return;
    }
    const world = getWorldByAct(run.act);
    const lowHp = run.hp <= run.maxHp * 0.3;
    let scene: AudioScene = 'explore';
    if (run.phase === 'combat' && run.combat?.outcome === 'ongoing') {
      const nt = run.combat.nodeType;
      scene = nt === 'boss' || nt === 'fury-elite' ? 'boss' : 'combat';
    }
    syncAudioScene(scene, world, lowHp);
  }, [screen, run?.phase, run?.act, run?.combat?.nodeType, run?.combat?.outcome, run?.hp, run?.maxHp]);

  // 全局快捷按键：局内按 D 键随时开关神通牌库总览，Esc 关闭牌库弹窗
  useEffect(() => {
    if (screen !== 'run' || !run) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'KeyD') {
        e.preventDefault();
        sfx.click();
        setDeckOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setDeckOpen((v) => (v ? false : v));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, Boolean(run)]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
    if (next) setBgmOn(false);
  };

  const toggleBgm = () => {
    const next = !bgmOn;
    if (next && muted) {
      setMuted(false);
      setSfxMuted(false);
    }
    setBgmOn(next);
    setBgmEnabled(next);
  };

  const openSetup = () => {
    sfx.click();
    const s = Date.now() & 0xfffffff;
    setSeed(s);
    setSeedInput(String(s));
    setRootId(rollRandomRoot(s));
    setRerollsLeft(meta.rerollCharges);
    setSettledKarma(null);
    setNewAchievements([]);
    setScreen('setup');
  };

  const applyCustomSeed = (raw: string) => {
    setSeedInput(raw);
    const cleaned = raw.replace(/[^0-9]/g, '');
    if (!cleaned) return;
    const parsed = (Number(cleaned) & 0xfffffff) || 1;
    setSeed(parsed);
    setRootId(rollRandomRoot(parsed));
  };

  const handleRerollRoot = () => {
    if (rerollsLeft <= 0) return;
    sfx.click();
    const nextSeed = (seed + 7919) & 0xfffffff;
    setSeed(nextSeed);
    setRootId(rollRandomRoot(nextSeed));
    setRerollsLeft((n) => n - 1);
  };

  const pickWildMutators = (): string[] => {
    if (selectedMutators.length > 0) return selectedMutators;
    const pool = DAILY_MUTATORS.map((m) => m.id);
    const a = pool[seed % pool.length];
    const rest = pool.filter((x) => x !== a);
    return [a, rest[Math.floor(seed / 7) % rest.length]];
  };

  const startNewRun = () => {
    sfx.resonance();
    const fresh = createNewRun({
      name: charName,
      lineage: selectedLineage,
      rootId,
      seed,
      ascension,
      meta,
      runMode,
      pureMode,
      challengeTarget: activeChallenge,
      mutators: runMode === 'wild' ? pickWildMutators() : undefined,
    });
    setRun(fresh);
    setSettledKarma(null);
    setNewAchievements([]);
    setScreen('run');
  };

  const startDailyChallenge = () => {
    sfx.breakthrough();
    const fresh = createNewRun({
      name: `${charName}·天机`,
      lineage: selectedLineage,
      rootId: daily.rootId,
      seed: daily.seed,
      ascension: Math.min(2, meta.maxAscensionUnlocked),
      meta,
      isDailyChallenge: true,
      dailyDate: daily.dateKey,
      mutators: daily.mutators.map((m) => m.id),
    });
    setRun(fresh);
    setSettledKarma(null);
    setNewAchievements([]);
    setScreen('run');
  };

  const toggleFastPlay = () => {
    setFastPlay((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('baishi-wending-fastplay', next ? '1' : '0');
      } catch {}
      return next;
    });
  };

  const finalizeRun = (finishedRun: RunState) => {
    const outcome =
      finishedRun.phase === 'victory'
        ? finishedRun.stage === 4 || finishedRun.act === 10
          ? 'true-victory'
          : 'victory'
        : 'death';
    if (outcome === 'death') sfx.defeat();
    else sfx.breakthrough();
    const res = settleRunIntoMeta(meta, finishedRun, outcome);
    setMeta(res.nextMeta);
    setSettledKarma(res.karmaEarned);
    setNewAchievements(res.newAchievements);
    setRun({ ...finishedRun, combat: null });
  };

  const handleAbandon = () => {
    if (!run) return;
    if (run.combat?.isSandbox) {
      setRun(loadActiveRun());
      setScreen('sandbox');
      return;
    }
    const dead: RunState = { ...run, phase: 'gameover', deathCause: '主动兵解重修' };
    finalizeRun(dead);
  };

  const inCombat = screen === 'run' && Boolean(run && run.phase === 'combat');
  const [titleFocusIdx, setTitleFocusIdx] = useState(0);

  // game-ui-ux Pattern 4: 开始界面全键盘上下方向键 + Enter 盲操导航
  const hasContinueRun = Boolean(run && run.phase !== 'gameover' && run.phase !== 'victory');
  const titleItemCount = hasContinueRun ? 5 : 4;
  useEffect(() => {
    if (screen !== 'title') return;
    setTitleFocusIdx(0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'KeyS') {
        e.preventDefault();
        sfx.click();
        setTitleFocusIdx((i) => (i + 1) % titleItemCount);
      } else if (e.key === 'ArrowUp' || e.key === 'KeyW') {
        e.preventDefault();
        sfx.click();
        setTitleFocusIdx((i) => (i - 1 + titleItemCount) % titleItemCount);
      } else if (e.key === 'Enter') {
        const active = document.querySelector<HTMLButtonElement>('.sts2-title-item.is-focused');
        if (active) {
          e.preventDefault();
          active.click();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, titleItemCount]);

  const requestLandscapeMode = async () => {
    try {
      await document.documentElement.requestFullscreen?.();
      const orient = globalThis.screen?.orientation as unknown as { lock?: (mode: string) => Promise<void> };
      await orient?.lock?.('landscape').catch(() => {});
    } catch {}
    setLandscapeNudgeDismissed(true);
  };

  return (
    <>
      <div class="backdrop" />
      {gamepadConnected && (
        <div class="sts2-gamepad-badge" aria-live="polite">
          🎮 手柄已连接 · A确认 / B返回 / X结束 / Y星图
        </div>
      )}
      {!landscapeNudgeDismissed && !inCombat && (
        <div class="sts2-landscape-nudge" role="status">
          <span>📱 横屏可享完整 16:9 仙山战场与零遮挡扇形手牌</span>
          <div class="sts2-landscape-nudge-actions">
            <button type="button" class="btn btn-sm btn-primary" onClick={requestLandscapeMode}>
              ↻ 一键横屏
            </button>
            <button
              type="button"
              class="btn btn-sm"
              onClick={() => setLandscapeNudgeDismissed(true)}
              aria-label="暂用竖屏"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      <div class={`app-shell${inCombat ? ' in-combat' : ''}${screen === 'title' ? ' is-title-mode' : ''}`}>
        {/* ==================== 标题首页（STS2 电影感左下竖排主菜单 + 右侧仙山剑影留白） ==================== */}
        {screen === 'title' && (
          <main class="title-screen sts2-title-screen">
            {/* 飘浮金色灵尘氛围层 */}
            <div class="sts2-title-embers" aria-hidden="true">
              {Array.from({ length: 14 }, (_, idx) => (
                <span
                  key={idx}
                  class="sts2-ember"
                  style={{
                    left: `${6 + ((idx * 7.3) % 88)}%`,
                    animationDelay: `${(idx * 0.65) % 6}s`,
                    animationDuration: `${6 + (idx % 5) * 1.4}s`,
                  }}
                />
              ))}
            </div>

            <div class="sts2-title-hero">
              <div class="title-emblem">BAISHI WENDING · THREE REALMS · TWENTY-SEVEN FATES</div>
              <div class="sts2-title-lockup">
                <h1 class="title-main">百世问鼎</h1>
                <span class="sts2-title-seal" aria-hidden="true">凡人肉鸽</span>
              </div>
              <p class="sts2-title-tagline">
                人界 · 灵界 · 仙界二十七重天书随机展开 —— 集齐三枚掌天秘钥，轰碎南天门决战时间道祖
              </p>
            </div>

            <div class="sts2-title-bottom">
              <nav class="sts2-title-menu" aria-label="主菜单">
                {(() => {
                  const items: Array<{
                    key: string;
                    icon: string;
                    label: string;
                    sub: string;
                    primary?: boolean;
                    onClick: () => void;
                    title?: string;
                  }> = [];
                  if (hasContinueRun && run) {
                    items.push({
                      key: 'continue',
                      icon: '▶',
                      label: `续写第 ${run.generation} 世`,
                      sub: `第${run.stage ?? 1}幕 · ${run.name} · ${REALM_NAMES[run.realm]}`,
                      primary: true,
                      onClick: () => {
                        sfx.click();
                        setScreen('run');
                      },
                    });
                  }
                  items.push(
                    {
                      key: 'new',
                      icon: '⚔',
                      label: '踏入新一世仙途',
                      sub: '五大道统 · 170 神通 · 二十七卷随机仙途',
                      primary: !hasContinueRun,
                      onClick: openSetup,
                    },
                    {
                      key: 'daily',
                      icon: '☯',
                      label: '每日天机试炼',
                      sub: daily.mutators.map((m) => m.name).join(' + '),
                      title: daily.mutators.map((m) => `${m.name}：${m.description}`).join(' | '),
                      onClick: startDailyChallenge,
                    },
                    {
                      key: 'codex',
                      icon: '📖',
                      label: '轮回天书 & 万法图鉴',
                      sub: `持有道果 ${meta.karmaPoints} · 成就 ${meta.achievements.length}/${ACHIEVEMENTS.length}`,
                      onClick: () => {
                        sfx.click();
                        setScreen('codex');
                      },
                    },
                    {
                      key: 'sandbox',
                      icon: '🪵',
                      label: '藏经阁木桩沙盒',
                      sub: '自由配牌 · 99,999 血木桩实战测试',
                      onClick: () => {
                        sfx.click();
                        setScreen('sandbox');
                      },
                    },
                  );
                  return items.map((item, idx) => (
                    <button
                      key={item.key}
                      type="button"
                      title={item.title}
                      class={`sts2-title-item${item.primary ? ' is-primary' : ''}${titleFocusIdx === idx ? ' is-focused' : ''}`}
                      onMouseEnter={() => setTitleFocusIdx(idx)}
                      onClick={item.onClick}
                    >
                      <span class="sts2-ti-arrow" aria-hidden="true">❖</span>
                      <span class="sts2-ti-icon" aria-hidden="true">{item.icon}</span>
                      <span class="sts2-ti-text">
                        <strong>{item.label}</strong>
                        <small>{item.sub}</small>
                      </span>
                    </button>
                  ));
                })()}
              </nav>

              <aside class="sts2-title-chronicle">
                <div class="sts2-chron-head">
                  <span>仙途纪要</span>
                  <span class="sts2-ver-pill">v36.0.0</span>
                </div>
                <div class="sts2-chron-grid">
                  <div><small>历世</small><strong>{meta.totalLives} 世</strong></div>
                  <div>
                    <small>最高抵达</small>
                    <strong>{meta.bestActReached >= 10 ? '凌霄天庭' : `第 ${meta.bestActReached} 卷`}</strong>
                  </div>
                  <div><small>证道通关</small><strong>{meta.victories} 次</strong></div>
                  <div><small>名场面</small><strong>{meta.achievements.length}/{ACHIEVEMENTS.length}</strong></div>
                </div>
                {todayBest > 0 && (
                  <div class="sts2-chron-extra" style={{ color: 'var(--gold-bright)' }}>
                    ✦ 今日道榜最高：{todayBest} 分
                  </div>
                )}
                {meta.pastLifeRemnant && (
                  <div class="sts2-chron-extra" style={{ color: '#d2b8ff' }}>
                    🪦 前世遗蜕：{meta.pastLifeRemnant.name}（{ACT_TITLES[meta.pastLifeRemnant.act]?.partName ?? `第 ${meta.pastLifeRemnant.act} 卷`}待寻）
                  </div>
                )}
              </aside>
            </div>
          </main>
        )}

        {/* ==================== 建角、择界与选道统 ==================== */}
        {screen === 'setup' && (
          <main class="setup-screen">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <h2 style={{ margin: 0, color: 'var(--gold-bright)' }}>轮回转世 · 第 {meta.totalLives + 1} 世择道</h2>
              <button type="button" class="btn btn-sm" onClick={() => setScreen('title')}>
                返回首页
              </button>
            </div>

            {/* 仙途模式择定：标准三界证道 / 狂野天道试炼（自选天道异变） */}
            <div class="panel" style={{ padding: '14px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--gold-bright)', marginBottom: '8px' }}>
                🌌 仙途模式择定（三幕 × 每幕三卷平行天书随机抽取 · 集齐三枚掌天秘钥可破隐藏第四幕）
              </div>
              <div class="world-select-grid">
                {(
                  [
                    {
                      id: 'standard' as const,
                      name: '标准三界证道',
                      tag: '人界 ➔ 灵界 ➔ 仙界',
                      desc: '每幕随机展开三卷平行天书之一，各具区域法则与守关大能；星脉灵图、天机迷雾、游走异象每局皆不相同。',
                    },
                    {
                      id: 'wild' as const,
                      name: '狂野天道试炼',
                      tag: '自选天道异变',
                      desc: '在标准仙途之上叠加任意天道异变（混沌费用、腐化灵枝、悬赏凶煞……），规则彻底扭曲，结算道果更丰厚。',
                    },
                    {
                      id: 'boss-rush' as const,
                      name: '三界大能连战',
                      tag: '10分钟巅峰爽局',
                      desc: '跳过跑图直接成型！开局带 260 灵石、满阶卡组、自选真灵与法则，逛完超级坊市即连战五位跨界顶级大能直至古或今！',
                    },
                  ]
                ).map((mode) => {
                  const isSelected = runMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      class={`panel world-select-card${isSelected ? ' selected' : ''}`}
                      onClick={() => {
                        sfx.click();
                        setRunMode(mode.id);
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                        <strong style={{ color: isSelected ? '#ffe89c' : 'var(--text)', fontSize: '14px' }}>{mode.name}</strong>
                        <span style={{ fontSize: '11px', color: 'var(--green)' }}>{mode.tag}</span>
                      </div>
                      <p style={{ margin: '6px 0 0', fontSize: '12px', color: 'var(--muted)', lineHeight: 1.45 }}>{mode.desc}</p>
                    </button>
                  );
                })}
              </div>
              {runMode === 'wild' && (
                <div class="mutator-chip-row">
                  {DAILY_MUTATORS.map((m) => {
                    const on = selectedMutators.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        class={`btn btn-sm mutator-chip${on ? ' btn-primary' : ''}`}
                        title={m.description}
                        onClick={() => {
                          sfx.click();
                          setSelectedMutators((prev) => (on ? prev.filter((x) => x !== m.id) : [...prev, m.id]));
                        }}
                      >
                        {on ? '✦ ' : ''}
                        {m.name}
                      </button>
                    );
                  })}
                  <div style={{ width: '100%', fontSize: '12px', color: 'var(--muted)' }}>
                    已择 {selectedMutators.length}/{DAILY_MUTATORS.length} 道异变：
                    {selectedMutators.length === 0
                      ? '（未选择时将随机降下 2 道异变）'
                      : DAILY_MUTATORS.filter((m) => selectedMutators.includes(m.id))
                          .map((m) => `${m.name}——${m.description}`)
                          .join('；')}
                  </div>
                  <div class="custom-code-bar">
                    <button
                      type="button"
                      class="btn btn-sm"
                      onClick={() => {
                        sfx.click();
                        const pool = [...DAILY_MUTATORS].sort(() => Math.random() - 0.5).slice(0, 3);
                        setSelectedMutators(pool.map((m) => m.id));
                      }}
                    >
                      🎲 随机3道
                    </button>
                    {selectedMutators.length > 0 && (
                      <button
                        type="button"
                        class="btn btn-sm"
                        onClick={() => {
                          sfx.click();
                          setSelectedMutators([]);
                        }}
                      >
                        ✕ 清空
                      </button>
                    )}
                    <button
                      type="button"
                      class="btn btn-sm"
                      onClick={() => {
                        sfx.resonance();
                        const code = encodeCustomRunCode(seed, pickWildMutators());
                        try {
                          navigator.clipboard?.writeText(code);
                        } catch {}
                        setCustomCodeInput(code);
                        setCustomCodeCopied(true);
                        setTimeout(() => setCustomCodeCopied(false), 1800);
                      }}
                    >
                      {customCodeCopied ? '✓ 已复制试炼码' : '📋 复制 WD34 试炼码'}
                    </button>
                    <input
                      type="text"
                      value={customCodeInput}
                      placeholder="粘贴 WD34-... 导入词条与种子"
                      onInput={(e) => {
                        const val = (e.target as HTMLInputElement).value;
                        setCustomCodeInput(val);
                        const parsed = decodeCustomRunCode(val);
                        if (parsed) {
                          sfx.breakthrough();
                          setSeed(parsed.seed);
                          setSeedInput(String(parsed.seed));
                          setRootId(rollRandomRoot(parsed.seed));
                          setSelectedMutators(parsed.mutators);
                        }
                      }}
                      class="custom-code-input"
                    />
                  </div>
                </div>
              )}
            </div>

            <div class="panel" style={{ padding: '14px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                道号：
                <input
                  type="text"
                  maxLength={12}
                  value={charName}
                  onInput={(e) => setCharName((e.target as HTMLInputElement).value)}
                  style={{
                    background: 'var(--bg-deep)',
                    border: '1px solid var(--line-bright)',
                    color: 'var(--gold-bright)',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    fontFamily: 'inherit',
                  }}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                🌱 种子码：
                <input
                  type="text"
                  maxLength={10}
                  value={seedInput}
                  placeholder={String(seed)}
                  onInput={(e) => applyCustomSeed((e.target as HTMLInputElement).value)}
                  style={{
                    width: '108px',
                    background: 'var(--bg-deep)',
                    border: '1px solid var(--line-bright)',
                    color: '#9ff3e6',
                    padding: '6px 8px',
                    borderRadius: '6px',
                    fontFamily: 'inherit',
                  }}
                />
                <button
                  type="button"
                  class="btn btn-sm"
                  onClick={() => {
                    sfx.click();
                    const s = (Date.now() ^ (seed * 31)) & 0xfffffff;
                    setSeed(s);
                    setSeedInput(String(s));
                    setRootId(rollRandomRoot(s));
                    setActiveChallenge(null);
                  }}
                >
                  🎲
                </button>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px' }}>
                ⚔️ 好友战帖：
                <input
                  type="text"
                  value={challengeInput}
                  placeholder="粘贴 BWCH: 战帖码接战…"
                  onInput={(e) => {
                    const val = (e.target as HTMLInputElement).value;
                    setChallengeInput(val);
                    const parsed = parseChallengeCode(val);
                    if (parsed) {
                      sfx.resonance();
                      setActiveChallenge(parsed);
                      setSeed(parsed.seed);
                      setSeedInput(String(parsed.seed));
                      setRootId(rollRandomRoot(parsed.seed));
                      if (meta.unlockedLineages.includes(parsed.lineage)) {
                        setSelectedLineage(parsed.lineage);
                      }
                      if (parsed.runMode === 'standard' || parsed.runMode === 'wild' || parsed.runMode === 'boss-rush') {
                        setRunMode(parsed.runMode);
                      }
                      setAscension(Math.min(meta.maxAscensionUnlocked, parsed.ascension));
                    } else if (!val.trim()) {
                      setActiveChallenge(null);
                    }
                  }}
                  style={{
                    width: '170px',
                    background: 'var(--bg-deep)',
                    border: `1px solid ${activeChallenge ? '#ffd875' : 'var(--line-bright)'}`,
                    color: '#ffe89c',
                    padding: '6px 8px',
                    borderRadius: '6px',
                    fontFamily: 'inherit',
                  }}
                />
                {activeChallenge && (
                  <span style={{ fontSize: '12px', color: '#ffe599' }}>
                    已接战【{activeChallenge.challengerName}】（胜{activeChallenge.targetWins}/极伤{activeChallenge.targetMaxHit}）
                  </span>
                )}
              </label>

              {Object.values(meta.talents ?? {}).some((v) => (v ?? 0) > 0) && (
                <label
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--muted)', cursor: 'pointer' }}
                  title="开启后本局不享受轮回殿道果天赋加成，适合硬核纯净冲榜"
                >
                  <input
                    type="checkbox"
                    checked={pureMode}
                    onChange={(e) => setPureMode((e.target as HTMLInputElement).checked)}
                  />
                  纯净模式（关闭道果天赋）
                </label>
              )}

              {meta.maxAscensionUnlocked > 0 && (
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  天道劫数：
                  <select
                    value={ascension}
                    onChange={(e) => setAscension(Number((e.target as HTMLSelectElement).value))}
                    style={{
                      background: 'var(--bg-deep)',
                      border: '1px solid var(--line-bright)',
                      color: 'var(--gold-bright)',
                      padding: '6px 10px',
                      borderRadius: '6px',
                    }}
                  >
                    {Array.from({ length: meta.maxAscensionUnlocked + 1 }, (_, i) => (
                      <option key={i} value={i}>
                        {i === 0 ? '凡尘常劫 (0重)' : `天道压制 第 ${i} 重`}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {ascension > 0 && (
                <div style={{ width: '100%', display: 'flex', flexWrap: 'wrap', gap: '6px', paddingTop: '4px', borderTop: '1px dashed rgba(223,196,149,0.2)' }}>
                  {ASCENSION_TIERS.filter((t) => t.level <= ascension).map((t) => (
                    <span
                      key={t.level}
                      class="hud-pill"
                      style={{ fontSize: '11.5px', borderColor: 'rgba(255, 138, 122, 0.5)', color: '#ffcfc6' }}
                      title={t.desc}
                    >
                      ⛈ {t.title}：{t.desc}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* STS2 标志性全景角色展示台：左透明全身动态立绘 + 右道统功法与先天天资 */}
            {(() => {
              const activeLin = LINEAGE_LIST.find((l) => l.id === selectedLineage) ?? LINEAGE_LIST[0];
              return (
                <section
                  class="sts2-setup-hero"
                  style={{ '--setup-bg': `url(${getArenaStageBackdrop(1, 'mortal')})` } as Record<string, string>}
                >
                  <div class="sts2-setup-sprite-stage">
                    <div class="sts2-ground-shadow" aria-hidden="true" />
                    <img
                      key={activeLin.id}
                      src={PLAYER_BATTLE_SPRITES[activeLin.id]}
                      alt={activeLin.name}
                      class="sts2-setup-sprite"
                      draggable={false}
                    />
                  </div>
                  <div class="sts2-setup-info">
                    <div class="sts2-setup-title-row">
                      <h3>{activeLin.name}</h3>
                      <span class="sts2-setup-badge">{activeLin.sect} · {activeLin.title}</span>
                    </div>
                    <div class="sts2-setup-stats">
                      <span>❤ 基础气血 {activeLin.baseHp}</span>
                      <span>⚡ 初始真元 3</span>
                      <span>🧬 {root.name}（{root.grade}）</span>
                    </div>
                    <p class="sts2-setup-desc">{activeLin.description}</p>
                    <div class="sts2-setup-method">
                      <strong>✦ 本命功法 · {activeLin.starterMethodName}</strong>
                      <span>{activeLin.starterMethodDesc}</span>
                    </div>
                    <div class="sts2-setup-root-row">
                      <div>
                        <strong style={{ color: 'var(--green)', fontSize: '12.5px' }}>✦ {root.passiveText}</strong>
                        <div style={{ color: 'var(--muted)', fontSize: '11.5px' }}>{root.description}</div>
                      </div>
                      <button type="button" class="btn btn-sm" disabled={rerollsLeft <= 0} onClick={handleRerollRoot}>
                        🎲 重掷灵根（余 {rerollsLeft}）
                      </button>
                    </div>
                  </div>
                </section>
              );
            })()}

            <div class="sts2-lineage-dock">
              {LINEAGE_LIST.map((lin) => {
                const unlocked = meta.unlockedLineages.includes(lin.id);
                return (
                  <button
                    key={lin.id}
                    type="button"
                    class={`sts2-lineage-btn${selectedLineage === lin.id ? ' selected' : ''}${!unlocked ? ' locked' : ''}`}
                    onClick={() => {
                      if (!unlocked) return;
                      sfx.click();
                      setSelectedLineage(lin.id);
                    }}
                  >
                    <img src={PLAYER_PORTRAITS[lin.id]} alt={lin.name} class="lineage-thumb" />
                    <strong>{lin.name}</strong>
                    <small>{unlocked ? `❤${lin.baseHp}` : `🔒${lin.unlockCost}道果`}</small>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" class="btn btn-primary sts2-proceed-btn" onClick={startNewRun}>
                ⚔ 破壳降生 · 开启
                {runMode === 'wild' ? '狂野天道试炼' : runMode === 'boss-rush' ? '三界大能连战' : '新一世仙途'} ➔
              </button>
            </div>
          </main>
        )}

        {/* ==================== 轮回天书 & 万法图鉴 ==================== */}
        {screen === 'codex' && (
          <CodexScreen
            meta={meta}
            onUnlockLineage={(id, cost) => {
              const next = unlockLineageInMeta(meta, id, cost);
              if (next) {
                sfx.resonance();
                setMeta(next);
              }
            }}
            onBuyReroll={() => {
              const next = buyRerollUpgradeInMeta(meta);
              if (next) {
                sfx.resonance();
                setMeta(next);
              }
            }}
            onBuyTalent={(tid) => {
              const next = buyMetaTalent(meta, tid);
              if (next) {
                sfx.breakthrough();
                setMeta(next);
              }
            }}
            onImportMeta={(imported) => {
              sfx.breakthrough();
              setMeta(imported);
            }}
            onBack={() => setScreen('title')}
          />
        )}

        {screen === 'sandbox' && (
          <SandboxView
            onLaunch={(sbRun) => {
              setRun(sbRun);
              setScreen('run');
            }}
            onBack={() => setScreen('title')}
          />
        )}

        {/* ==================== 单局游戏主舞台 ==================== */}
        {screen === 'run' && run && (
          <>
            <TopHud
              run={run}
              muted={muted}
              bgmOn={bgmOn}
              fastPlay={fastPlay}
              compact={run.phase === 'combat'}
              onUseConsumable={(idx) =>
                setRun((prev) => {
                  if (!prev) return prev;
                  return useConsumable(prev, idx);
                })
              }
              onDiscardConsumable={(idx) =>
                setRun((prev) => {
                  if (!prev) return prev;
                  const next = prev.consumables.filter((_, i) => i !== idx);
                  return { ...prev, consumables: next };
                })
              }
              onOpenMap={
                run.phase !== 'map' && run.phase !== 'gameover' && run.phase !== 'victory'
                  ? () => setMapPeekOpen(true)
                  : undefined
              }
              onToggleFastPlay={toggleFastPlay}
              onToggleMute={toggleMute}
              onToggleBgm={toggleBgm}
              onOpenDeck={() => setDeckOpen(true)}
              onAbandon={handleAbandon}
            />

            {run.phase === 'blessing' && (
              <BlessingView
                run={run}
                onSelectBlessing={(id) => setRun((prev) => (prev ? chooseStartingBlessing(prev, id, meta) : prev))}
              />
            )}

            {run.phase === 'map' && (
              <StarMapView
                run={run}
                onSelectNode={(nodeId) => {
                  sfx.mapStep();
                  const next = enterMapNode(run, nodeId, meta.achievements);
                  if (next.phase === 'combat') sfx.cardDraw(5);
                  if (next.phase === 'gameover') finalizeRun(next);
                  else setRun(next);
                }}
              />
            )}

            {run.phase === 'combat' && run.combat && (
              <BattleArena
                run={run}
                fastPlay={fastPlay}
                onPlayCard={(uid, target) => setRun((prev) => (prev ? playCardOnTarget(prev, uid, target) : prev))}
                onActivateTreasure={(tid) => setRun((prev) => (prev ? activateTreasure(prev, tid) : prev))}
                onEndTurn={() => setRun((prev) => (prev ? endPlayerTurn(prev) : prev))}
                onRewindTurn={() => setRun((prev) => (prev ? rewindCombatTurn(prev) : prev))}
                onSwitchTarget={(t) => setRun((prev) => (prev ? switchCombatTarget(prev, t) : prev))}
                onResolveChoice={(uids) => setRun((prev) => (prev ? resolveCombatChoice(prev, uids) : prev))}
                onClaimVictory={() => {
                  if (run.combat?.isSandbox) {
                    setRun(loadActiveRun());
                    setScreen('sandbox');
                    return;
                  }
                  const next = resolveCombatVictory(run, meta.achievements);
                  if (next.phase === 'victory') finalizeRun(next);
                  else setRun(next);
                }}
                onAcceptDefeat={() => finalizeRun({ ...run, phase: 'gameover' })}
              />
            )}

            {(run.phase === 'reward' || run.phase === 'breakthrough') && run.reward && (
              <RewardView
                run={run}
                onPickCard={(defId) => setRun((prev) => (prev ? claimRewardCard(prev, defId) : prev))}
                onPickRelic={() => setRun((prev) => (prev ? claimRewardRelic(prev) : prev))}
                onPickMaterial={() => setRun((prev) => (prev ? claimRewardMaterial(prev) : prev))}
                onPickConsumable={() => setRun((prev) => (prev ? claimRewardConsumable(prev) : prev))}
                onPickTreasure={() => setRun((prev) => (prev ? claimRewardTreasure(prev) : prev))}
                onPickMethod={(mid) => setRun((prev) => (prev ? claimSecondaryMethod(prev, mid) : prev))}
                onPickTrueSpirit={(sid) => setRun((prev) => (prev ? claimTrueSpirit(prev, sid) : prev))}
                onPickSupremeLaw={(lid) => setRun((prev) => (prev ? claimSupremeLaw(prev, lid) : prev))}
                onPickLaw={(lawId) => setRun((prev) => (prev ? claimBreakthroughLaw(prev, lawId) : prev))}
                onContinue={() => {
                  setRun((prev) => {
                    if (!prev) return prev;
                    const advanced = finishRewardAndAdvance(prev, meta);
                    setMeta(loadMetaSave());
                    return advanced;
                  });
                }}
              />
            )}

            {run.phase === 'abode' && (
              <AbodeView
                run={run}
                onUpgradeEnchant={(uid, mat) => setRun((prev) => (prev ? abodeUpgradeOrEnchant(prev, uid, mat) : prev))}
                onBrew={(mode) => {
                  const res = abodeBrewElixir(run, mode);
                  setRun(res.nextRun);
                  return res.message;
                }}
                onPurge={(uid) => setRun((prev) => (prev ? abodePurgeCard(prev, uid) : prev))}
                onCleanseSha={() => {
                  const res = abodeCleanseSha(run);
                  setRun(res.nextRun);
                  return res.message;
                }}
                onForgeVerdantKey={() => {
                  const res = abodeForgeVerdantKey(run);
                  setRun(res.nextRun);
                  return res.message;
                }}
                onFuseCards={(uidA, uidB) => {
                  const res = abodeFuseCards(run, uidA, uidB, meta.achievements);
                  setRun(res.nextRun);
                  return res.message;
                }}
                onSpendDaoToken={(mode) => {
                  const res = abodeSpendDaoToken(run, mode);
                  setRun(res.nextRun);
                  return res.message;
                }}
                onLeave={() => setRun((prev) => (prev ? leaveSubSceneToMap(prev) : prev))}
              />
            )}

            {run.phase === 'event' && run.activeEvent && (
              <EventView
                run={run}
                onChoose={(cid) => {
                  const next = chooseEncounterOption(run, cid, meta.achievements);
                  if (next.phase === 'gameover') finalizeRun(next);
                  else setRun(next);
                }}
                onLeave={() => setRun((prev) => (prev ? leaveSubSceneToMap(prev) : prev))}
              />
            )}

            {run.phase === 'shop' && run.shop && (
              <ShopView
                run={run}
                onBuyCard={(i) => setRun((prev) => (prev ? shopBuyCard(prev, i) : prev))}
                onBuyRelic={(i) => setRun((prev) => (prev ? shopBuyRelic(prev, i) : prev))}
                onBuyMaterial={(i) => setRun((prev) => (prev ? shopBuyMaterial(prev, i) : prev))}
                onBuyConsumable={(i) => setRun((prev) => (prev ? shopBuyConsumable(prev, i) : prev))}
                onBuyElixir={() => setRun((prev) => (prev ? shopBuyElixir(prev) : prev))}
                onPurgeCard={(uid) => setRun((prev) => (prev ? shopPurgeCard(prev, uid) : prev))}
                onRestock={() => setRun((prev) => (prev ? shopRestock(prev, meta.achievements) : prev))}
                onForgeTreasure={() => setRun((prev) => (prev ? shopForgeTreasure(prev) : prev))}
                onExpandPouch={() => setRun((prev) => (prev ? shopExpandPouch(prev) : prev))}
                onBuyHeavenKey={() => setRun((prev) => (prev ? shopBuyHeavenKey(prev) : prev))}
                onLeave={() => setRun((prev) => (prev ? leaveSubSceneToMap(prev) : prev))}
              />
            )}

            {run.phase === 'auction' && run.auction && (
              <AuctionView
                run={run}
                onBuyLot={(lid) => setRun((prev) => (prev ? auctionBuyLot(prev, lid) : prev))}
                onAmbush={() => setRun((prev) => (prev ? auctionAmbushBuyer(prev) : prev))}
                onLeave={() => setRun((prev) => (prev ? leaveSubSceneToMap(prev) : prev))}
              />
            )}

            {run.phase === 'remnant' && meta.pastLifeRemnant && (
              <RemnantView
                meta={meta}
                onClaim={(mode) => setRun((prev) => (prev ? claimPastLifeRemnant(prev, meta, mode) : prev))}
              />
            )}

            {(run.phase === 'gameover' || run.phase === 'victory') && (
              <SettlementView
                run={run}
                karmaEarned={settledKarma ?? 0}
                newAchievements={newAchievements}
                onReturnTitle={() => {
                  setRun(null);
                  setScreen('title');
                }}
              />
            )}
          </>
        )}

        {/* ==================== 全局星图随时预览弹窗（STS2 M键查看路线） ==================== */}
        {mapPeekOpen && run && (
          <div class="modal-backdrop" onClick={() => setMapPeekOpen(false)}>
            <div class="panel modal-box sts2-map-peek-modal" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
                <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>
                  🗺 星图路线预览（仅供规划后续精英/洞府/坊市 · 按 M 或 Esc 关闭）
                </h3>
                <button type="button" class="btn btn-sm btn-primary" onClick={() => setMapPeekOpen(false)}>
                  返回当前场景
                </button>
              </div>
              <div class="sts2-map-peek-scroll">
                <StarMapView run={run} readOnly onSelectNode={() => {}} />
              </div>
            </div>
          </div>
        )}

        {/* ==================== 牌库总览弹窗 ==================== */}
        {deckOpen && run && (
          <div class="modal-backdrop" onClick={() => setDeckOpen(false)}>
            <div class="panel modal-box" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>当前神通牌库（{run.deck.length} 张）</h3>
                <button type="button" class="btn btn-sm" onClick={() => setDeckOpen(false)}>
                  关闭
                </button>
              </div>
              <div class="hand-grid">
                {run.deck.map((inst) => (
                  <CardView key={inst.uid} instance={inst} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
