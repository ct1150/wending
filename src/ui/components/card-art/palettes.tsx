import type { VNode } from 'preact';
import type { CardDef, CardRarity, ElementTag } from '../../../core/types';

export interface ArtPalette {
  skyTop: string;
  skyMid: string;
  skyDeep: string;
  main: string;
  glow: string;
  bright: string;
  accent: string;
  darkInk: string;
  rimGold: string;
}

export const ELEMENT_PALETTES: Record<ElementTag, ArtPalette> = {
  metal: {
    skyTop: '#24333d',
    skyMid: '#13212a',
    skyDeep: '#070f15',
    main: '#eccd82',
    glow: '#fff3c9',
    bright: '#ffffff',
    accent: '#7cd8e8',
    darkInk: '#141a1e',
    rimGold: '#f5d98e',
  },
  wood: {
    skyTop: '#133529',
    skyMid: '#0b211b',
    skyDeep: '#05110e',
    main: '#5ee397',
    glow: '#c7ffdd',
    bright: '#f2fff7',
    accent: '#c7a2ff',
    darkInk: '#091813',
    rimGold: '#a6e8b0',
  },
  water: {
    skyTop: '#12334d',
    skyMid: '#0a1f33',
    skyDeep: '#040e19',
    main: '#66c7ff',
    glow: '#d4f3ff',
    bright: '#ffffff',
    accent: '#8ef5e2',
    darkInk: '#071522',
    rimGold: '#9cd8ff',
  },
  fire: {
    skyTop: '#451a14',
    skyMid: '#260e0d',
    skyDeep: '#110607',
    main: '#ff7d47',
    glow: '#ffe0a3',
    bright: '#fffdf2',
    accent: '#ff3d5a',
    darkInk: '#1d0909',
    rimGold: '#ffbe73',
  },
  earth: {
    skyTop: '#362919',
    skyMid: '#20180f',
    skyDeep: '#0e0a07',
    main: '#dfa960',
    glow: '#ffebc2',
    bright: '#fffaf0',
    accent: '#8fd9c4',
    darkInk: '#19120b',
    rimGold: '#efc883',
  },
  thunder: {
    skyTop: '#2a1847',
    skyMid: '#170d2b',
    skyDeep: '#090513',
    main: '#be8cff',
    glow: '#efe0ff',
    bright: '#ffffff',
    accent: '#ffd875',
    darkInk: '#120920',
    rimGold: '#dfc2ff',
  },
  sha: {
    skyTop: '#3d1020',
    skyMid: '#210812',
    skyDeep: '#0d0308',
    main: '#f24e72',
    glow: '#ffc2d1',
    bright: '#fff5f8',
    accent: '#ff9652',
    darkInk: '#18050b',
    rimGold: '#ff8da6',
  },
  none: {
    skyTop: '#291c2e',
    skyMid: '#16101c',
    skyDeep: '#09060d',
    main: '#c985a8',
    glow: '#f5d5e6',
    bright: '#ffffff',
    accent: '#7a8f99',
    darkInk: '#110b14',
    rimGold: '#cfa8be',
  },
};

export interface CardSceneCtx {
  uid: string;
  pal: ArtPalette;
  rarity?: CardRarity;
  lineage?: CardDef['lineage'];
  upgraded?: boolean;
}

export type CardSceneRenderer = (ctx: CardSceneCtx) => VNode;

/** 远黛重峦叠嶂水墨群峰底景 */
export function InkMountains({ pal, variant = 0 }: { pal: ArtPalette; variant?: number }) {
  if (variant === 1) {
    return (
      <g opacity="0.78">
        <path d="M0 108 L34 68 L62 88 L98 52 L138 86 L176 58 L220 94 L220 136 L0 136 Z" fill={pal.skyMid} opacity="0.85" />
        <path d="M0 118 L48 84 L86 106 L132 74 L182 104 L220 82 L220 136 L0 136 Z" fill={pal.skyDeep} opacity="0.92" />
        <path d="M18 96 Q74 86 132 98 T220 92" fill="none" stroke={pal.glow} stroke-width="0.9" opacity="0.18" />
      </g>
    );
  }
  return (
    <g opacity="0.78">
      <path d="M0 102 Q36 66 74 88 Q116 54 156 84 Q190 62 220 88 L220 136 L0 136 Z" fill={pal.skyMid} opacity="0.82" />
      <path d="M0 116 Q52 88 106 108 Q162 82 220 106 L220 136 L0 136 Z" fill={pal.skyDeep} opacity="0.94" />
      <path d="M0 105 Q58 92 118 104 T220 98" fill="none" stroke={pal.glow} stroke-width="1" opacity="0.16" />
    </g>
  );
}

