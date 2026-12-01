import {
  type CardSceneRenderer,
  CloudWisps,
  InkMountains,
  OrnateSword,
  SacredWheel,
  Sparkles,
} from './palettes';

export const NEUTRAL_CARD_SCENES: Record<string, CardSceneRenderer> = {
  // 62. 小周天吐纳：莲台修士盘膝入定，背后星罗法轮映照奇经八脉与丹田明珠
  'nu-gather-qi': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      <SacredWheel cx={110} cy={62} r={46} color={pal.main} glow="#8ef5e2" opacity={0.62} />
      {/* 天地双股清灵之气汇入百会与丹田 */}
      <path d="M24 30 C64 16 74 76 110 78 C146 76 156 16 196 30" fill="none" stroke="#8ef5e2" stroke-width="2.8" stroke-linecap="round" />
      {/* 莲花宝座与盘膝修士剪影 */}
      <ellipse cx="110" cy="108" rx="46" ry="10" fill="#11384f" stroke={pal.glow} stroke-width="1.6" />
      <circle cx="110" cy="34" r="8" fill="#0b1f30" stroke={pal.glow} stroke-width="1.6" />
      <path d="M96 44 H124 L142 86 L154 104 H66 L78 86 Z" fill="#0b1f30" stroke={pal.glow} stroke-width="1.6" />
      {/* 体内任督星脉与丹田灵海 */}
      <line x1="110" y1="34" x2="110" y2="92" stroke="#ffffff" stroke-width="1.8" />
      <circle cx="110" cy="54" r="3.5" fill="#8ef5e2" />
      <circle cx="110" cy="82" r="7" fill="#66c7ff" stroke="#ffffff" stroke-width="1.6" />
      <Sparkles color="#ffffff" points={[[110, 82, 3.4], [58, 42, 2.2], [162, 42, 2.2]]} />
    </g>
  ),

  // 63. 五行轮转诀：金木水火土五色玉璧首尾相生，流转不息
  'nu-five-wheel': () => (
    <g>
      <circle cx="110" cy="68" r="46" fill="none" stroke="#fff3c9" stroke-width="2.2" stroke-dasharray="14 5" />
      <circle cx="110" cy="68" r="28" fill="none" stroke="#8ef5e2" stroke-width="1.4" />
      {([
        [0, '#ffd875'],
        [72, '#5ee397'],
        [144, '#66c7ff'],
        [216, '#ff7d47'],
        [288, '#dfa960'],
      ] as const).map(([deg, col], idx) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        const x = 110 + Math.cos(rad) * 44;
        const y = 68 + Math.sin(rad) * 44;
        return (
          <g key={idx}>
            <line x1="110" y1="68" x2={x} y2={y} stroke={col as string} stroke-width="2" opacity="0.7" />
            <circle cx={x} cy={y} r="9" fill="#0d1b22" stroke={col as string} stroke-width="2.4" />
            <circle cx={x} cy={y} r="4" fill={col as string} />
          </g>
        );
      })}
      <circle cx="110" cy="68" r="10" fill="#fff6cc" />
    </g>
  ),

  // 64. 五雷正法符：一张朱砂黄纸仙符迎风燃起紫火，引落五道狂暴天雷
  'nu-thunder-talisman': ({ pal }) => (
    <g>
      {/* 五道劈落紫白神雷 */}
      {[34, 72, 110, 148, 186].map((lx, idx) => (
        <path
          key={idx}
          d={`M${lx} 0 L${lx - 10} 44 L${lx + 8} 54 L${lx - 6} 126`}
          fill="none"
          stroke={idx === 2 ? '#ffffff' : pal.glow}
          stroke-width={idx === 2 ? '3' : '1.8'}
          opacity={idx === 2 ? '0.95' : '0.68'}
        />
      ))}
      {/* 迎风飘展的朱砂黄纸五雷符 */}
      <g transform="translate(110,68) rotate(-10)">
        <rect x="-22" y="-38" width="44" height="76" rx="3" fill="#e8be58" stroke="#fff5cc" stroke-width="1.8" />
        <rect x="-17" y="-33" width="34" height="66" fill="none" stroke="#c92a2a" stroke-width="1.4" />
        <path d="M0,-26 V26 M-10,-14 H10 M-12,0 Q0,-8 12,0 Q0,10 -12,18 H12" fill="none" stroke="#b81d24" stroke-width="2.4" stroke-linecap="round" />
      </g>
      <Sparkles color="#ffffff" points={[[90, 32, 3], [134, 102, 2.8]]} />
    </g>
  ),

  // 65. 离火朱雀诀：展翅腾空的离火神鸟朱雀，拖曳华丽火羽长尾
  'nu-fire-bird': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 朱雀双翼烈焰 */}
      <path d="M110 56 C78 18 34 16 16 44 C48 44 74 58 98 72 Z" fill={pal.main} />
      <path d="M110 56 C142 18 186 16 204 44 C172 44 146 58 122 72 Z" fill={pal.main} />
      <path d="M110 58 C84 30 48 28 32 48 C62 50 84 60 102 70 Z" fill={pal.glow} />
      <path d="M110 58 C136 30 172 28 188 48 C158 50 136 60 118 70 Z" fill={pal.glow} />
      {/* 朱雀神躯、凤冠与三缕流火长翎 */}
      <path d="M110 26 L116 44 L110 82 L104 44 Z" fill="#fff7d6" />
      <path d="M110 26 L102 14 M110 26 L110 10 M110 26 L118 14" stroke="#ffd875" stroke-width="2" />
      <path d="M110 80 Q92 108 66 122 M110 80 Q110 112 110 128 M110 80 Q128 108 154 122" fill="none" stroke={pal.glow} stroke-width="2.4" stroke-linecap="round" />
      <Sparkles color="#ffffff" points={[[110, 44, 3.2], [48, 34, 2.2], [172, 34, 2.2]]} />
    </g>
  ),

  // 66. 金刚伏魔钟：铭刻梵纹的赤金洪钟当头罩落，荡开三重金色音波罡环
  'nu-golden-bell': ({ pal }) => (
    <g>
      {/* 音波护罩扩圈 */}
      <ellipse cx="110" cy="98" rx="82" ry="18" fill="none" stroke={pal.glow} stroke-width="1.8" />
      <ellipse cx="110" cy="98" rx="60" ry="12" fill="none" stroke={pal.main} stroke-width="1.4" />
      {/* 鎏金伏魔巨钟 */}
      <path d="M96 20 H124 L128 30 H92 Z" fill="#ffd875" />
      <path d="M78 30 H142 C148 64 156 86 164 98 H56 C64 86 72 64 78 30 Z" fill="#4a3718" stroke="#ffd875" stroke-width="2.6" />
      <line x1="72" y1="66" x2="148" y2="66" stroke="#fff3c4" stroke-width="2" />
      <line x1="64" y1="86" x2="156" y2="86" stroke={pal.main} stroke-width="1.5" stroke-dasharray="6 4" />
      <Sparkles color="#fff7d6" points={[[110, 50, 3], [50, 98, 2.4], [170, 98, 2.4]]} />
    </g>
  ),

  // 67. 缩地成寸：咫尺天涯双道虚空玉门洞开，仙人飞袍残影一步跨越千山
  'nu-void-step': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 左后方与右前方两扇折叠虚空梭形灵门 */}
      <ellipse cx="64" cy="74" rx="14" ry="34" transform="rotate(-12 64 74)" fill="rgba(102, 199, 255, 0.22)" stroke={pal.main} stroke-width="1.8" stroke-dasharray="5 3" />
      <ellipse cx="164" cy="54" rx="18" ry="42" transform="rotate(-12 164 54)" fill="rgba(142, 245, 226, 0.28)" stroke="#ffffff" stroke-width="2.2" />
      {/* 缩地跨界流光弧桥 */}
      <path d="M52 84 C92 38 128 84 168 48" fill="none" stroke="#8ef5e2" stroke-width="3.6" stroke-linecap="round" />
      <path d="M52 84 C92 38 128 84 168 48" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" />
      {/* 踏空仙影与飘带 */}
      <g transform="translate(164,54)">
        <circle cx="2" cy="-16" r="5" fill="#ffffff" />
        <path d="M0,-10 L12,16 L-2,12 L-14,24 L-8,2 Z" fill="#dff8ff" stroke={pal.main} stroke-width="1.2" />
      </g>
      <Sparkles color="#ffffff" points={[[164, 54, 3.4], [112, 62, 2.4], [64, 74, 2.2]]} />
    </g>
  ),

  // 68. 朝闻道：云海金日破晓，一卷天道竹简徐徐展开，金莲顿悟升空
  'nu-dao-insight': ({ pal }) => (
    <g>
      {/* 破晓朝阳 */}
      <circle cx="110" cy="88" r="46" fill="#ffd875" opacity="0.28" />
      <circle cx="110" cy="88" r="28" fill="#ffe89e" opacity="0.78" />
      <InkMountains pal={pal} />
      {/* 悬浮展开的九片鎏金竹简天书 */}
      {[-40, -30, -20, -10, 0, 10, 20, 30, 40].map((dx, idx) => (
        <rect
          key={idx}
          x={106 + dx}
          y={28 + Math.abs(idx - 4) * 2}
          width="7"
          height="42"
          rx="1.5"
          fill="#3d2b16"
          stroke="#ffd875"
          stroke-width="1.2"
        />
      ))}
      <line x1="64" y1="38" x2="156" y2="38" stroke="#fff4c4" stroke-width="1.4" />
      <line x1="64" y1="60" x2="156" y2="60" stroke="#fff4c4" stroke-width="1.4" />
      <Sparkles color="#ffffff" points={[[110, 20, 3.2], [58, 48, 2.2], [162, 48, 2.2]]} />
    </g>
  ),

  // 69. 混元一气斩：阴阳混沌太极球被一道璀璨赤金开天刀芒从中劈开
  'nu-chaos-seal': ({ uid, pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color="#ffd875" glow={pal.glow} opacity={0.65} />
      {/* 混元太极球 */}
      <circle cx="110" cy="68" r="32" fill="#17121f" stroke="#ffd875" stroke-width="2" />
      <path d="M110 36 A16 16 0 0 1 110 68 A16 16 0 0 0 110 100 A32 32 0 0 1 110 36 Z" fill={pal.main} opacity="0.82" />
      {/* 开天辟地混元一斩 */}
      <polygon points="14,114 206,22 192,38 28,122" fill={`url(#blade-${uid})`} />
      <line x1="16" y1="116" x2="206" y2="22" stroke="#ffffff" stroke-width="3" />
      <Sparkles color="#ffffff" points={[[110, 68, 4.2], [176, 36, 2.8], [48, 98, 2.4]]} />
    </g>
  ),

  // 70. 周天聚元功：白玉聚灵仙盏涌出金蓝灵泉，化作漫天周天星斗真元
  'nu-spirit-overflow': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={58} r={44} color={pal.main} glow="#66c7ff" opacity={0.6} />
      {/* 喷涌向上的金蓝双色真元仙泉 */}
      <path d="M110 92 C86 68 78 32 58 22 M110 92 C134 68 142 32 162 22 M110 92 V16" fill="none" stroke="#7cd8ff" stroke-width="3.2" stroke-linecap="round" />
      <path d="M110 92 C96 64 96 36 84 20 M110 92 C124 64 124 36 136 20" fill="none" stroke="#ffd875" stroke-width="2.4" stroke-linecap="round" />
      {/* 白玉聚灵宝盏 */}
      <path d="M74 88 Q110 114 146 88 Z" fill="#dceef2" stroke="#ffd875" stroke-width="2" />
      <rect x="98" y="102" width="24" height="12" rx="3" fill="#cfa263" />
      <Sparkles color="#ffffff" points={[[110, 18, 3.4], [62, 24, 2.4], [158, 24, 2.4]]} />
    </g>
  ),

  // 71. 玄金反震罡：麒麟金鳞护心镜四周迸射十六根锋锐玄金反伤尖刺
  'nu-thorn-cloak': ({ pal }) => (
    <g>
      {Array.from({ length: 16 }).map((_, i) => {
        const rad = (i * 22.5 * Math.PI) / 180;
        return (
          <polygon
            key={i}
            points={`${110 + Math.cos(rad - 0.09) * 26},${68 + Math.sin(rad - 0.09) * 26} ${110 + Math.cos(rad) * 58},${68 + Math.sin(rad) * 50} ${110 + Math.cos(rad + 0.09) * 26},${68 + Math.sin(rad + 0.09) * 26}`}
            fill={i % 2 === 0 ? pal.main : pal.glow}
          />
        );
      })}
      <circle cx="110" cy="68" r="24" fill="#241c10" stroke="#ffd875" stroke-width="2.4" />
      <circle cx="110" cy="68" r="10" fill="#fff4c4" />
    </g>
  ),

  // 72. 太古诛仙四剑阵：苍穹剑门倒悬赤·翠·紫·金四口太古诛仙古剑，雷煞封天
  'nu-four-swords-formation': () => (
    <g>
      {/* 诛仙天门牌坊横梁 */}
      <rect x="30" y="14" width="160" height="8" rx="3" fill="#3a2318" stroke="#ffd875" stroke-width="1.8" />
      <ellipse cx="110" cy="112" rx="80" ry="16" fill="rgba(242, 78, 114, 0.18)" stroke="#ffd875" stroke-width="1.8" />
      {/* 诛仙、戮仙、陷仙、绝仙四剑倒悬 */}
      {[
        [54, '#ff5978'],
        [91, '#5ee397'],
        [129, '#c98cff'],
        [166, '#ffd875'],
      ].map(([sx, col], idx) => (
        <OrnateSword
          key={idx}
          x={sx as number}
          y={68}
          angle={180}
          scale={0.96}
          bladeFill={col as string}
          hiltColor="#ffd875"
          glowColor="#ffffff"
        />
      ))}
      <path d="M54 96 L110 112 L166 96 M91 96 L129 96" fill="none" stroke="#ffffff" stroke-width="1.5" />
      <Sparkles color="#fff6cc" points={[[110, 112, 3.4], [54, 102, 2.2], [166, 102, 2.2]]} />
    </g>
  ),

  // 73. 岁月神灯 · 光阴斩：古朴青铜宫灯燃起金色岁月烛火，一条光阴长河横斩万物
  'nu-time-lantern': () => (
    <g>
      {/* 奔流横斩的金色光阴长河 */}
      <path d="M0 92 C64 56 152 108 220 46" fill="none" stroke="#ffd875" stroke-width="10" opacity="0.28" />
      <path d="M0 92 C64 56 152 108 220 46" fill="none" stroke="#fff6cc" stroke-width="2.6" />
      {/* 悬浮青铜岁月神灯特写 */}
      <g transform="translate(110,62)">
        <circle cx="0" cy="0" r="34" fill="#ffb84d" opacity="0.24" />
        {/* 灯盖与吊环 */}
        <circle cx="0" cy="-38" r="4" fill="none" stroke="#ffd875" stroke-width="1.6" />
        <polygon points="-24,-22 0,-34 24,-22" fill="#4a3118" stroke="#ffd875" stroke-width="1.8" />
        {/* 六棱灯笼框 */}
        <rect x="-16" y="-22" width="32" height="40" rx="3" fill="rgba(42, 20, 12, 0.78)" stroke="#ffd875" stroke-width="2" />
        {/* 核心金色岁月灯焰 */}
        <path d="M0,-14 C10,-2 8,10 0,14 C-8,10 -10,-2 0,-14 Z" fill="#ff9436" />
        <path d="M0,-8 C5,0 4,8 0,11 C-4,8 -5,0 0,-8 Z" fill="#ffffff" />
        {/* 灯座与流苏 */}
        <rect x="-20" y="18" width="40" height="6" rx="2" fill="#cfa263" />
        <line x1="0" y1="24" x2="0" y2="42" stroke="#ff5959" stroke-width="2.4" />
      </g>
      <Sparkles color="#fff6cc" points={[[46, 78, 2.6], [176, 62, 2.8], [110, 60, 3]]} />
    </g>
  ),

  // 74. 六道轮回拳：六道金轮大放光明，一记玄黄金刚巨拳自轮心轰碎虚空
  'nu-samsara-fist': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={52} color="#ffd875" glow={pal.glow} opacity={0.85} />
      {/* 六道轮回辐条 */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <line
          key={deg}
          x1="110"
          y1="68"
          x2={110 + Math.cos((deg * Math.PI) / 180) * 52}
          y2={68 + Math.sin((deg * Math.PI) / 180) * 52}
          stroke="#ffd875"
          stroke-width="2.4"
        />
      ))}
      {/* 正面轰出的鎏金玄黄重拳 */}
      <g transform="translate(110,70)">
        <circle cx="0" cy="0" r="26" fill={pal.main} opacity="0.38" />
        <rect x="-22" y="-16" width="44" height="32" rx="9" fill="#5c3d1e" stroke="#fff3b8" stroke-width="2.4" />
        <path d="M-11,-16 V4 M0,-16 V6 M11,-16 V4 M-22,2 H22" stroke="#ffd875" stroke-width="2" />
      </g>
      {/* 空间震裂白纹 */}
      <path d="M84 52 L52 30 M136 52 L168 30 M84 86 L52 108 M136 86 L168 108" stroke="#ffffff" stroke-width="2" />
      <Sparkles color="#ffffff" points={[[110, 68, 3.6], [58, 34, 2.4], [162, 34, 2.4]]} />
    </g>
  ),

  // 75. 心魔低语（负面心魔卡）：碎裂古铜心镜中浮现三只诡异紫红竖瞳与缠心黑雾
  'curse-whisper': () => (
    <g>
      <CloudWisps color="#a85584" opacity={0.48} />
      {/* 碎裂心镜 */}
      <circle cx="110" cy="68" r="42" fill="#140814" stroke="#8a4b6e" stroke-width="2.2" />
      <path d="M74 48 L112 68 L146 42 M112 68 L98 108 M112 68 L142 96" fill="none" stroke="#e88ab5" stroke-width="1.6" />
      {/* 窥视的诡异心魔竖瞳 */}
      {[[110, 58, 1.15], [86, 78, 0.75], [134, 78, 0.75]].map(([ex, ey, sc], idx) => (
        <g key={idx} transform={`translate(${ex},${ey}) scale(${sc})`}>
          <ellipse cx="0" cy="0" rx="16" ry="8" fill="#2b0818" stroke="#ff5c8a" stroke-width="1.8" />
          <circle cx="0" cy="0" r="6" fill="#ff3b72" />
          <ellipse cx="0" cy="0" rx="1.8" ry="5.5" fill="#050104" />
        </g>
      ))}
    </g>
  ),

  // 76. 道伤淤血（负面道伤卡）：布满暗红蛛网裂纹的残破金丹与淤塞血棘经脉
  'curse-flaw': () => (
    <g>
      {/* 枯竭破裂的经脉血刺 */}
      <path d="M18 32 L86 64 L52 114 M202 28 L134 68 L172 116" fill="none" stroke="#7a1b33" stroke-width="3.5" />
      {/* 崩裂暗淡的受损道基玉丹 */}
      <circle cx="110" cy="68" r="30" fill="#2b1720" stroke="#b84b65" stroke-width="2.4" />
      <path d="M92 44 L108 66 L94 88 M108 66 L134 54 M108 66 L128 90" fill="none" stroke="#ff4d6d" stroke-width="2.4" />
      {/* 渗出的淤血暗斑 */}
      <circle cx="108" cy="66" r="6" fill="#700b22" stroke="#ff758f" stroke-width="1.2" />
      <circle cx="84" cy="96" r="4" fill="#8f112e" />
      <circle cx="140" cy="94" r="3.5" fill="#8f112e" />
    </g>
  ),
};
