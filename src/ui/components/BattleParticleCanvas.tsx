import { useEffect, useRef } from 'preact/hooks';
import type { ElementTag, WorldId } from '../../core/types';

export interface ParticleBurstSignal {
  id: number;
  side: 'player' | 'enemy' | 'center';
  element: ElementTag | 'shield-break' | 'gold-surge';
  intensity?: number;
}

export interface ProjectileSignal {
  id: number;
  from: 'player' | 'enemy';
  to: 'player' | 'enemy';
  element: ElementTag | 'gold-surge';
  style: 'sword' | 'orb' | 'bolt' | 'claw';
  count?: number;
}

interface ActiveProjectile {
  t: number;
  speed: number;
  sx: number;
  sy: number;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  color: string;
  glow: string;
  style: ProjectileSignal['style'];
  trail: { x: number; y: number }[];
}

interface ShockwaveRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  gravity: number;
  color: string;
  shape: 'spark' | 'shard' | 'orb' | 'leaf';
  rot: number;
  vrot: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  color: string;
}

const BURST_PALETTES: Record<ParticleBurstSignal['element'], string[]> = {
  metal: ['#fff6d6', '#fae0ae', '#ebd08c', '#ffffff'],
  thunder: ['#f3e8ff', '#c9a6ff', '#9c6bff', '#ffffff'],
  fire: ['#fff0b8', '#ff9b54', '#ef5b38', '#ffd166'],
  water: ['#e3f6ff', '#8fd2ff', '#4ea8de', '#ffffff'],
  earth: ['#f3dfb8', '#caa36b', '#8c6b3f', '#ffe8b3'],
  wood: ['#d8ffe6', '#7ee8a5', '#42b874', '#b8f5cc'],
  sha: ['#ffc2d1', '#e85d79', '#9e1938', '#ff4d6d'],
  none: ['#efe9dc', '#dfc495', '#a6b6b5'],
  'shield-break': ['#ffffff', '#aee4ff', '#69b8eb', '#3a86ff'],
  'gold-surge': ['#fff9db', '#ffe066', '#f59f00', '#ffffff'],
};

