import type { CardRarity, CardType, ElementTag } from '../../core/types';

export function CardArt({
  cardId,
  type,
  element,
  rarity,
}: {
  cardId?: string;
  type: CardType;
  element: ElementTag;
  rarity?: CardRarity;
}) {
  const colorMap: Record<ElementTag, { main: string; glow: string; deep: string }> = {
    metal: { main: '#f3d999', glow: '#fff4d4', deep: '#2b2312' },
    wood: { main: '#6ee09a', glow: '#c8ffdc', deep: '#0e281b' },
    water: { main: '#72c6f7', glow: '#d9f3ff', deep: '#0d2233' },
    fire: { main: '#ff8759', glow: '#ffe1b5', deep: '#2e140e' },
    earth: { main: '#d8b074', glow: '#ffebc7', deep: '#261d11' },
    thunder: { main: '#c29eff', glow: '#f3e8ff', deep: '#1e1233' },
    sha: { main: '#f06280', glow: '#ffc4d1', deep: '#2d0c16' },
    none: { main: '#a8b8bc', glow: '#e3ecee', deep: '#121d22' },
  };
  const pal = colorMap[element];
  const uid = `${cardId ?? 'g'}-${type}-${element}`;
  const isMythic = rarity === 'mythic';

  return (
    <svg viewBox="0 0 160 88" class="card-art-svg" aria-hidden="true">
      <defs>
        <radialGradient id={`bg-${uid}`} cx="50%" cy="46%" r="64%">
          <stop offset="0%" stop-color={pal.main} stop-opacity={isMythic ? '0.46' : '0.32'} />
          <stop offset="65%" stop-color={pal.deep} stop-opacity="0.92" />
          <stop offset="100%" stop-color="#060e13" stop-opacity="0.98" />
        </radialGradient>
        <linearGradient id={`blade-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color={pal.main} />
          <stop offset="55%" stop-color={pal.glow} />
          <stop offset="100%" stop-color="#ffffff" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="160" height="88" fill={`url(#bg-${uid})`} />

      {/* 国风底纹：远黛云山 + 星罗暗格 */}
      <circle cx="80" cy="44" r="35" fill="none" stroke={pal.main} stroke-width="0.6" stroke-dasharray="2 3" opacity="0.35" />
      <path d="M0 72 Q38 54 80 68 T160 62 L160 88 L0 88 Z" fill="rgba(4, 10, 14, 0.55)" />
      {isMythic && (
        <circle cx="80" cy="44" r="39" fill="none" stroke="#ffe596" stroke-width="1.1" opacity="0.55" />
      )}

      {/* 1. 雷系攻伐：九霄紫电神龙劈落 */}
      {type === 'attack' && element === 'thunder' && (
        <g>
          <circle cx="80" cy="44" r="24" fill="none" stroke={pal.main} stroke-width="1.2" stroke-dasharray="5 3" opacity="0.7" />
          <path d="M106 6 L72 40 L94 42 L54 82" fill="none" stroke={pal.glow} stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.45" />
          <path d="M106 6 L72 40 L94 42 L54 82" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M52 18 L68 36 M114 52 L92 60" stroke={pal.main} stroke-width="1.6" stroke-linecap="round" />
        </g>
      )}

      {/* 2. 魔煞攻伐 / 禁术：血海魔镰与噬魂魔瞳 */}
      {(type === 'forbidden' || (type === 'attack' && element === 'sha')) && (
        <g>
          <path d="M30 70 Q68 10 132 22 Q94 36 68 76 Z" fill={`url(#blade-${uid})`} opacity="0.9" />
          <path d="M40 20 Q88 36 126 72" fill="none" stroke={pal.glow} stroke-width="2.6" stroke-linecap="round" />
          <circle cx="96" cy="34" r="11" fill="#18060c" stroke={pal.main} stroke-width="1.8" />
          <ellipse cx="96" cy="34" rx="2.5" ry="7.5" fill={pal.glow} />
        </g>
      )}

      {/* 3. 火系攻伐：离火朱雀金乌烈焰 */}
      {type === 'attack' && element === 'fire' && (
        <g>
          <path d="M80 10 Q114 34 102 64 Q80 82 58 64 Q46 34 80 10 Z" fill={pal.main} opacity="0.85" />
          <path d="M80 22 Q98 42 90 62 Q80 72 70 62 Q62 42 80 22 Z" fill={pal.glow} />
          <path d="M34 52 Q56 26 80 42 Q104 26 126 52" fill="none" stroke="#fff3cc" stroke-width="2.2" stroke-linecap="round" />
        </g>
      )}

      {/* 4. 水系攻伐：乾蓝寒冰五色神光棱晶 */}
      {type === 'attack' && element === 'water' && (
        <g>
          <polygon points="80,8 102,44 80,80 58,44" fill={`url(#blade-${uid})`} opacity="0.88" />
          <polygon points="44,28 80,40 62,68" fill={pal.main} opacity="0.65" />
          <polygon points="116,28 80,40 98,68" fill={pal.main} opacity="0.65" />
          <line x1="80" y1="8" x2="80" y2="80" stroke="#ffffff" stroke-width="1.6" />
        </g>
      )}

      {/* 5. 木系攻伐：百草荆棘毒藤与奇虫飞掠 */}
      {type === 'attack' && element === 'wood' && (
        <g>
          <path d="M26 70 Q64 20 132 24" fill="none" stroke={pal.main} stroke-width="4" stroke-linecap="round" />
          <path d="M36 52 Q82 66 124 16" fill="none" stroke={pal.glow} stroke-width="2.2" stroke-linecap="round" />
          <ellipse cx="68" cy="38" rx="8" ry="4" transform="rotate(-28 68 38)" fill={pal.glow} />
          <ellipse cx="102" cy="32" rx="8" ry="4" transform="rotate(18 102 32)" fill={pal.glow} />
        </g>
      )}

      {/* 6. 土系攻伐：元磁镇岳古印轰落 */}
      {type === 'attack' && element === 'earth' && (
        <g>
          <polygon points="80,12 118,36 106,72 54,72 42,36" fill="#2c2013" stroke={pal.glow} stroke-width="2.4" />
          <polygon points="80,22 102,38 94,62 66,62 58,38" fill={pal.main} opacity="0.85" />
          <path d="M30 74 L130 74" stroke={pal.glow} stroke-width="2" stroke-dasharray="6 4" />
        </g>
      )}

      {/* 7. 金系/剑道攻伐：青竹蜂云万剑归宗 */}
      {type === 'attack' && (element === 'metal' || element === 'none') && (
        <g>
          {/* 副剑双影 */}
          <path d="M28 58 L98 14 L102 19 L32 63 Z" fill={pal.main} opacity="0.52" />
          <path d="M56 76 L126 32 L130 37 L60 81 Z" fill={pal.main} opacity="0.52" />
          {/* 主剑古锋 */}
          <path d="M34 72 L120 14 L128 22 L42 78 Z" fill={`url(#blade-${uid})`} />
          <path d="M44 62 L56 74 M32 76 L46 66" stroke={pal.glow} stroke-width="3" stroke-linecap="round" />
          <path d="M46 24 Q92 10 134 52" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.8" />
        </g>
      )}

      {/* 8. 守御神通：八卦玄龟金钟护罩 */}
      {type === 'defense' && (
        <g>
          <path
            d="M80 10 L118 24 L112 58 Q96 76 80 82 Q64 76 48 58 L42 24 Z"
            fill="rgba(14, 32, 42, 0.9)"
            stroke={pal.glow}
            stroke-width="2.4"
          />
          <polygon points="80,22 98,34 98,54 80,66 62,54 62,34" fill="none" stroke={pal.main} stroke-width="1.6" />
          <circle cx="80" cy="44" r="9" fill={pal.main} opacity="0.85" />
          <circle cx="80" cy="44" r="4" fill="#ffffff" />
        </g>
      )}

      {/* 9. 运转/丹道神通：离火丹鼎 / 阴阳太极星璇 */}
      {type === 'skill' && (
        <g>
          <circle cx="80" cy="44" r="26" fill="none" stroke={pal.glow} stroke-width="1.8" stroke-dasharray="8 3" />
          <circle cx="80" cy="44" r="20" fill="none" stroke={pal.main} stroke-width="2" />
          <path d="M80 24 A10 10 0 0 1 80 44 A10 10 0 0 0 80 64 A20 20 0 0 1 80 24 Z" fill={pal.main} opacity="0.88" />
          <circle cx="80" cy="34" r="3.2" fill="#09141a" />
          <circle cx="80" cy="54" r="3.2" fill={pal.glow} />
          <circle cx="48" cy="26" r="2" fill={pal.glow} />
          <circle cx="112" cy="62" r="2" fill={pal.glow} />
        </g>
      )}

      {/* 10. 阵盘神通：周天星斗九宫大阵 */}
      {type === 'array' && (
        <g>
          <circle cx="80" cy="44" r="31" fill="none" stroke={pal.glow} stroke-width="1.5" />
          <polygon points="80,13 107,60 53,60" fill="none" stroke={pal.main} stroke-width="1.8" />
          <polygon points="80,75 107,28 53,28" fill="none" stroke={pal.main} stroke-width="1.8" opacity="0.85" />
          <circle cx="80" cy="44" r="9" fill={`url(#blade-${uid})`} />
        </g>
      )}

      {/* 11. 心魔/道伤负面卡：深渊魔眼锁链 */}
      {type === 'curse' && (
        <g>
          <path d="M22 24 L138 64 M22 64 L138 24" stroke="#6e1d30" stroke-width="2" stroke-dasharray="4 3" />
          <ellipse cx="80" cy="44" rx="34" ry="17" fill="#18060c" stroke="#f06280" stroke-width="2.2" />
          <circle cx="80" cy="44" r="9.5" fill="#f06280" />
          <ellipse cx="80" cy="44" rx="2.6" ry="8" fill="#070204" />
        </g>
      )}
    </svg>
  );
}
