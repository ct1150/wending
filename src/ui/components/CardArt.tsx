import type { CardDef, CardRarity, CardType, ElementTag } from '../../core/types';
import { ALCHEMY_CARD_SCENES } from './card-art/alchemy-art';
import { ARRAY_CARD_SCENES } from './card-art/array-art';
import { BODY_CARD_SCENES } from './card-art/body-art';
import { DEMON_CARD_SCENES } from './card-art/demon-art';
import { NEUTRAL_CARD_SCENES } from './card-art/neutral-art';
import { type CardSceneRenderer, ELEMENT_PALETTES, InkMountains, SacredWheel } from './card-art/palettes';
import { SWORD_CARD_SCENES } from './card-art/sword-art';
import { V20_CARD_SCENES } from './card-art/v20-art';
import { V27_CARD_SCENES } from './card-art/v27-art';
import { V31_CARD_SCENES } from './card-art/v31-art';
import { V34_CARD_SCENES } from './card-art/v34-art';
import { PAINTED_CARD_ART } from './PaintedCardArt';

export const ALL_CARD_SCENES: Record<string, CardSceneRenderer> = {
  ...SWORD_CARD_SCENES,
  ...DEMON_CARD_SCENES,
  ...ALCHEMY_CARD_SCENES,
  ...ARRAY_CARD_SCENES,
  ...BODY_CARD_SCENES,
  ...NEUTRAL_CARD_SCENES,
  ...V20_CARD_SCENES,
  ...V27_CARD_SCENES,
  ...V31_CARD_SCENES,
  ...V34_CARD_SCENES,
};

let artInstanceCounter = 0;

export function CardArt({
  cardId,
  type,
  element,
  rarity,
  lineage,
  upgraded,
}: {
  cardId?: string;
  type: CardType;
  element: ElementTag;
  rarity?: CardRarity;
  lineage?: CardDef['lineage'];
  upgraded?: boolean;
}) {
  const pal = ELEMENT_PALETTES[element];
  const uid = `${cardId ?? 'g'}-${type}-${element}-${upgraded ? 'u' : 'b'}-${++artInstanceCounter % 9999}`;
  const isSupreme = rarity === 'supreme';
  const isMythic = rarity === 'mythic' || isSupreme;
  const isRare = rarity === 'rare';
  const paintedUrl = cardId ? PAINTED_CARD_ART[cardId] : undefined;
  if (paintedUrl) {
    return (
      <div class={`card-art-painted-wrap${isSupreme ? ' is-supreme' : isMythic ? ' is-mythic' : ''}`}>
        <img src={paintedUrl} alt="" class="card-art-painted" draggable={false} />
      </div>
    );
  }
  const scene = cardId ? ALL_CARD_SCENES[cardId] : undefined;

  return (
    <svg
      viewBox="0 0 220 136"
      preserveAspectRatio="xMidYMid slice"
      class="card-art-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color={pal.skyTop} />
          <stop offset="58%" stop-color={pal.skyMid} />
          <stop offset="100%" stop-color={pal.skyDeep} />
        </linearGradient>
        <radialGradient id={`aura-${uid}`} cx="50%" cy="48%" r="58%">
          <stop offset="0%" stop-color={pal.main} stop-opacity={isMythic ? '0.52' : isRare ? '0.38' : '0.28'} />
          <stop offset="62%" stop-color={pal.skyMid} stop-opacity="0.18" />
          <stop offset="100%" stop-color="#04090e" stop-opacity="0" />
        </radialGradient>
        <linearGradient id={`blade-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color={pal.main} />
          <stop offset="56%" stop-color={pal.glow} />
          <stop offset="100%" stop-color={pal.bright} />
        </linearGradient>
        <radialGradient id={`vig-${uid}`} cx="50%" cy="48%" r="72%">
          <stop offset="62%" stop-color="#000000" stop-opacity="0" />
          <stop offset="100%" stop-color="#03070b" stop-opacity="0.72" />
        </radialGradient>
      </defs>

      {/* 第 0 层：三界夜色水墨天幕与双层流霞星云背光 */}
      <rect x="0" y="0" width="220" height="136" fill={`url(#sky-${uid})`} />
      <ellipse cx="48" cy="28" rx="76" ry="44" fill={pal.accent} opacity="0.11" />
      <ellipse cx="176" cy="108" rx="82" ry="42" fill={pal.main} opacity="0.14" />
      <rect x="0" y="0" width="220" height="136" fill={`url(#aura-${uid})`} />

      {/* 国风绢本暗纹：四角云雷折线与星汉细尘 */}
      <g opacity="0.22" stroke={pal.glow} stroke-width="0.6" fill="none">
        <path d="M8 18 V8 H20 M212 18 V8 H200 M8 118 V128 H20 M212 118 V128 H200" />
        <line x1="28" y1="8" x2="192" y2="8" stroke-dasharray="2 8" opacity="0.55" />
      </g>

      {/* 玄天钻晶 / 仙品鎏金：神圣天道轮背光；升阶神通：翠玉瑞气内环 */}
      {isSupreme ? (
        <SacredWheel cx={110} cy={68} r={60} color="#9cf2ff" glow="#f3c4ff" opacity={0.58} />
      ) : isMythic ? (
        <SacredWheel cx={110} cy={68} r={58} color="#ffd875" glow="#fff5cc" opacity={0.42} />
      ) : null}
      {upgraded && (
        <circle cx="110" cy="68" r="61" fill="none" stroke="#8ef5be" stroke-width="0.9" stroke-dasharray="5 4" opacity="0.48" />
      )}

      {/* 第 1~2 层：76 张卡牌一对一独创工笔漆金主画面 */}
      {scene ? (
        scene({ uid, pal, rarity, lineage, upgraded })
      ) : (
        <g>
          <InkMountains pal={pal} />
          <SacredWheel cx={110} cy={68} r={36} color={pal.main} glow={pal.glow} />
        </g>
      )}

      {/* 第 3 层：暗角聚光与内嵌泥金细线画框 */}
      <rect x="0" y="0" width="220" height="136" fill={`url(#vig-${uid})`} />
      <rect
        x="3.5"
        y="3.5"
        width="213"
        height="129"
        rx="4"
        fill="none"
        stroke={isSupreme ? '#aef6ff' : isMythic ? '#ffd875' : upgraded ? '#9cf5be' : pal.rimGold}
        stroke-width={isSupreme ? '1.15' : '0.75'}
        opacity={isSupreme ? '0.78' : isMythic ? '0.52' : '0.28'}
      />
    </svg>
  );
}
