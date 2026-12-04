import { type CardSceneRenderer, SacredWheel } from './palettes';

export const V31_CARD_SCENES: Record<string, CardSceneRenderer> = {
  'nu-apotheosis': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={52} color="#ffe599" glow="#ffffff" opacity={0.92} />
      <path d="M110 14 L126 52 L166 68 L126 84 L110 122 L94 84 L54 68 L94 52 Z" fill="rgba(255, 224, 130, 0.45)" stroke="#fff6d4" stroke-width="2.4" />
    </g>
  ),
  'nu-master-strategy': () => (
    <g>
      <rect x="64" y="26" width="92" height="84" rx="6" fill="rgba(24, 52, 68, 0.72)" stroke="#9ff7ec" stroke-width="2.2" />
      <path d="M64 54 H156 M64 82 H156 M94 26 V110 M126 26 V110" stroke="rgba(159, 247, 236, 0.35)" stroke-width="1.4" />
      <circle cx="94" cy="54" r="7" fill="#ffe599" />
      <circle cx="126" cy="82" r="7" fill="#9ff7ec" />
    </g>
  ),
  'nu-panic-ward': ({ pal }) => (
    <g>
      <ellipse cx="110" cy="68" rx="54" ry="44" fill={pal.skyDeep} stroke="#ffe285" stroke-width="3.2" />
      <ellipse cx="110" cy="68" rx="34" ry="26" fill="none" stroke="#ffd678" stroke-width="2" stroke-dasharray="6 4" />
      <circle cx="110" cy="68" r="10" fill="#fff4c4" />
    </g>
  ),
  'nu-swift-strike': () => (
    <g>
      <path d="M30 84 Q110 24 190 52" fill="none" stroke="#c9a6ff" stroke-width="6" stroke-linecap="round" />
      <path d="M40 94 Q114 38 188 60" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" />
    </g>
  ),
  'nu-mind-clear': () => (
    <g>
      <circle cx="110" cy="68" r="40" fill="rgba(72, 168, 210, 0.28)" stroke="#a8f0ff" stroke-width="2.4" />
      <circle cx="110" cy="68" r="18" fill="none" stroke="#ffffff" stroke-width="2" />
      <circle cx="110" cy="68" r="5" fill="#ffe599" />
    </g>
  ),
  'nu-mirror-clone': () => (
    <g>
      <circle cx="84" cy="68" r="30" fill="rgba(110, 212, 242, 0.3)" stroke="#b4f4ff" stroke-width="2.2" />
      <circle cx="136" cy="68" r="30" fill="rgba(255, 222, 132, 0.28)" stroke="#ffe599" stroke-width="2.2" />
    </g>
  ),
  'nu-blood-gold': () => (
    <g>
      <polygon points="110,18 158,68 110,118 62,68" fill="rgba(232, 178, 62, 0.48)" stroke="#fff2b8" stroke-width="2.8" />
      <circle cx="110" cy="68" r="14" fill="#ffe599" />
    </g>
  ),
  'nu-jade-lotus': () => (
    <g>
      <path d="M110 20 C134 52, 134 92, 110 112 C86 92, 86 52, 110 20 Z" fill="rgba(126, 232, 165, 0.55)" stroke="#d8ffe6" stroke-width="2.2" />
      <path d="M72 52 C92 70, 96 96, 110 112 C78 104, 62 82, 72 52 Z" fill="rgba(94, 210, 142, 0.42)" stroke="#b8f5cc" stroke-width="1.8" />
      <path d="M148 52 C128 70, 124 96, 110 112 C142 104, 158 82, 148 52 Z" fill="rgba(94, 210, 142, 0.42)" stroke="#b8f5cc" stroke-width="1.8" />
    </g>
  ),
  'nu-astral-shift': () => (
    <g>
      <ellipse cx="110" cy="68" rx="48" ry="22" fill="none" stroke="#9ff7ec" stroke-width="2.6" transform="rotate(-18 110 68)" />
      <ellipse cx="110" cy="68" rx="48" ry="22" fill="none" stroke="#c9a6ff" stroke-width="2.2" transform="rotate(18 110 68)" />
      <circle cx="110" cy="68" r="10" fill="#ffffff" opacity="0.85" />
    </g>
  ),
  'nu-five-elements-orb': () => (
    <g>
      <circle cx="110" cy="68" r="38" fill="none" stroke="#ffe599" stroke-width="2" stroke-dasharray="5 4" />
      <circle cx="110" cy="30" r="9" fill="#ffe285" />
      <circle cx="146" cy="56" r="9" fill="#7ee8a5" />
      <circle cx="132" cy="98" r="9" fill="#8fd2ff" />
      <circle cx="88" cy="98" r="9" fill="#ff7b54" />
      <circle cx="74" cy="56" r="9" fill="#caa36b" />
      <circle cx="110" cy="68" r="12" fill="#ffffff" opacity="0.85" />
    </g>
  ),
  'nu-star-shackle': () => (
    <g>
      <path d="M44 42 Q110 92 176 42" fill="none" stroke="#ffd875" stroke-width="4" stroke-dasharray="10 6" stroke-linecap="round" />
      <path d="M44 94 Q110 44 176 94" fill="none" stroke="#ff9b54" stroke-width="4" stroke-dasharray="10 6" stroke-linecap="round" />
      <circle cx="110" cy="68" r="14" fill="rgba(255, 214, 108, 0.3)" stroke="#fff4c4" stroke-width="2.2" />
    </g>
  ),
  'nu-ancient-tome': () => (
    <g>
      <rect x="64" y="24" width="92" height="88" rx="8" fill="rgba(54, 42, 24, 0.85)" stroke="#ffe285" stroke-width="2.6" />
      <line x1="110" y1="24" x2="110" y2="112" stroke="#ffe285" stroke-width="2" />
      <path d="M76 46 H98 M76 64 H98 M76 82 H98 M122 46 H144 M122 64 H144 M122 82 H144" stroke="#d8f3dc" stroke-width="2.2" stroke-linecap="round" />
    </g>
  ),
  'nu-spirit-surge': () => (
    <g>
      <path d="M110 118 V22" stroke="#c9a6ff" stroke-width="10" stroke-linecap="round" opacity="0.5" />
      <path d="M110 118 V22" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" />
      <path d="M78 62 L110 24 L142 62" fill="none" stroke="#ffe599" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  ),
  'nu-soul-mirror': () => (
    <g>
      <circle cx="110" cy="68" r="42" fill="rgba(255, 240, 196, 0.22)" stroke="#ffe599" stroke-width="3.2" />
      <circle cx="110" cy="68" r="24" fill="rgba(255, 255, 255, 0.35)" stroke="#ffffff" stroke-width="2" />
      <path d="M110 18 V32 M110 104 V118 M60 68 H74 M146 68 H160" stroke="#ffe599" stroke-width="2.6" stroke-linecap="round" />
    </g>
  ),
  'nu-iron-will': () => (
    <g>
      <polygon points="110,18 162,48 162,92 110,120 58,92 58,48" fill="rgba(140, 108, 64, 0.42)" stroke="#ffe285" stroke-width="3" />
      <circle cx="110" cy="68" r="16" fill="none" stroke="#fff4c4" stroke-width="2.6" />
    </g>
  ),
  'nu-karma-burn': () => (
    <g>
      <path d="M110 16 C146 52, 156 92, 110 120 C64 92, 74 52, 110 16 Z" fill="rgba(235, 78, 46, 0.62)" stroke="#ffe08a" stroke-width="2.6" />
      <path d="M110 46 C128 68, 132 90, 110 108 C88 90, 92 68, 110 46 Z" fill="#fff2b8" opacity="0.85" />
    </g>
  ),
  'nu-heaven-decree': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color="#c9a6ff" glow="#ffe599" opacity={0.9} />
      <rect x="84" y="34" width="52" height="68" rx="4" fill="rgba(32, 22, 54, 0.85)" stroke="#ffe285" stroke-width="2.4" />
      <path d="M96 52 H124 M96 68 H124 M96 84 H124" stroke="#ffe599" stroke-width="2.4" stroke-linecap="round" />
    </g>
  ),
  'nu-phantom-blade': () => (
    <g>
      <path d="M44 96 L154 26" stroke="#c8f6ff" stroke-width="4" stroke-linecap="round" />
      <path d="M66 108 L176 38" stroke="#ffe599" stroke-width="4" stroke-linecap="round" />
    </g>
  ),
  'nu-poison-gourd': () => (
    <g>
      <circle cx="110" cy="84" r="28" fill="rgba(184, 72, 62, 0.65)" stroke="#ffe285" stroke-width="2.6" />
      <circle cx="110" cy="46" r="16" fill="rgba(184, 72, 62, 0.65)" stroke="#ffe285" stroke-width="2.4" />
      <circle cx="110" cy="24" r="6" fill="#7ee8a5" />
    </g>
  ),
  'nu-chaos-dice': () => (
    <g>
      <polygon points="110,18 160,44 160,94 110,120 60,94 60,44" fill="rgba(220, 128, 48, 0.45)" stroke="#fff0b8" stroke-width="2.8" />
      <path d="M110 18 V68 M110 68 L160 44 M110 68 L60 44 M110 68 V120" stroke="#ffe599" stroke-width="2" />
      <circle cx="110" cy="44" r="4" fill="#ffffff" />
      <circle cx="86" cy="82" r="4" fill="#ffffff" />
      <circle cx="134" cy="82" r="4" fill="#ffffff" />
    </g>
  ),
};
