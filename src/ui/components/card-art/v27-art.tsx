import { type CardSceneRenderer, SacredWheel } from './palettes';

export const V27_CARD_SCENES: Record<string, CardSceneRenderer> = {
  // 剑道 (+5)
  'sw-thousand-swords': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color={pal.bright} glow="#fff5cc" opacity={0.6} />
      <path d="M40 24 L110 72 M72 16 L110 72 M110 12 L110 72 M148 16 L110 72 M180 24 L110 72" stroke="#ffe599" stroke-width="2.6" stroke-linecap="round" />
      <circle cx="110" cy="72" r="10" fill="#ffffff" opacity="0.85" />
    </g>
  ),
  'sw-zero-flash': () => (
    <g>
      <path d="M36 96 L96 42 L116 62 L184 22" fill="none" stroke="#b98cff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M36 96 L96 42 L116 62 L184 22" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  ),
  'sw-sheath-guard': ({ pal }) => (
    <g>
      <path d="M110 18 L166 44 V80 C166 104 138 118 110 124 C82 118 54 104 54 80 V44 Z" fill={pal.skyDeep} stroke="#ffe599" stroke-width="2.6" />
      <path d="M110 28 V108" stroke="#fff6d4" stroke-width="4" stroke-linecap="round" />
      <path d="M90 52 H130" stroke="#ffe599" stroke-width="3" stroke-linecap="round" />
    </g>
  ),
  'sw-thunder-array': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={46} color="#c9a6ff" glow="#f3e8ff" opacity={0.8} />
      <path d="M116 18 L92 66 H118 L98 118" fill="none" stroke="#fff4c4" stroke-width="4.5" stroke-linejoin="round" />
      <circle cx="110" cy="68" r="18" fill="none" stroke={pal.bright} stroke-width="2" />
    </g>
  ),
  'sw-blade-echo': () => (
    <g>
      <path d="M56 106 L146 24" stroke="#8ff5e2" stroke-width="4" stroke-linecap="round" opacity="0.65" />
      <path d="M74 114 L164 32" stroke="#ffe599" stroke-width="5" stroke-linecap="round" />
      <circle cx="110" cy="68" r="24" fill="none" stroke="#fff2c4" stroke-width="1.8" stroke-dasharray="5 4" />
    </g>
  ),

  // 魔道 (+5)
  'dm-crimson-nova': () => (
    <g>
      <circle cx="110" cy="68" r="46" fill="rgba(218, 44, 62, 0.35)" stroke="#ff7a8a" stroke-width="2.8" />
      <circle cx="110" cy="68" r="26" fill="rgba(255, 134, 66, 0.55)" stroke="#ffe08a" stroke-width="2.2" />
      <circle cx="110" cy="68" r="10" fill="#fff5cc" />
    </g>
  ),
  'dm-abyss-guard': ({ pal }) => (
    <g>
      <polygon points="110,16 168,44 156,112 64,112 52,44" fill={pal.skyDeep} stroke="#ff667a" stroke-width="3" />
      <path d="M84 56 L110 86 L136 56" fill="none" stroke="#ffd87a" stroke-width="3.2" stroke-linecap="round" />
    </g>
  ),
  'dm-curse-feast': () => (
    <g>
      <circle cx="110" cy="68" r="38" fill="rgba(96, 18, 42, 0.72)" stroke="#ff829c" stroke-width="2.4" />
      <path d="M76 68 Q110 34 144 68 Q110 102 76 68 Z" fill="rgba(255, 194, 120, 0.25)" stroke="#ffe599" stroke-width="2" />
      <circle cx="110" cy="68" r="10" fill="#ff4d6d" />
    </g>
  ),
  'dm-hell-banner': () => (
    <g>
      <line x1="88" y1="16" x2="88" y2="122" stroke="#ffd87a" stroke-width="4" stroke-linecap="round" />
      <path d="M90 22 L162 40 L144 88 L90 76 Z" fill="rgba(168, 24, 52, 0.72)" stroke="#ff8a9e" stroke-width="2.2" />
      <circle cx="122" cy="54" r="10" fill="#ffe599" opacity="0.85" />
    </g>
  ),
  'dm-blood-echo': () => (
    <g>
      <ellipse cx="90" cy="68" rx="28" ry="42" fill="rgba(196, 36, 62, 0.4)" stroke="#ff7a8a" stroke-width="2" />
      <ellipse cx="130" cy="68" rx="28" ry="42" fill="rgba(255, 146, 76, 0.35)" stroke="#ffe08a" stroke-width="2.2" />
    </g>
  ),

  // 丹道 (+5)
  'al-plague-mist': () => (
    <g>
      <circle cx="82" cy="72" r="32" fill="rgba(66, 184, 116, 0.36)" stroke="#7ee8a5" stroke-width="2" />
      <circle cx="136" cy="64" r="36" fill="rgba(94, 210, 134, 0.32)" stroke="#b8f5cc" stroke-width="2" />
      <circle cx="110" cy="84" r="24" fill="rgba(180, 255, 198, 0.25)" />
    </g>
  ),
  'al-spirit-dew': () => (
    <g>
      <path d="M110 18 C142 56, 152 86, 110 116 C68 86, 78 56, 110 18 Z" fill="rgba(94, 212, 242, 0.42)" stroke="#c8f8ff" stroke-width="2.8" />
      <circle cx="102" cy="74" r="8" fill="#ffffff" opacity="0.65" />
    </g>
  ),
  'al-venom-catalyst': () => (
    <g>
      <path d="M110 16 C144 50, 154 88, 110 118 C66 88, 76 50, 110 16 Z" fill="rgba(240, 108, 42, 0.52)" stroke="#ffe08a" stroke-width="2.6" />
      <path d="M110 42 C128 66, 132 88, 110 106 C88 88, 92 66, 110 42 Z" fill="#7ee8a5" opacity="0.82" />
    </g>
  ),
  'al-herb-array': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={44} color="#7ee8a5" glow="#d8ffe6" opacity={0.85} />
      <circle cx="110" cy="68" r="18" fill="rgba(66, 184, 116, 0.55)" stroke="#d8ffe6" stroke-width="2" />
    </g>
  ),
  'al-pill-craft': () => (
    <g>
      <circle cx="110" cy="68" r="26" fill="rgba(255, 214, 108, 0.45)" stroke="#fff4c4" stroke-width="2.8" />
      <circle cx="110" cy="68" r="38" fill="none" stroke="#88f2b0" stroke-width="1.8" stroke-dasharray="6 5" />
      <circle cx="102" cy="60" r="6" fill="#ffffff" opacity="0.7" />
    </g>
  ),

  // 阵道 (+5)
  'ar-aegis-fortress': ({ pal }) => (
    <g>
      <rect x="64" y="24" width="92" height="88" rx="14" fill={pal.skyDeep} stroke="#ffe285" stroke-width="3" />
      <rect x="80" y="38" width="60" height="60" rx="8" fill="none" stroke="#9ff7ec" stroke-width="2.2" />
      <circle cx="110" cy="68" r="12" fill="#ffe599" />
    </g>
  ),
  'ar-star-pulse': () => (
    <g>
      <circle cx="110" cy="68" r="46" fill="none" stroke="#8fd2ff" stroke-width="2" stroke-dasharray="6 4" />
      <circle cx="110" cy="68" r="26" fill="rgba(143, 210, 255, 0.32)" stroke="#e3f6ff" stroke-width="2.4" />
      <circle cx="110" cy="68" r="9" fill="#ffffff" />
    </g>
  ),
  'ar-overdrive-array': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color="#ffe285" glow="#ffffff" opacity={0.9} />
      <polygon points="110,28 144,88 76,88" fill="none" stroke="#9ff7ec" stroke-width="2.4" />
      <polygon points="110,108 144,48 76,48" fill="none" stroke="#ffe599" stroke-width="2.4" />
    </g>
  ),
  'ar-gravity-well': () => (
    <g>
      <ellipse cx="110" cy="76" rx="56" ry="22" fill="none" stroke="#caa36b" stroke-width="2.4" />
      <ellipse cx="110" cy="64" rx="38" ry="15" fill="none" stroke="#ffe599" stroke-width="2.2" />
      <circle cx="110" cy="54" r="14" fill="#2c241c" stroke="#ffe285" stroke-width="2.4" />
    </g>
  ),
  'ar-rune-recycle': () => (
    <g>
      <path d="M74 68 A36 36 0 1 1 146 68" fill="none" stroke="#8fd2ff" stroke-width="4" stroke-linecap="round" />
      <path d="M146 68 A36 36 0 1 1 74 68" fill="none" stroke="#ffe599" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 6" />
      <circle cx="110" cy="68" r="10" fill="#e3f6ff" />
    </g>
  ),

  // 体修 (+5)
  'bd-quake-stomp': () => (
    <g>
      <path d="M40 104 L74 74 L96 96 L124 64 L152 96 L180 104" fill="none" stroke="#ffd678" stroke-width="4" stroke-linejoin="round" />
      <circle cx="110" cy="52" r="24" fill="rgba(218, 150, 62, 0.45)" stroke="#fff0b8" stroke-width="2.6" />
    </g>
  ),
  'bd-diamond-vow': () => (
    <g>
      <polygon points="110,14 166,68 110,122 54,68" fill="rgba(240, 198, 108, 0.32)" stroke="#fff2b8" stroke-width="3.2" />
      <polygon points="110,34 146,68 110,102 74,68" fill="rgba(255, 224, 138, 0.35)" stroke="#ffd678" stroke-width="2" />
    </g>
  ),
  'bd-blood-iron': () => (
    <g>
      <rect x="74" y="28" width="72" height="80" rx="10" fill="rgba(162, 36, 52, 0.45)" stroke="#ffb478" stroke-width="3" />
      <path d="M90 54 H130 M90 74 H130 M110 40 V96" stroke="#ffe599" stroke-width="3" stroke-linecap="round" />
    </g>
  ),
  'bd-fists-fury': () => (
    <g>
      <circle cx="74" cy="68" r="20" fill="rgba(232, 162, 74, 0.4)" stroke="#ffe285" stroke-width="2.4" />
      <circle cx="110" cy="56" r="24" fill="rgba(255, 186, 88, 0.55)" stroke="#fff4c4" stroke-width="2.8" />
      <circle cx="146" cy="72" r="20" fill="rgba(232, 162, 74, 0.4)" stroke="#ffe285" stroke-width="2.4" />
    </g>
  ),
  'bd-immortal-pulse': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color="#ffb86c" glow="#fff4c4" opacity={0.85} />
      <polygon points="110,22 152,50 138,108 82,108 68,50" fill="rgba(184, 114, 42, 0.45)" stroke="#ffe599" stroke-width="2.8" />
    </g>
  ),
};