export function BattleParticleCanvas({
  world,
  burst,
  projectile,
}: {
  world: WorldId;
  burst: ParticleBurstSignal | null;
  projectile?: ProjectileSignal | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const projectilesRef = useRef<ActiveProjectile[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);
  const motesRef = useRef<AmbientMote[]>([]);
  const embersRef = useRef<{ x: number; y: number; vy: number; phase: number; size: number; side: 0 | 1; life: number }[]>([]);
  const worldRef = useRef<WorldId>(world);
  worldRef.current = world;

  // 初始化三界专属环境天象微粒（人界青竹灵尘 / 灵界星芒元气 / 仙界光阴金砂）
  useEffect(() => {
    const palette =
      world === 'immortal'
        ? ['rgba(255, 228, 148, 0.55)', 'rgba(212, 180, 255, 0.45)', 'rgba(255, 246, 210, 0.6)']
        : world === 'spirit'
          ? ['rgba(143, 245, 226, 0.48)', 'rgba(130, 196, 255, 0.45)', 'rgba(223, 196, 149, 0.4)']
          : ['rgba(148, 218, 172, 0.42)', 'rgba(223, 196, 149, 0.36)', 'rgba(255, 255, 255, 0.25)'];

    const motes: AmbientMote[] = [];
    for (let i = 0; i < 26; i++) {
      motes.push({
        x: Math.random(),
        y: Math.random(),
        vx: world === 'mortal' ? 0.00035 + Math.random() * 0.0004 : (Math.random() - 0.5) * 0.0003,
        vy: world === 'mortal' ? 0.00025 + Math.random() * 0.0003 : -(0.00025 + Math.random() * 0.00045),
        size: 1.4 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        color: palette[i % palette.length],
      });
    }
    motesRef.current = motes;

    const embers: { x: number; y: number; vy: number; phase: number; size: number; side: 0 | 1; life: number }[] = [];
    for (let i = 0; i < 18; i++) {
      const side: 0 | 1 = i % 2 === 0 ? 0 : 1;
      embers.push({
        side,
        x: (side === 0 ? 0.085 : 0.915) + (Math.random() - 0.5) * 0.05,
        y: 0.56 - Math.random() * 0.36,
        vy: -(0.0014 + Math.random() * 0.0018),
        phase: Math.random() * Math.PI * 2,
        size: 1.2 + Math.random() * 1.9,
        life: Math.random(),
      });
    }
    embersRef.current = embers;
  }, [world]);

  // 响应技能命中与破盾迸射粒子
  useEffect(() => {
    if (!burst || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const w = canvas.width || 800;
    const h = canvas.height || 360;
    const cx = burst.side === 'player' ? w * 0.22 : burst.side === 'enemy' ? w * 0.78 : w * 0.5;
    const cy = h * 0.46;

    const colors = BURST_PALETTES[burst.element] ?? BURST_PALETTES.metal;
    const count = Math.min(48, Math.round(24 * (burst.intensity ?? 1)));
    const shape: Particle['shape'] =
      burst.element === 'water' || burst.element === 'shield-break' || burst.element === 'earth'
        ? 'shard'
        : burst.element === 'wood'
          ? 'leaf'
          : burst.element === 'fire' || burst.element === 'sha'
            ? 'orb'
            : 'spark';

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (2.2 + Math.random() * 6.4) * (burst.intensity ?? 1);
      particlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 28,
        y: cy + (Math.random() - 0.5) * 34,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst.element === 'fire' ? 2.2 : 0.8),
        size: 2.2 + Math.random() * 4.2,
        alpha: 1,
        decay: 0.022 + Math.random() * 0.024,
        gravity: burst.element === 'fire' || burst.element === 'sha' ? -0.06 : 0.14,
        color: colors[i % colors.length],
        shape,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
      });
    }
  }, [burst?.id]);

  // v35.0.0 响应法宝/飞剑贝塞尔弹道发射
  useEffect(() => {
    if (!projectile || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const w = canvas.width || 800;
    const h = canvas.height || 360;
    const colors = BURST_PALETTES[projectile.element] ?? BURST_PALETTES.metal;
    const sx = projectile.from === 'player' ? w * 0.24 : w * 0.76;
    const tx = projectile.to === 'player' ? w * 0.22 : w * 0.78;
    const sy = h * 0.48;
    const ty = h * 0.45;
    const n = Math.min(4, Math.max(1, projectile.count ?? 1));
    for (let i = 0; i < n; i++) {
      const arcLift = (i % 2 === 0 ? -1 : 1) * (45 + i * 24) - 25;
      projectilesRef.current.push({
        t: -i * 0.14,
        speed: projectile.style === 'bolt' ? 0.11 : 0.065,
        sx,
        sy: sy + (Math.random() - 0.5) * 24,
        cx: (sx + tx) * 0.5,
        cy: (sy + ty) * 0.5 + arcLift,
        tx: tx + (Math.random() - 0.5) * 20,
        ty: ty + (Math.random() - 0.5) * 22,
        color: colors[0],
        glow: colors[1] ?? colors[0],
        style: projectile.style,
        trail: [],
      });
    }
  }, [projectile?.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = Math.round(rect.width);
        canvas.height = Math.round(rect.height);
      }
    };
    syncSize();
    window.addEventListener('resize', syncSize);

    let rafId = 0;
    let tick = 0;
    const render = () => {
      tick += 0.03;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // 0. 左右火盆/灵灯动态摇曳光晕（Additive 暖光呼吸 + 地面低空流雾）
      const curWorld = worldRef.current;
      const flickerL = 0.78 + 0.14 * Math.sin(tick * 2.9) + 0.08 * Math.sin(tick * 6.7);
      const flickerR = 0.78 + 0.14 * Math.sin(tick * 2.5 + 1.8) + 0.08 * Math.sin(tick * 5.9 + 0.9);
      const glowInner =
        curWorld === 'immortal'
          ? 'rgba(255, 224, 132, 0.24)'
          : curWorld === 'spirit'
            ? 'rgba(120, 238, 228, 0.22)'
            : 'rgba(255, 162, 68, 0.28)';
      const glowOuter =
        curWorld === 'immortal'
          ? 'rgba(196, 134, 255, 0)'
          : curWorld === 'spirit'
            ? 'rgba(52, 168, 210, 0)'
            : 'rgba(255, 86, 24, 0)';

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const drawBrazierGlow = (bx: number, by: number, rad: number, alpha: number) => {
        const g = ctx.createRadialGradient(bx, by, 4, bx, by, rad);
        g.addColorStop(0, glowInner);
        g.addColorStop(1, glowOuter);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, rad, 0, Math.PI * 2);
        ctx.fill();
      };
      drawBrazierGlow(w * 0.085, h * 0.56, Math.min(w, h) * 0.34, flickerL);
      drawBrazierGlow(w * 0.915, h * 0.56, Math.min(w, h) * 0.34, flickerR);

      // 左右火盆升腾火星
      const emberColor = curWorld === 'spirit' ? '#9ff7ec' : '#ffd27a';
      for (const em of embersRef.current) {
        em.y += em.vy;
        em.x += Math.sin(tick * 2.2 + em.phase) * 0.00045;
        em.life -= 0.008;
        if (em.life <= 0 || em.y < 0.14) {
          em.x = (em.side === 0 ? 0.085 : 0.915) + (Math.random() - 0.5) * 0.045;
          em.y = 0.56 + (Math.random() - 0.5) * 0.04;
          em.life = 0.65 + Math.random() * 0.35;
        }
        ctx.globalAlpha = Math.max(0, Math.min(0.85, em.life));
        ctx.fillStyle = emberColor;
        ctx.beginPath();
        ctx.arc(em.x * w, em.y * h, em.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 低空流动水墨薄雾（前景纵深感）
      ctx.save();
      const mistShift = ((tick * 12) % (w + 420)) - 210;
      const mistGrad = ctx.createRadialGradient(mistShift, h * 0.92, 18, mistShift, h * 0.92, w * 0.42);
      mistGrad.addColorStop(0, curWorld === 'spirit' ? 'rgba(130, 212, 224, 0.10)' : 'rgba(218, 206, 186, 0.08)');
      mistGrad.addColorStop(1, 'rgba(12, 18, 24, 0)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
      ctx.restore();

      // 1. 绘制三界常驻灵韵微尘
      for (const m of motesRef.current) {
        m.x += m.vx + Math.sin(tick + m.phase) * 0.0002;
        m.y += m.vy;
        if (m.x > 1.02) m.x = -0.02;
        if (m.x < -0.02) m.x = 1.02;
        if (m.y > 1.02) m.y = -0.02;
        if (m.y < -0.02) m.y = 1.02;

        const twinkle = 0.45 + 0.55 * Math.sin(tick * 1.8 + m.phase);
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. 绘制战斗打击火花/冰晶/烈焰粒子
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.96;
        p.rot += p.vrot;
        p.alpha -= p.decay;
        if (p.alpha <= 0.02) {
          list.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;

        if (p.shape === 'spark') {
          ctx.lineWidth = Math.max(1.4, p.size * 0.52);
          ctx.beginPath();
          ctx.moveTo(-p.size * 1.9, 0);
          ctx.lineTo(p.size * 1.9, 0);
          ctx.stroke();
        } else if (p.shape === 'shard') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.4);
          ctx.lineTo(p.size * 0.9, 0);
          ctx.lineTo(0, p.size * 1.4);
          ctx.lineTo(-p.size * 0.9, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'leaf') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      // 2.5 v35.0.0 渲染贝塞尔法宝/飞剑弹道与命中冲击波环
      const projs = projectilesRef.current;
      if (projs.length > 0 || shockwavesRef.current.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = projs.length - 1; i >= 0; i--) {
          const pr = projs[i];
          pr.t += pr.speed;
          if (pr.t < 0) continue;
          if (pr.t >= 1) {
            shockwavesRef.current.push({
              x: pr.tx,
              y: pr.ty,
              r: 10,
              maxR: pr.style === 'bolt' ? 76 : 58,
              alpha: 0.92,
              color: pr.glow,
            });
            projs.splice(i, 1);
            continue;
          }
          const u = 1 - pr.t;
          const x = u * u * pr.sx + 2 * u * pr.t * pr.cx + pr.t * pr.t * pr.tx;
          const y = u * u * pr.sy + 2 * u * pr.t * pr.cy + pr.t * pr.t * pr.ty;
          const dx = 2 * u * (pr.cx - pr.sx) + 2 * pr.t * (pr.tx - pr.cx);
          const dy = 2 * u * (pr.cy - pr.sy) + 2 * pr.t * (pr.ty - pr.cy);
          const angle = Math.atan2(dy, dx);

          pr.trail.push({ x, y });
          if (pr.trail.length > 12) pr.trail.shift();

          if (pr.trail.length > 1) {
            for (let k = 1; k < pr.trail.length; k++) {
              const frac = k / pr.trail.length;
              ctx.globalAlpha = frac * 0.78;
              ctx.strokeStyle = pr.glow;
              ctx.lineWidth = Math.max(1.5, frac * (pr.style === 'bolt' ? 5.5 : 4.2));
              ctx.beginPath();
              ctx.moveTo(pr.trail[k - 1].x, pr.trail[k - 1].y);
              ctx.lineTo(pr.trail[k].x, pr.trail[k].y);
              ctx.stroke();
            }
          }

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.globalAlpha = 0.96;
          if (pr.style === 'sword') {
            ctx.fillStyle = pr.color;
            ctx.beginPath();
            ctx.moveTo(18, 0);
            ctx.lineTo(-10, -4.5);
            ctx.lineTo(-16, 0);
            ctx.lineTo(-10, 4.5);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-12, 0);
            ctx.lineTo(16, 0);
            ctx.stroke();
          } else {
            const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 14);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(0.45, pr.color);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, 14, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        const rings = shockwavesRef.current;
        for (let i = rings.length - 1; i >= 0; i--) {
          const rg = rings[i];
          rg.r += (rg.maxR - rg.r) * 0.24 + 2.5;
          rg.alpha -= 0.068;
          if (rg.alpha <= 0.02) {
            rings.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = rg.alpha;
          ctx.strokeStyle = rg.color;
          ctx.lineWidth = Math.max(1.2, rg.alpha * 4.5);
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  return <canvas ref={canvasRef} class="battle-particle-canvas" aria-hidden="true" />;
}
