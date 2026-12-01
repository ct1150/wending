import { type CardSceneRenderer, CloudWisps, InkMountains, SacredWheel } from './palettes';

/** 体修 · 梵圣炼体道 16 张神通专属工笔漆金插画（含 2 张玄天钻晶卡） */
export const BODY_CARD_SCENES: Record<string, CardSceneRenderer> = {
  'bd-iron-fist': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} />
      <circle cx="110" cy="68" r="36" fill={pal.main} opacity="0.18" />
      <path d="M52 104 L98 62 L134 52 L148 76 L114 96 Z" fill={`url(#blade-${uid})`} stroke={pal.bright} stroke-width="1.3" />
      <path d="M138 42 L176 24 M148 64 L192 58 M136 86 L178 102" stroke={pal.glow} stroke-width="2" stroke-linecap="round" />
    </g>
  ),
  'bd-golden-skin': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={42} color={pal.main} glow={pal.bright} opacity={0.55} />
      <path d="M110 24 L148 44 V82 Q148 112 110 124 Q72 112 72 82 V44 Z" fill={pal.skyDeep} stroke={pal.bright} stroke-width="2" />
      <path d="M110 38 L134 52 V78 Q134 98 110 108 Q86 98 86 78 V52 Z" fill={pal.main} opacity="0.32" />
    </g>
  ),
  'bd-thorns-stance': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      <circle cx="110" cy="68" r="28" fill="none" stroke={pal.bright} stroke-width="2" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <polygon
          key={deg}
          points="110,20 116,42 104,42"
          fill={pal.glow}
          transform={`rotate(${deg} 110 68)`}
        />
      ))}
    </g>
  ),
  'bd-mountain-breaker': ({ uid, pal }) => (
    <g>
      <path d="M18 128 L78 44 L106 72 L132 34 L204 128 Z" fill={pal.skyDeep} stroke={pal.rimGold} stroke-width="1.1" />
      <path d="M108 18 L104 66 L118 82 L106 128" fill="none" stroke={pal.bright} stroke-width="3.2" />
      <circle cx="110" cy="70" r="24" fill={`url(#blade-${uid})`} opacity="0.36" />
    </g>
  ),
  'bd-blood-temper': ({ pal }) => (
    <g>
      <CloudWisps color={pal.glow} />
      <circle cx="110" cy="68" r="34" fill="none" stroke="#ff7a6b" stroke-width="2.2" stroke-dasharray="6 4" />
      <path d="M110 26 C128 52 138 72 110 110 C82 72 92 52 110 26 Z" fill="#ff6a52" opacity="0.65" stroke={pal.bright} stroke-width="1.2" />
    </g>
  ),
  'bd-vajra-palm': ({ uid, pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={46} color={pal.glow} glow={pal.bright} opacity={0.45} />
      <path d="M84 108 L80 62 L92 34 L104 58 L112 28 L122 58 L134 36 L142 66 L134 108 Z" fill={`url(#blade-${uid})`} stroke={pal.bright} stroke-width="1.3" />
    </g>
  ),
  'bd-earth-stomp': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      <ellipse cx="110" cy="104" rx="76" ry="18" fill="none" stroke={pal.glow} stroke-width="2.2" />
      <ellipse cx="110" cy="104" rx="46" ry="11" fill="none" stroke={pal.bright} stroke-width="1.6" />
      <path d="M96 32 H124 L130 98 H90 Z" fill={pal.main} opacity="0.72" stroke={pal.bright} stroke-width="1.2" />
    </g>
  ),
  'bd-qi-meridian': ({ pal }) => (
    <g>
      <CloudWisps color={pal.glow} />
      <path d="M110 18 V118 M76 42 Q110 68 144 42 M70 92 Q110 68 150 92" fill="none" stroke={pal.glow} stroke-width="1.6" />
      {[32, 54, 76, 98].map((y) => (
        <circle key={y} cx="110" cy={y} r="6.5" fill={pal.bright} opacity="0.88" />
      ))}
    </g>
  ),
  'bd-jade-marrow': ({ pal }) => (
    <g>
      <CloudWisps color={pal.glow} />
      <SacredWheel cx={110} cy={68} r={38} color="#7fe3d6" glow="#d8fff9" opacity={0.5} />
      <path d="M110 26 L132 68 L110 110 L88 68 Z" fill="#8ff5e2" opacity="0.55" stroke="#e4fffb" stroke-width="1.6" />
    </g>
  ),
  'bd-thunder-knuckle': ({ uid, pal }) => (
    <g>
      <path d="M40 24 L94 64 L78 72 L138 118" fill="none" stroke={pal.bright} stroke-width="3.6" stroke-linejoin="round" />
      <path d="M180 22 L126 64 L142 72 L86 116" fill="none" stroke={pal.glow} stroke-width="2.4" stroke-linejoin="round" />
      <circle cx="110" cy="68" r="22" fill={`url(#blade-${uid})`} opacity="0.72" />
    </g>
  ),
  'bd-demon-gorilla': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      <path d="M62 118 L76 58 L110 34 L144 58 L158 118 Z" fill={pal.skyDeep} stroke={pal.glow} stroke-width="1.8" />
      <circle cx="96" cy="68" r="4.5" fill="#ffd875" />
      <circle cx="124" cy="68" r="4.5" fill="#ffd875" />
      <path d="M88 88 Q110 100 132 88" fill="none" stroke={pal.bright} stroke-width="2" />
    </g>
  ),
  'bd-counter-surge': ({ uid, pal }) => (
    <g>
      <circle cx="110" cy="68" r="42" fill="none" stroke={pal.glow} stroke-width="2" stroke-dasharray="10 6" />
      <path d="M44 68 H168 M142 46 L172 68 L142 90" fill="none" stroke={`url(#blade-${uid})`} stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  ),
  'bd-immortal-vein': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={50} color="#ffd875" glow="#fff4cc" opacity={0.55} />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <circle key={deg} cx="110" cy="24" r="3.4" fill="#ffe694" transform={`rotate(${deg} 110 68)`} />
      ))}
      <circle cx="110" cy="68" r="14" fill="#ffd875" opacity="0.85" />
    </g>
  ),
  'bd-six-arms': ({ uid, pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={44} color={pal.main} glow={pal.bright} opacity={0.48} />
      {[-55, -25, 10, 170, 205, 235].map((deg) => (
        <path
          key={deg}
          d="M110 68 L166 56"
          stroke={`url(#blade-${uid})`}
          stroke-width="4"
          stroke-linecap="round"
          transform={`rotate(${deg} 110 68)`}
        />
      ))}
      <circle cx="110" cy="68" r="15" fill={pal.bright} opacity="0.82" />
    </g>
  ),
  'bd-vansheng-form': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={56} color="#9cf2ff" glow="#f3c4ff" opacity={0.72} />
      <path d="M110 14 L152 44 L138 118 H82 L68 44 Z" fill="#1e2b48" stroke="#a8f4ff" stroke-width="2.2" />
      <path d="M88 42 L110 24 L132 42 L124 96 H96 Z" fill={pal.bright} opacity="0.45" />
      <circle cx="110" cy="56" r="9" fill="#e6fcff" />
    </g>
  ),
  'bd-pangu-fist': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} />
      <SacredWheel cx={110} cy={68} r={54} color="#a8f4ff" glow="#ffe8a6" opacity={0.68} />
      <path d="M36 96 L94 46 L146 36 L176 74 L126 112 Z" fill={`url(#blade-${uid})`} stroke="#e8fdff" stroke-width="2.2" />
      <path d="M110 10 L110 126 M26 68 L194 68" stroke="#a8f4ff" stroke-width="1.2" opacity="0.65" />
    </g>
  ),
};
