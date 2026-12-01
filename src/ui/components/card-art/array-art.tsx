import {
  type CardSceneRenderer,
  InkMountains,
  SacredWheel,
  Sparkles,
} from './palettes';

export const ARRAY_CARD_SCENES: Record<string, CardSceneRenderer> = {
  // 49. 翻山印：顶托微缩奇峰的昆仑番天古印轰然砸落，大地崩裂金芒迸射
  'ar-stone-strike': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 地面崩裂震波 */}
      <ellipse cx="110" cy="112" rx="74" ry="14" fill="none" stroke={pal.glow} stroke-width="2" />
      <path d="M36 114 L78 106 L110 116 L144 106 L186 114" fill="none" stroke="#ffffff" stroke-width="1.8" />
      {/* 覆压而下的玄黄翻山大印（印纽即是一座仙山） */}
      <g transform="translate(110,62) rotate(-6)">
        <polygon points="-24,-10 -8,-38 6,-22 18,-42 30,-10" fill="#594226" stroke={pal.glow} stroke-width="1.8" />
        <rect x="-34" y="-10" width="68" height="38" rx="4" fill="#2e2112" stroke="#ffd875" stroke-width="2.4" />
        <rect x="-24" y="-2" width="48" height="22" fill="none" stroke={pal.main} stroke-width="1.4" />
        <path d="M-12,9 H12 M0,0 V18" stroke={pal.glow} stroke-width="2" />
      </g>
      <Sparkles color={pal.glow} points={[[110, 106, 3.4], [58, 98, 2.2], [162, 98, 2.2]]} />
    </g>
  ),

  // 50. 厚土壁垒：拔地而起的五座玄黄篆文巨石城垛，坚不可摧
  'ar-earth-wall': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      {/* 五座层叠拔地石碑壁垒 */}
      {[
        [36, 54, 28, 72],
        [64, 40, 30, 86],
        [148, 40, 30, 86],
        [176, 54, 28, 72],
        [95, 24, 34, 102],
      ].map(([x, y, w, h], idx) => (
        <g key={idx}>
          <rect x={x} y={y} width={w} height={h} rx="3" fill="#261c11" stroke={idx === 4 ? '#ffd875' : pal.main} stroke-width={idx === 4 ? '2.2' : '1.6'} />
          <line x1={x + w / 2} y1={y + 12} x2={x + w / 2} y2={y + h - 14} stroke={pal.glow} stroke-width="1.4" stroke-dasharray="6 4" opacity="0.75" />
        </g>
      ))}
      <path d="M18 124 H202" stroke={pal.glow} stroke-width="2.4" />
      <Sparkles color={pal.glow} points={[[112, 22, 2.8], [64, 42, 2], [160, 42, 2]]} />
    </g>
  ),

  // 51. 小五行阵盘：精密青铜罗盘镶嵌金木水火土五色灵石，磁针发光旋转
  'ar-turret-setup': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={52} color={pal.main} glow={pal.glow} opacity={0.85} />
      <circle cx="110" cy="68" r="38" fill="#1b150e" stroke="#ffd875" stroke-width="2" />
      <polygon points="110,32 144,57 131,97 89,97 76,57" fill="none" stroke={pal.glow} stroke-width="1.3" opacity="0.75" />
      {/* 金木水火土五色阵眼宝珠 */}
      {[
        [110, 32, '#ffd875'],
        [144, 57, '#5ee397'],
        [131, 97, '#66c7ff'],
        [89, 97, '#ff7d47'],
        [76, 57, '#dfa960'],
      ].map(([gx, gy, col], idx) => (
        <circle key={idx} cx={gx as number} cy={gy as number} r="5.5" fill={col as string} stroke="#ffffff" stroke-width="1.3" />
      ))}
      {/* 中央天池司南指针 */}
      <polygon points="110,48 115,68 110,88 105,68" fill="#fff4c4" />
      <circle cx="110" cy="68" r="4" fill="#dfa960" />
    </g>
  ),

  // 52. 玄水明镜：八角蟠龙寒玉古镜悬浮水面，折射冰晶六芒波纹
  'ar-water-mirror': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      {/* 八角玄水宝镜外框 */}
      <polygon
        points="92,18 128,18 154,44 154,80 128,106 92,106 66,80 66,44"
        fill="#0d2b42"
        stroke={pal.glow}
        stroke-width="2.4"
      />
      <circle cx="110" cy="62" r="32" fill="#18557a" stroke="#ffffff" stroke-width="1.6" />
      {/* 镜面高光与冰晶折光 */}
      <polygon points="94,38 108,38 88,82 78,82" fill="#ffffff" opacity="0.45" />
      <path d="M110 40 V84 M88 62 H132 M95 47 L125 77 M125 47 L95 77" stroke="#d4f6ff" stroke-width="1.4" />
      <Sparkles color="#ffffff" points={[[110, 62, 3.4], [52, 54, 2.2], [168, 54, 2.2]]} />
    </g>
  ),

  // 53. 镇岳盾反：玄武龟甲巨盾猛然前顶，向前轰出琥珀色锥形音爆波
  'ar-shield-slam': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 向右轰出的巨盾冲击波锥 */}
      <polygon points="96,30 212,10 212,126 96,106" fill={pal.main} opacity="0.32" />
      <path d="M126 36 A52 52 0 0 1 126 100" fill="none" stroke={pal.glow} stroke-width="3" />
      <path d="M156 26 A68 68 0 0 1 156 110" fill="none" stroke="#ffffff" stroke-width="2.4" />
      {/* 玄武龟甲青铜重盾 */}
      <path d="M58 22 L102 30 L108 68 L102 106 L58 114 L42 68 Z" fill="#2c2114" stroke="#ffd875" stroke-width="2.6" />
      <polygon points="76,42 94,55 94,81 76,94 58,81 58,55" fill="none" stroke={pal.glow} stroke-width="1.6" />
      <Sparkles color="#ffffff" points={[[136, 68, 3.6], [178, 52, 2.6], [178, 84, 2.6]]} />
    </g>
  ),

  // 54. 九宫诛仙大阵：天穹铺开三乘三洛书金色九宫格，九道天剑光柱齐落
  'ar-nine-palace': ({ pal }) => (
    <g>
      {/* 透视九宫格金阵 */}
      <polygon points="56,36 164,36 196,108 24,108" fill="rgba(255, 216, 117, 0.14)" stroke="#ffd875" stroke-width="2" />
      <line x1="92" y1="36" x2="82" y2="108" stroke={pal.glow} stroke-width="1.3" />
      <line x1="128" y1="36" x2="138" y2="108" stroke={pal.glow} stroke-width="1.3" />
      <line x1="46" y1="58" x2="174" y2="58" stroke={pal.glow} stroke-width="1.3" />
      <line x1="35" y1="82" x2="185" y2="82" stroke={pal.glow} stroke-width="1.3" />
      {/* 九宫格内垂落的九道金色阵剑光柱 */}
      {[
        [74, 46], [110, 46], [146, 46],
        [66, 70], [110, 70], [154, 70],
        [56, 96], [110, 96], [164, 96],
      ].map(([px, py], idx) => (
        <g key={idx}>
          <line x1={px} y1={py - 34} x2={px} y2={py} stroke={idx === 4 ? '#ffffff' : '#ffe28a'} stroke-width={idx === 4 ? '3.4' : '2'} />
          <circle cx={px} cy={py} r={idx === 4 ? '4.5' : '2.8'} fill="#ffffff" />
        </g>
      ))}
    </g>
  ),

  // 55. 不动明王印：五峰巍峨金身宝印镇坐莲台，三重金刚梵光护罩不灭
  'ar-mountain-seal': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={54} color="#ffd875" glow="#ffffff" opacity={0.72} />
      <circle cx="110" cy="68" r="42" fill="#dfa960" opacity="0.22" />
      {/* 五指圣山不动金印 */}
      <polygon points="44,108 66,54 84,76 110,24 136,76 154,54 176,108" fill="#3b2a14" stroke="#ffd875" stroke-width="2.4" />
      <polygon points="78,108 110,42 142,108" fill={pal.main} opacity="0.78" />
      {/* 明王金刚杵心印 */}
      <path d="M110 56 L120 76 L110 96 L100 76 Z" fill="#fff6cc" />
      <Sparkles color="#fff6cc" points={[[110, 22, 3.4], [66, 52, 2.2], [154, 52, 2.2]]} />
    </g>
  ),

  // 56. 寒潮锁灵：冰川绝壁拔地而起，四条玄冰符文锁链凌空交错封死灵核
  'ar-frost-tide': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 两侧耸立寒晶冰峰 */}
      <polygon points="10,128 34,48 56,98 72,66 86,128" fill="#124063" stroke={pal.glow} stroke-width="1.3" opacity="0.82" />
      <polygon points="210,128 186,44 164,96 148,64 134,128" fill="#124063" stroke={pal.glow} stroke-width="1.3" opacity="0.82" />
      {/* 交叉玄冰符文铁索 */}
      <path d="M18 24 L202 112 M18 112 L202 24" stroke="#7dd3ff" stroke-width="5" stroke-dasharray="9 5" />
      <path d="M18 24 L202 112 M18 112 L202 24" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="9 5" />
      {/* 中心多层冰魄棱晶封印 */}
      <SacredWheel cx={110} cy={68} r={34} color={pal.main} glow="#ffffff" opacity={0.78} />
      <polygon points="110,38 132,54 132,82 110,98 88,82 88,54" fill="#1b6596" stroke="#ffffff" stroke-width="2" />
      <polygon points="110,48 122,68 110,88 98,68" fill="#e6f9ff" />
      <Sparkles color="#ffffff" points={[[110, 68, 3.6], [62, 45, 2.4], [158, 45, 2.4], [110, 28, 2.2]]} />
    </g>
  ),

  // 57. 紫电锁妖阵：四杆雷纹阵旗立于四极，拉起紫电雷网困锁妖影
  'ar-thunder-tower': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 四杆镇妖雷旗 */}
      {[[46, 38], [174, 38], [62, 54], [158, 54]].map(([fx, fy], idx) => (
        <g key={idx}>
          <line x1={fx} y1={fy} x2={fx} y2="116" stroke="#ffd875" stroke-width="2.4" />
          <polygon points={`${fx},${fy} ${fx + (idx % 2 === 0 ? 16 : -16)},${fy + 8} ${fx},${fy + 16}`} fill="#5b2d99" stroke={pal.glow} stroke-width="1.2" />
        </g>
      ))}
      {/* 四极交叉锁妖紫电网 */}
      <path d="M46 42 L110 68 L174 42 M62 58 L158 58 M46 92 L174 92 M62 58 L158 96 M158 58 L62 96" fill="none" stroke="#ffffff" stroke-width="1.8" />
      <circle cx="110" cy="74" r="14" fill="#220d3d" stroke={pal.main} stroke-width="2" />
      <Sparkles color="#efe0ff" points={[[110, 68, 3], [46, 38, 2.2], [174, 38, 2.2]]} />
    </g>
  ),

  // 58. 玄冥覆水阵：幽冥重水大漩涡深不见底，四杆玄水阵旗间盘旋腾起碧鳞寒蛟
  'ar-venom-swamp': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      {/* 多层幽冥重水漩涡 */}
      <ellipse cx="110" cy="96" rx="84" ry="26" fill="#072233" stroke={pal.main} stroke-width="1.8" />
      <ellipse cx="110" cy="96" rx="56" ry="16" fill="#0a3347" stroke="#5ee397" stroke-width="1.6" stroke-dasharray="8 4" />
      {/* 四极镇海玉柱 */}
      {[42, 178].map((px, idx) => (
        <rect key={idx} x={px - 4} y="58" width="8" height="42" rx="2" fill="#123a4f" stroke={pal.glow} stroke-width="1.3" />
      ))}
      {/* 自漩涡中心咆哮腾起的玄冥毒水寒蛟 */}
      <path d="M110 100 C74 84 78 48 112 38 C140 30 136 16 116 14" fill="none" stroke="#5ee3b5" stroke-width="7" stroke-linecap="round" />
      <path d="M110 100 C74 84 78 48 112 38 C140 30 136 16 116 14" fill="none" stroke="#d8fff2" stroke-width="2.2" stroke-linecap="round" />
      <polygon points="106,14 126,10 118,24" fill="#8ef5e2" stroke="#ffffff" stroke-width="1.2" />
      <Sparkles color="#a8ffea" points={[[116, 18, 3], [62, 88, 2.2], [158, 88, 2.2]]} />
    </g>
  ),

  // 59. 乾坤万阵爆：三座嵌套金色阵盘同时过载崩裂，引发刺目连环阵爆星云
  'ar-detonate-arrays': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="54" fill={pal.main} opacity="0.34" />
      {/* 三座倾斜错位崩裂的阵盘环 */}
      <ellipse cx="110" cy="68" rx="68" ry="24" transform="rotate(-24 110 68)" fill="none" stroke="#ffd875" stroke-width="2.4" stroke-dasharray="22 7" />
      <ellipse cx="110" cy="68" rx="68" ry="24" transform="rotate(28 110 68)" fill="none" stroke={pal.glow} stroke-width="2.4" stroke-dasharray="18 6" />
      <circle cx="110" cy="68" r="32" fill="none" stroke="#ff5238" stroke-width="2.4" stroke-dasharray="12 5" />
      {/* 中心过载白炽核爆 */}
      <polygon points="110,14 122,56 172,68 122,80 110,122 98,80 48,68 98,56" fill="#fff7d6" />
      <Sparkles color="#ffffff" points={[[110, 68, 4.5], [64, 34, 2.6], [156, 102, 2.6], [156, 34, 2.4]]} />
    </g>
  ),

  // 60. 太岳金城汤池：蜂巢六边形金色天穹护城大阵笼罩巍峨仙城与金汤护城河
  'ar-x-fortress': ({ pal }) => (
    <g>
      {/* 金汤护城河 */}
      <ellipse cx="110" cy="112" rx="86" ry="16" fill="#b88428" opacity="0.45" stroke="#ffd875" stroke-width="1.8" />
      {/* 仙城阙楼剪影 */}
      <path d="M68 110 V76 H84 V62 H136 V76 H152 V110 Z" fill="#241b10" stroke={pal.glow} stroke-width="1.6" />
      <polygon points="74,62 110,42 146,62" fill="#cfa263" />
      {/* 金城六角穹顶大阵 */}
      <path d="M30 112 A82 82 0 0 1 190 112" fill="rgba(255, 216, 117, 0.16)" stroke="#ffd875" stroke-width="2.6" />
      <polygon points="110,30 142,48 142,80 110,96 78,80 78,48" fill="none" stroke="#ffffff" stroke-width="1.3" opacity="0.65" />
      <Sparkles color="#fff4c2" points={[[110, 30, 3.2], [54, 62, 2.2], [166, 62, 2.2]]} />
    </g>
  ),

  // 61. 五色灭绝神光：孔雀圣翎开屏，金青蓝赤黄五色神光扇射横扫虚空
  'ar-five-color-light': () => (
    <g>
      {/* 五色灭绝神光扇形巨束 */}
      {[
        [-36, '#ffd875'],
        [-18, '#5ee397'],
        [0, '#66c7ff'],
        [18, '#ff5c5c'],
        [36, '#dfa960'],
      ].map(([ang, col], idx) => (
        <g key={idx} transform={`translate(110,114) rotate(${ang})`}>
          <polygon points="-6,0 -20,-112 20,-112 6,0" fill={col as string} opacity="0.62" />
          <line x1="0" y1="0" x2="0" y2="-108" stroke="#ffffff" stroke-width="2" opacity="0.88" />
          {/* 孔雀翎眼宝珠 */}
          <ellipse cx="0" cy="-68" rx="8" ry="12" fill="#0b1822" stroke={col as string} stroke-width="2" />
          <circle cx="0" cy="-68" r="3.5" fill="#ffffff" />
        </g>
      ))}
      <circle cx="110" cy="112" r="14" fill="#fff7d6" stroke="#ffd875" stroke-width="2.2" />
      <Sparkles color="#ffffff" points={[[110, 24, 3.4], [58, 38, 2.4], [162, 38, 2.4]]} />
    </g>
  ),

  // 89. 乾坤叠嶂诀：三重鎏金玄武护盾光壁层层倍增叠起，坚逾神铁
  'ar-double-bastion': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      {[30, 44, 58].map((r, idx) => (
        <polygon
          key={idx}
          points={`110,${68 - r} ${110 + r * 1.1},${68 - r * 0.45} ${110 + r * 0.9},${68 + r * 0.75} 110,${68 + r} ${110 - r * 0.9},${68 + r * 0.75} ${110 - r * 1.1},${68 - r * 0.45}`}
          fill={idx === 0 ? 'rgba(223, 169, 96, 0.35)' : 'none'}
          stroke={idx === 2 ? '#ffffff' : '#ffd875'}
          stroke-width={2.4 - idx * 0.4}
        />
      ))}
      <Sparkles color="#ffffff" points={[[110, 14, 3.4], [54, 48, 2.4], [166, 48, 2.4]]} />
    </g>
  ),

  // 90. 飞星布阵旗：三杆流光金羽阵旗破空钉落地面，瞬间连成三角星阵
  'ar-quick-flags': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      <polygon points="56,104 110,82 164,104" fill="rgba(255, 216, 117, 0.2)" stroke="#ffd875" stroke-width="2" />
      {[[56, 46], [110, 26], [164, 46]].map(([fx, fy], idx) => (
        <g key={idx}>
          <line x1={fx} y1={fy} x2={fx} y2={idx === 1 ? 84 : 104} stroke="#ffffff" stroke-width="2.4" />
          <polygon points={`${fx},${fy} ${fx + 22},${fy + 8} ${fx},${fy + 18}`} fill={pal.main} stroke="#fff5cc" stroke-width="1.3" />
        </g>
      ))}
      <Sparkles color="#ffffff" points={[[110, 26, 3.2], [56, 104, 2.2], [164, 104, 2.2]]} />
    </g>
  ),

  // 91. 大五行元磁山：悬浮灰金元磁神山放射五色磁暴光环镇压万物
  'ar-magnetic-crush': ({ pal }) => (
    <g>
      <ellipse cx="110" cy="84" rx="76" ry="22" fill="none" stroke="#ffd875" stroke-width="2" stroke-dasharray="8 4" />
      <ellipse cx="110" cy="64" rx="58" ry="16" fill="none" stroke="#8ef5e2" stroke-width="1.8" />
      <polygon points="64,92 92,34 112,52 128,22 158,92 110,108" fill="#2c2620" stroke="#ffd875" stroke-width="2.4" />
      <path d="M92 34 L110 108 L128 22" fill="none" stroke={pal.glow} stroke-width="1.8" />
      <Sparkles color="#ffffff" points={[[128, 20, 3.4], [54, 78, 2.4], [166, 78, 2.4]]} />
    </g>
  ),

  // 92. 周天星斗枢：浩瀚银河星盘围绕中央白玉阵枢旋转，七星连珠生辉
  'ar-astral-nexus': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={50} color={pal.main} glow="#ffffff" opacity={0.82} />
      {/* 北斗七星连线 */}
      <polyline
        points="54,48 76,42 94,54 112,68 138,62 158,78 142,96"
        fill="none"
        stroke="#ffffff"
        stroke-width="2.2"
      />
      {[[54, 48], [76, 42], [94, 54], [112, 68], [138, 62], [158, 78], [142, 96]].map(([sx, sy], idx) => (
        <circle key={idx} cx={sx} cy={sy} r={idx === 3 ? '6' : '3.6'} fill={idx === 3 ? '#ffd875' : '#8ef5e2'} stroke="#ffffff" stroke-width="1.2" />
      ))}
    </g>
  ),
};
