import { type CardSceneRenderer, InkMountains, SacredWheel } from './palettes';

export const V20_CARD_SCENES: Record<string, CardSceneRenderer> = {
  'sw-sword-sovereign': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      <SacredWheel cx={110} cy={62} r={44} color={pal.bright} glow={pal.glow} opacity={0.78} />
      {[-44, -22, 0, 22, 44].map((dx, i) => (
        <path
          key={i}
          d={`M${110 + dx} 18 L${114 + dx} 64 L${110 + dx} 112 L${106 + dx} 64 Z`}
          fill={i === 2 ? pal.bright : pal.glow}
          opacity={i === 2 ? 0.98 : 0.72}
        />
      ))}
      <circle cx="110" cy="62" r="14" fill="none" stroke="#fff6d4" stroke-width="2" />
    </g>
  ),
  'sw-mind-eye': ({ pal }) => (
    <g>
      <path d="M36 68 Q110 22 184 68 Q110 114 36 68 Z" fill={pal.skyMid} stroke={pal.bright} stroke-width="2.2" />
      <circle cx="110" cy="68" r="20" fill={pal.main} stroke="#ffffff" stroke-width="1.6" />
      <path d="M110 42 L114 68 L110 94 L106 68 Z" fill="#ffffff" />
    </g>
  ),
  'dm-demon-form': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="46" fill={pal.main} opacity="0.28" />
      <path d="M68 118 Q84 60 110 24 Q136 60 152 118 Z" fill={pal.skyDeep} stroke={pal.bright} stroke-width="2.4" />
      <path d="M84 44 Q64 26 52 14 M136 44 Q156 26 168 14" stroke="#ff7c66" stroke-width="4" fill="none" stroke-linecap="round" />
      <circle cx="98" cy="60" r="4" fill="#ffe084" />
      <circle cx="122" cy="60" r="4" fill="#ffe084" />
    </g>
  ),
  'dm-dark-pact': ({ pal }) => (
    <g>
      <rect x="64" y="26" width="92" height="84" rx="8" fill={pal.skyDeep} stroke={pal.glow} stroke-width="2" stroke-dasharray="6 4" />
      <path d="M80 92 L140 44 M80 44 L140 92" stroke="#ff6b81" stroke-width="3" />
      <circle cx="110" cy="68" r="18" fill="none" stroke="#ffd875" stroke-width="2.2" />
    </g>
  ),
  'al-taiqing-cauldron': ({ pal }) => (
    <g>
      <ellipse cx="110" cy="48" rx="44" ry="12" fill={pal.glow} opacity="0.32" />
      <path d="M68 54 H152 L142 104 Q110 118 78 104 Z" fill={pal.skyDeep} stroke="#ffd875" stroke-width="2.5" />
      <path d="M82 106 L74 124 M138 106 L146 124 M110 110 L110 126" stroke="#ffd875" stroke-width="3.2" stroke-linecap="round" />
      <circle cx="110" cy="76" r="14" fill={pal.main} stroke="#e8fff5" stroke-width="1.5" />
    </g>
  ),
  'al-herbal-ward': ({ pal }) => (
    <g>
      <path d="M110 20 L162 44 V80 Q162 110 110 124 Q58 110 58 80 V44 Z" fill={pal.skyMid} stroke={pal.bright} stroke-width="2.2" />
      <path d="M110 104 V46 M110 78 Q88 68 84 54 M110 70 Q132 60 136 46" stroke="#9cf5be" stroke-width="3" fill="none" stroke-linecap="round" />
    </g>
  ),
  'ar-heaven-earth-array': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={52} color={pal.bright} glow={pal.glow} opacity={0.9} />
      <polygon points="110,20 154,96 66,96" fill="none" stroke="#ffe599" stroke-width="2" />
      <polygon points="110,116 154,40 66,40" fill="none" stroke="#9cf2ff" stroke-width="2" />
      <circle cx="110" cy="68" r="10" fill="#fff6d4" />
    </g>
  ),
  'ar-star-divination': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="46" fill="none" stroke={pal.glow} stroke-width="1.8" stroke-dasharray="4 4" />
      <circle cx="110" cy="68" r="28" fill="none" stroke={pal.bright} stroke-width="2" />
      <path d="M110 22 L116 62 L156 68 L116 74 L110 114 L104 74 L64 68 L104 62 Z" fill={pal.bright} opacity="0.88" />
    </g>
  ),
  'ar-mirror-copy': ({ pal }) => (
    <g>
      <rect x="52" y="28" width="54" height="78" rx="6" fill={pal.skyMid} stroke={pal.glow} stroke-width="2" />
      <rect x="114" y="34" width="54" height="78" rx="6" fill={pal.main} opacity="0.72" stroke="#ffffff" stroke-width="2" stroke-dasharray="5 3" />
      <path d="M96 68 H124" stroke="#ffe599" stroke-width="2.6" marker-end="none" />
    </g>
  ),
  'bd-brahma-avatar': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={62} r={48} color="#ffd875" glow="#fff3b0" opacity={0.85} />
      <circle cx="110" cy="46" r="14" fill="#f3c168" stroke="#fff6d4" stroke-width="2" />
      <path d="M74 114 Q110 66 146 114 Z" fill="#b87a2e" stroke="#ffe599" stroke-width="2.2" />
      <path d="M54 68 L84 74 M166 68 L136 74 M58 92 L86 88 M162 92 L134 88" stroke="#ffe599" stroke-width="4" stroke-linecap="round" />
    </g>
  ),
  'bd-iron-bastion': ({ pal }) => (
    <g>
      <polygon points="110,18 166,46 154,112 66,112 54,46" fill={pal.skyDeep} stroke="#f0c975" stroke-width="3" />
      <polygon points="110,34 148,54 140,98 80,98 72,54" fill="none" stroke={pal.bright} stroke-width="2" />
      <circle cx="110" cy="70" r="12" fill="#ffe599" />
    </g>
  ),
  'bd-marrow-forge': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="40" fill="none" stroke="#ff9f6e" stroke-width="3" />
      <path d="M110 26 C134 54, 134 86, 110 112 C86 86, 86 54, 110 26 Z" fill="#e85d4a" stroke="#ffe599" stroke-width="2" />
      <path d="M110 46 V92 M92 68 H128" stroke="#fff6d4" stroke-width="2.6" stroke-linecap="round" />
    </g>
  ),
  // v25.0.0 五大道统核心润滑与协同补强卡专属卡画
  'sw-mirror-edge': ({ pal }) => (
    <g>
      <ellipse cx="110" cy="66" rx="64" ry="34" fill={pal.skyDeep} stroke="#9feaff" stroke-width="2.2" opacity="0.88" />
      <path d="M46 104 L172 26" stroke="#fff4c4" stroke-width="5" stroke-linecap="round" />
      <path d="M58 28 L164 102" stroke="#7fe4ff" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round" />
      <circle cx="110" cy="66" r="10" fill="#ffffff" opacity="0.85" />
    </g>
  ),
  'dm-soul-pact': ({ pal }) => (
    <g>
      <path d="M110 18 L168 44 V78 C168 102 140 116 110 122 C80 116 52 102 52 78 V44 Z" fill={pal.skyDeep} stroke="#ff7a92" stroke-width="3" />
      <circle cx="110" cy="68" r="22" fill="none" stroke="#ffd87a" stroke-width="2.4" stroke-dasharray="6 4" />
      <path d="M110 50 V86 M92 68 H128" stroke="#ffe6a8" stroke-width="3" stroke-linecap="round" />
    </g>
  ),
  'al-jade-barrier': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="46" fill={pal.skyDeep} stroke="#88f2b0" stroke-width="3" opacity="0.9" />
      <path d="M74 82 Q110 24 146 82 Q110 104 74 82 Z" fill="#42b874" stroke="#d8ffe6" stroke-width="2.2" opacity="0.75" />
      <circle cx="110" cy="66" r="10" fill="#e8fff0" opacity="0.8" />
    </g>
  ),
  'ar-star-barrage': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={66} r={44} color={pal.bright} glow="#ffe599" opacity={0.85} />
      <path d="M44 40 L174 66 M40 66 L180 66 M44 92 L174 66" stroke="#ffe599" stroke-width="3.2" stroke-linecap="round" />
      <circle cx="176" cy="66" r="8" fill="#fff6d4" />
    </g>
  ),
  'bd-titan-counter': ({ pal }) => (
    <g>
      <polygon points="110,16 172,46 156,114 64,114 48,46" fill={pal.skyDeep} stroke="#ffd678" stroke-width="3.2" />
      <circle cx="110" cy="68" r="22" fill="none" stroke="#fff0b8" stroke-width="3" />
      <circle cx="110" cy="68" r="8" fill="#ff945e" />
    </g>
  ),
};
