import { type CardSceneRenderer, SacredWheel } from './palettes';

// v34.0.0 五大道统构筑纵深 25 张新神通专属卡面矢量插画
export const V34_CARD_SCENES: Record<string, CardSceneRenderer> = {
  // Sword (5)
  'sw-echo-edge': () => (
    <g>
      <circle cx="110" cy="68" r="44" fill="none" stroke="#ffe599" stroke-width="2.2" stroke-dasharray="10 6" />
      <path d="M52 96 L168 38" stroke="#ffffff" stroke-width="4" stroke-linecap="round" />
      <path d="M62 108 L176 50" stroke="#9ff7ec" stroke-width="2.5" stroke-linecap="round" opacity="0.85" />
    </g>
  ),
  'sw-void-sheath': () => (
    <g>
      <rect x="98" y="24" width="24" height="88" rx="6" fill="rgba(22, 54, 72, 0.85)" stroke="#9ff7ec" stroke-width="2.4" />
      <path d="M110 14 L110 116" stroke="#ffe599" stroke-width="3" />
      <circle cx="110" cy="48" r="14" fill="none" stroke="#ffe599" stroke-width="2" />
    </g>
  ),
  'sw-gale-draw': () => (
    <g>
      <path d="M28 84 Q110 22 192 52" fill="none" stroke="#a6f5ff" stroke-width="4.5" stroke-linecap="round" />
      <path d="M40 100 Q116 44 188 76" fill="none" stroke="#ffe599" stroke-width="3" stroke-linecap="round" />
      <polygon points="186,44 198,52 182,58" fill="#ffffff" />
    </g>
  ),
  'sw-mirror-swords': () => (
    <g>
      <path d="M74 114 L98 22" stroke="#ffe599" stroke-width="4" stroke-linecap="round" />
      <path d="M146 114 L122 22" stroke="#9ff7ec" stroke-width="4" stroke-linecap="round" />
      <ellipse cx="110" cy="68" rx="46" ry="20" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.7" />
    </g>
  ),
  'sw-heaven-splitter': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={50} color="#c9a6ff" glow="#ffffff" opacity={0.85} />
      <path d="M110 8 L110 128" stroke="#ffffff" stroke-width="6" />
      <path d="M110 8 L110 128" stroke="#ffe599" stroke-width="12" opacity="0.32" />
    </g>
  ),
  // Demon (5)
  'dm-ash-harvest': () => (
    <g>
      <path d="M52 104 Q110 16 172 96" fill="none" stroke="#ff7a59" stroke-width="5" stroke-linecap="round" />
      <circle cx="110" cy="76" r="18" fill="rgba(255, 86, 68, 0.35)" stroke="#ffd6a5" stroke-width="2" />
    </g>
  ),
  'dm-crimson-pact': () => (
    <g>
      <polygon points="110,18 158,68 110,118 62,68" fill="rgba(165, 22, 42, 0.55)" stroke="#ff8296" stroke-width="2.6" />
      <circle cx="110" cy="68" r="16" fill="#ff4764" stroke="#fff0d8" stroke-width="2" />
    </g>
  ),
  'dm-abyss-mirror': () => (
    <g>
      <ellipse cx="110" cy="68" rx="52" ry="42" fill="rgba(38, 16, 48, 0.8)" stroke="#ff7ca0" stroke-width="3" />
      <ellipse cx="110" cy="68" rx="30" ry="24" fill="none" stroke="#9ad8ff" stroke-width="2" />
    </g>
  ),
  'dm-soul-furnace': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={46} color="#ff6b57" glow="#ffd18c" opacity={0.88} />
      <path d="M84 96 Q110 26 136 96 Z" fill="rgba(255, 110, 64, 0.45)" stroke="#ffe0a6" stroke-width="2" />
    </g>
  ),
  'dm-demon-eclipse': () => (
    <g>
      <circle cx="110" cy="68" r="42" fill="#120618" stroke="#ff5c77" stroke-width="4" />
      <circle cx="110" cy="68" r="48" fill="none" stroke="#ffe285" stroke-width="1.8" stroke-dasharray="6 5" />
      <path d="M36 68 H184" stroke="#ff8fa3" stroke-width="2.2" opacity="0.8" />
    </g>
  ),
  // Alchemy (5)
  'al-plague-bloom': () => (
    <g>
      <circle cx="110" cy="68" r="16" fill="#5ce89b" />
      <circle cx="84" cy="52" r="14" fill="rgba(92, 232, 155, 0.45)" stroke="#a8ffd0" stroke-width="2" />
      <circle cx="136" cy="52" r="14" fill="rgba(92, 232, 155, 0.45)" stroke="#a8ffd0" stroke-width="2" />
      <circle cx="84" cy="84" r="14" fill="rgba(92, 232, 155, 0.45)" stroke="#a8ffd0" stroke-width="2" />
      <circle cx="136" cy="84" r="14" fill="rgba(92, 232, 155, 0.45)" stroke="#a8ffd0" stroke-width="2" />
    </g>
  ),
  'al-jade-vessel': () => (
    <g>
      <rect x="98" y="22" width="24" height="16" rx="4" fill="#8af5c8" />
      <ellipse cx="110" cy="78" rx="34" ry="40" fill="rgba(34, 128, 96, 0.72)" stroke="#b6ffe0" stroke-width="2.6" />
      <circle cx="110" cy="78" r="12" fill="#ffe599" opacity="0.85" />
    </g>
  ),
  'al-cauldron-burst': () => (
    <g>
      <ellipse cx="110" cy="86" rx="42" ry="26" fill="rgba(96, 52, 26, 0.85)" stroke="#ffbe6b" stroke-width="2.6" />
      <path d="M84 64 L110 18 L136 64" fill="rgba(116, 245, 162, 0.45)" stroke="#9affc0" stroke-width="2.4" />
    </g>
  ),
  'al-spirit-mist': () => (
    <g>
      <ellipse cx="90" cy="64" rx="46" ry="24" fill="rgba(104, 224, 178, 0.28)" stroke="#a8ffe0" stroke-width="2" />
      <ellipse cx="130" cy="78" rx="46" ry="24" fill="rgba(128, 220, 255, 0.28)" stroke="#c2f0ff" stroke-width="2" />
    </g>
  ),
  'al-immortal-draught': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color="#7ef5b4" glow="#ffe599" opacity={0.9} />
      <path d="M110 26 C132 54 134 86 110 108 C86 86 88 54 110 26 Z" fill="rgba(126, 245, 180, 0.55)" stroke="#ffffff" stroke-width="2.2" />
    </g>
  ),
  // Array (5)
  'ar-bastion-echo': () => (
    <g>
      <rect x="64" y="34" width="92" height="68" rx="8" fill="rgba(78, 62, 34, 0.72)" stroke="#f5cb78" stroke-width="3" />
      <rect x="82" y="48" width="56" height="40" rx="4" fill="none" stroke="#ffe9b0" stroke-width="2" />
    </g>
  ),
  'ar-mirror-formation': () => (
    <g>
      <polygon points="110,18 158,44 158,92 110,118 62,92 62,44" fill="rgba(48, 72, 92, 0.65)" stroke="#ffe285" stroke-width="2.6" />
      <circle cx="110" cy="68" r="18" fill="rgba(176, 232, 255, 0.4)" stroke="#ffffff" stroke-width="2" />
    </g>
  ),
  'ar-thunder-trap': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={46} color="#c59bff" glow="#ffffff" opacity={0.88} />
      <path d="M116 20 L94 68 L118 68 L102 116" fill="none" stroke="#ffffff" stroke-width="4" stroke-linejoin="round" />
    </g>
  ),
  'ar-star-lock': () => (
    <g>
      <circle cx="110" cy="68" r="42" fill="none" stroke="#ffd878" stroke-width="2.6" />
      <path d="M110 22 L124 68 L110 114 L96 68 Z" fill="rgba(255, 216, 120, 0.45)" stroke="#ffffff" stroke-width="2" />
      <path d="M64 68 L110 54 L156 68 L110 82 Z" fill="rgba(255, 216, 120, 0.45)" stroke="#ffffff" stroke-width="2" />
    </g>
  ),
  'ar-immortal-dome': () => (
    <g>
      <path d="M44 102 A66 66 0 0 1 176 102 Z" fill="rgba(235, 186, 86, 0.32)" stroke="#ffe599" stroke-width="3.2" />
      <SacredWheel cx={110} cy={76} r={26} color="#ffe599" glow="#ffffff" opacity={0.9} />
    </g>
  ),
  // Body (5)
  'bd-iron-retribution': () => (
    <g>
      <circle cx="110" cy="68" r="40" fill="rgba(128, 78, 30, 0.65)" stroke="#ffd27d" stroke-width="3.4" />
      <path d="M84 68 H136 M110 42 V94" stroke="#fff1c4" stroke-width="4" stroke-linecap="round" />
    </g>
  ),
  'bd-blood-boil': () => (
    <g>
      <circle cx="110" cy="68" r="36" fill="rgba(186, 38, 38, 0.55)" stroke="#ff9a62" stroke-width="3" />
      <path d="M88 86 Q110 24 132 86" fill="none" stroke="#ffe285" stroke-width="3.4" stroke-linecap="round" />
    </g>
  ),
  'bd-titan-roar': () => (
    <g>
      <circle cx="110" cy="68" r="18" fill="#ffe285" />
      <circle cx="110" cy="68" r="32" fill="none" stroke="#ffae6b" stroke-width="2.8" />
      <circle cx="110" cy="68" r="48" fill="none" stroke="#ff7a59" stroke-width="2" stroke-dasharray="8 6" />
    </g>
  ),
  'bd-ridge-breaker': () => (
    <g>
      <polygon points="48,110 100,32 152,110" fill="rgba(110, 74, 42, 0.8)" stroke="#f5cb78" stroke-width="2.6" />
      <path d="M104 28 L92 66 L112 76 L98 112" fill="none" stroke="#ffffff" stroke-width="3.2" />
    </g>
  ),
  'bd-undying-marrow': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color="#ffae6b" glow="#fff4cc" opacity={0.92} />
      <rect x="98" y="34" width="24" height="68" rx="12" fill="rgba(255, 224, 130, 0.72)" stroke="#ffffff" stroke-width="2.4" />
    </g>
  ),
};