/** 国风祥云流岚 */
export function CloudWisps({ color, opacity = 0.28 }: { color: string; opacity?: number }) {
  return (
    <g opacity={opacity} fill="none" stroke={color} stroke-linecap="round">
      <path d="M14 30 Q32 22 48 29 T82 27" stroke-width="1.4" />
      <path d="M142 24 Q162 16 180 23 T210 21" stroke-width="1.3" />
      <path d="M22 114 Q52 106 84 113 T144 111" stroke-width="1.2" opacity="0.7" />
    </g>
  );
}

/** 周天罗盘八卦暗纹环 */
export function SacredWheel({
  cx = 110,
  cy = 68,
  r = 44,
  color,
  glow,
  opacity = 0.45,
}: {
  cx?: number;
  cy?: number;
  r?: number;
  color: string;
  glow: string;
  opacity?: number;
}) {
  return (
    <g opacity={opacity}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} stroke-width="1.1" />
      <circle cx={cx} cy={cy} r={r - 5} fill="none" stroke={glow} stroke-width="0.7" stroke-dasharray="4 3" />
      <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke={color} stroke-width="0.6" stroke-dasharray="1.5 4.5" />
    </g>
  );
}

/** 精致古剑通用绘制器（支持任意中心坐标、旋转角、缩放与配色） */
export function OrnateSword({
  x,
  y,
  angle = -45,
  scale = 1,
  bladeFill,
  hiltColor = '#f5d589',
  glowColor = '#ffffff',
}: {
  x: number;
  y: number;
  angle?: number;
  scale?: number;
  bladeFill: string;
  hiltColor?: string;
  glowColor?: string;
}) {
  return (
    <g transform={`translate(${x},${y}) rotate(${angle}) scale(${scale})`}>
      {/* 剑气外晕 */}
      <polygon points="0,-54 6,-12 4,22 -4,22 -6,-12" fill={glowColor} opacity="0.22" />
      {/* 剑身双面棱锋 */}
      <polygon points="0,-52 4.4,-10 3.2,22 0,22" fill={bladeFill} />
      <polygon points="0,-52 -4.4,-10 -3.2,22 0,22" fill={glowColor} opacity="0.88" />
      {/* 剑脊血槽金线 */}
      <line x1="0" y1="-46" x2="0" y2="20" stroke={hiltColor} stroke-width="0.9" opacity="0.9" />
      {/* 吞口云纹剑格 */}
      <path d="M-12,21 Q-5,16 0,19 Q5,16 12,21 L9,25 Q0,22 -9,25 Z" fill={hiltColor} stroke="#2a1d0b" stroke-width="0.6" />
      {/* 剑柄与剑首 */}
      <rect x="-2.1" y="24" width="4.2" height="13" rx="1" fill="#3b2614" stroke={hiltColor} stroke-width="0.7" />
      <circle cx="0" cy="39" r="3.2" fill={hiltColor} />
    </g>
  );
}

/** 璀璨星火飞屑粒子组 */
export function Sparkles({ color, points }: { color: string; points: Array<[number, number, number]> }) {
  return (
    <g fill={color}>
      {points.map(([px, py, r], idx) => (
        <g key={idx} transform={`translate(${px},${py})`}>
          <circle cx="0" cy="0" r={r * 1.9} opacity="0.24" />
          <path d={`M0,${-r * 2.2} L${r * 0.55},${-r * 0.55} L${r * 2.2},0 L${r * 0.55},${r * 0.55} L0,${r * 2.2} L${-r * 0.55},${r * 0.55} L${-r * 2.2},0 L${-r * 0.55},${-r * 0.55} Z`} />
        </g>
      ))}
    </g>
  );
}
