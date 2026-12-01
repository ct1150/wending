import {
  type CardSceneRenderer,
  CloudWisps,
  InkMountains,
  SacredWheel,
  Sparkles,
} from './palettes';

export const ALCHEMY_CARD_SCENES: Record<string, CardSceneRenderer> = {
  // 34. 青木毒刺：盘曲碧玉荆棘破土激射三枚淬毒棘刺，滴落荧光绿毒珠
  'al-thorn': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} />
      {/* 虬结青木毒藤 */}
      <path d="M12 126 C44 68 88 94 142 36" fill="none" stroke="#2d8a57" stroke-width="7" stroke-linecap="round" />
      <path d="M24 132 C68 96 112 72 192 22" fill="none" stroke={pal.main} stroke-width="3.6" stroke-linecap="round" />
      {/* 三枚激射淬毒棘刺 */}
      {[[92, 68, -32], [136, 46, -28], [176, 28, -24]].map(([tx, ty, rot], idx) => (
        <g key={idx} transform={`translate(${tx},${ty}) rotate(${rot})`}>
          <polygon points="-14,-4 22,0 -14,4" fill={`url(#blade-${uid})`} />
          <circle cx="22" cy="0" r="2.6" fill="#c7ffdd" />
        </g>
      ))}
      {/* 滴落的紫绿丹毒液滴 */}
      <path d="M118 68 Q123 78 118 84 Q113 78 118 68 Z" fill="#8effb8" />
      <path d="M158 52 Q163 62 158 68 Q153 62 158 52 Z" fill="#c7a2ff" />
      <Sparkles color={pal.glow} points={[[188, 24, 2.8], [142, 42, 2.2], [86, 74, 2]]} />
    </g>
  ),

  // 35. 药雾护身：倾倒的青玉灵药葫芦喷涌翠金瑞霭，结成百草护体云华
  'al-mist-guard': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} />
      {/* 翠金瑞霭护体云罩 */}
      <circle cx="122" cy="64" r="44" fill={`url(#aura-${uid})`} stroke={pal.glow} stroke-width="1.6" stroke-dasharray="8 4" />
      <CloudWisps color={pal.glow} opacity={0.62} />
      {/* 倾斜洒露的青玉药葫芦 + 红绳结 */}
      <g transform="translate(66,78) rotate(36)">
        <circle cx="0" cy="-14" r="12" fill="#2c7a5b" stroke={pal.glow} stroke-width="1.8" />
        <circle cx="0" cy="10" r="18" fill="#1e5942" stroke={pal.glow} stroke-width="1.8" />
        <rect x="-4" y="-30" width="8" height="7" rx="2" fill="#dfa960" />
        <path d="M-8,-2 H8" stroke="#ff6b6b" stroke-width="2.5" />
      </g>
      {/* 葫芦口涌出的百草灵雾与绿十字回春光点 */}
      <path d="M84 56 C112 22 166 32 162 68 C158 98 112 104 96 82" fill="none" stroke="#a6ffd0" stroke-width="3" stroke-linecap="round" />
      <Sparkles color="#ffffff" points={[[128, 46, 2.8], [150, 68, 2.4], [112, 78, 2.2]]} />
    </g>
  ),

  // 36. 七步散：墨玉药臼捣碎七绝毒草，升腾碧紫骷髅毒烟
  'al-brew-toxin': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 升腾的碧紫毒雾漩涡 */}
      <circle cx="110" cy="46" r="30" fill="#9c5eff" opacity="0.24" />
      <circle cx="96" cy="42" r="18" fill={pal.main} opacity="0.32" />
      <circle cx="126" cy="42" r="18" fill={pal.main} opacity="0.32" />
      <path d="M82 68 C74 42 94 20 110 28 C126 20 146 42 138 68" fill="none" stroke="#c7a2ff" stroke-width="2.4" />
      {/* 墨玉捣药臼与玉杵 */}
      <line x1="128" y1="54" x2="112" y2="88" stroke="#d8ffe6" stroke-width="6" stroke-linecap="round" />
      <path d="M74 82 H146 L134 114 H86 Z" fill="#102b22" stroke={pal.glow} stroke-width="2" />
      <ellipse cx="110" cy="82" rx="36" ry="7" fill="#32a86d" stroke={pal.glow} stroke-width="1.4" />
      {/* 七颗悬浮毒珠 */}
      {[[66, 56], [78, 32], [100, 18], [122, 18], [144, 32], [156, 56], [110, 46]].map(([px, py], idx) => (
        <circle key={idx} cx={px} cy={py} r="3.4" fill={idx % 2 === 0 ? '#7ef5ae' : '#d29cff'} />
      ))}
    </g>
  ),

  // 37. 丹火引：剑指拈起一朵赤翠双色地火青莲，牵引毒火星流
  'al-flame-spark': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      {/* 盘旋的双色丹火引线 */}
      <path d="M36 112 C68 88 74 52 110 56 C142 60 156 32 188 22" fill="none" stroke="#5ee397" stroke-width="3.2" stroke-dasharray="7 4" />
      {/* 中央盛放的赤翠地火莲华 */}
      <g transform="translate(110,64)">
        <path d="M0,-38 C24,-14 26,18 0,32 C-26,18 -24,-14 0,-38 Z" fill={pal.main} opacity="0.9" />
        <path d="M-24,-16 C-4,-6 -2,18 -14,28 C-32,16 -34,-4 -24,-16 Z" fill="#5ee397" opacity="0.85" />
        <path d="M24,-16 C4,-6 2,18 14,28 C32,16 34,-4 24,-16 Z" fill="#5ee397" opacity="0.85" />
        <path d="M0,-22 C12,-6 12,14 0,24 C-12,14 -12,-6 0,-22 Z" fill="#fff2bd" />
      </g>
      <Sparkles color="#8effbe" points={[[68, 72, 2.4], [154, 46, 2.6], [110, 22, 3]]} />
    </g>
  ),

  // 38. 红莲爆毒：业火红莲在碧绿毒珠核心猛烈引爆，炸开双色冲击环
  'al-detonate': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="50" fill="none" stroke="#5ee397" stroke-width="2" stroke-dasharray="8 4" />
      <circle cx="110" cy="68" r="36" fill={pal.main} opacity="0.35" />
      {/* 八瓣炸裂红莲火芒 */}
      {Array.from({ length: 8 }).map((_, i) => {
        const deg = i * 45;
        return (
          <g key={i} transform={`translate(110,68) rotate(${deg})`}>
            <path d="M0,-52 Q10,-24 0,-12 Q-10,-24 0,-52 Z" fill={i % 2 === 0 ? '#ff6a45' : '#5ee397'} />
          </g>
        );
      })}
      <circle cx="110" cy="68" r="14" fill="#fff6cc" stroke="#ff5238" stroke-width="2" />
      <Sparkles color="#ffffff" points={[[110, 68, 4], [64, 36, 2.4], [156, 36, 2.4], [64, 100, 2.2], [156, 100, 2.2]]} />
    </g>
  ),

  // 39. 青帝长生露：仙柳垂枝滴落一滴璀璨青帝甘露，水面绽开金色生机涟漪
  'al-rejuvenate': ({ pal }) => (
    <g>
      <rect x="0" y="92" width="220" height="44" fill="#07222e" />
      {/* 垂柳仙枝 */}
      <path d="M0 16 Q68 8 114 34" fill="none" stroke="#7cd992" stroke-width="2.6" />
      {[34, 58, 82, 102].map((lx, idx) => (
        <ellipse key={idx} cx={lx} cy={18 + idx * 4} rx="9" ry="2.8" transform={`rotate(24 ${lx} ${18 + idx * 4})`} fill="#7ef0ae" />
      ))}
      {/* 悬空欲滴的长生仙露宝珠 */}
      <path d="M110 42 C124 62 126 78 110 84 C94 78 96 62 110 42 Z" fill="#8ef5e2" stroke="#ffffff" stroke-width="2" />
      <circle cx="106" cy="66" r="3.5" fill="#ffffff" />
      {/* 甘露涟漪 */}
      <ellipse cx="110" cy="104" rx="32" ry="7" fill="none" stroke="#9effdf" stroke-width="1.8" />
      <ellipse cx="110" cy="104" rx="64" ry="13" fill="none" stroke="#ffd875" stroke-width="1.2" opacity="0.8" />
      <Sparkles color="#ffffff" points={[[110, 66, 3], [74, 82, 2.2], [148, 78, 2.2]]} />
    </g>
  ),

  // 40. 万毒瘴域：五根盘蛇毒柱环立沼泽阵坛，漫天碧紫毒瘴翻涌
  'al-miasma-array': ({ pal }) => (
    <g>
      <ellipse cx="110" cy="106" rx="82" ry="20" fill="#0d2e22" stroke={pal.main} stroke-width="1.8" />
      {/* 翻涌瘴气层 */}
      <circle cx="72" cy="72" r="28" fill="#5ee397" opacity="0.22" />
      <circle cx="110" cy="62" r="34" fill="#9c5eff" opacity="0.24" />
      <circle cx="148" cy="72" r="28" fill="#5ee397" opacity="0.22" />
      {/* 五座盘蛇阵柱 */}
      {[44, 76, 110, 144, 176].map((px, idx) => (
        <g key={idx}>
          <rect x={px - 5} y={idx === 2 ? 42 : 56} width="10" height={idx === 2 ? 62 : 48} rx="2" fill="#15382b" stroke={pal.glow} stroke-width="1.3" />
          <circle cx={px} cy={idx === 2 ? 38 : 52} r="4.5" fill={idx % 2 === 0 ? '#6ee09a' : '#c7a2ff'} />
        </g>
      ))}
      <CloudWisps color="#a8ffcf" opacity={0.55} />
      <Sparkles color="#c7ffdd" points={[[110, 38, 2.8], [62, 54, 2], [158, 54, 2]]} />
    </g>
  ),

  // 41. 焚炉九转：三足紫金八卦丹炉炉盖冲起，赤火龙与碧毒蛟双龙盘旋出炉
  'al-double-catalyst': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={50} color="#ffbe73" glow={pal.glow} opacity={0.62} />
      {/* 被丹气掀起的宝顶炉盖 */}
      <path d="M84 26 Q110 10 136 26 Z" fill="#cfa263" stroke="#fff0b8" stroke-width="1.6" />
      <circle cx="110" cy="14" r="3.5" fill="#fff7cc" />
      {/* 冲炉而出的火龙与毒蛟双螺旋气旋 */}
      <path d="M102 68 C68 50 70 22 106 18" fill="none" stroke="#ff6e42" stroke-width="4.8" stroke-linecap="round" />
      <path d="M118 68 C152 50 150 22 114 18" fill="none" stroke="#5ee397" stroke-width="4.8" stroke-linecap="round" />
      {/* 三足双耳紫金丹炉（炉腹镶嵌太极火窗而非圆点） */}
      <path d="M76 58 H144 C150 86 136 104 110 104 C84 104 70 86 76 58 Z" fill="#321b14" stroke="#ffd875" stroke-width="2.2" />
      <path d="M74 64 C58 58 58 80 74 78 M146 64 C162 58 162 80 146 78" fill="none" stroke="#ffd875" stroke-width="2.2" />
      <line x1="77" y1="68" x2="143" y2="68" stroke="#ffd875" stroke-width="1.3" />
      <polygon points="110,71 122,82 110,93 98,82" fill="#ff7d47" stroke="#fff5cc" stroke-width="1.5" />
      <line x1="90" y1="102" x2="84" y2="122" stroke="#ffd875" stroke-width="3" stroke-linecap="round" />
      <line x1="110" y1="104" x2="110" y2="124" stroke="#ffd875" stroke-width="3" stroke-linecap="round" />
      <line x1="130" y1="102" x2="136" y2="122" stroke="#ffd875" stroke-width="3" stroke-linecap="round" />
      <Sparkles color="#ffffff" points={[[110, 38, 3.4], [74, 38, 2.4], [146, 38, 2.4], [110, 82, 2.4]]} />
    </g>
  ),

  // 42. 凝丹固元诀：玉莲托举一颗九纹纯阳金丹，丹晕霞光万道
  'al-longevity-pill': ({ pal }) => (
    <g>
      <circle cx="110" cy="58" r="42" fill="#ffd875" opacity="0.22" />
      <SacredWheel cx={110} cy={58} r={34} color="#ffd875" glow="#a8ffcf" opacity={0.68} />
      {/* 托丹翡翠莲座 */}
      <path d="M64 98 Q88 82 110 96 Q132 82 156 98 Q132 116 110 112 Q88 116 64 98 Z" fill="#237a52" stroke={pal.glow} stroke-width="1.6" />
      {/* 九纹长生金丹 */}
      <circle cx="110" cy="58" r="18" fill="#f7c852" stroke="#ffffff" stroke-width="2" />
      <path d="M96 54 Q110 44 124 54 M96 64 Q110 74 124 64" fill="none" stroke="#fff8d6" stroke-width="1.8" />
      <circle cx="104" cy="51" r="4" fill="#ffffff" opacity="0.85" />
      <Sparkles color="#fff3b8" points={[[110, 20, 3], [68, 56, 2.4], [152, 56, 2.4]]} />
    </g>
  ),

  // 43. 赤炎爆丸（衍生灵丸）：满布熔岩金纹的赤红灵丸即将爆裂
  'al-fire-pellet': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="44" fill={pal.main} opacity="0.28" />
      {/* 爆射火舌 */}
      <path d="M54 68 L84 68 M136 68 L166 68 M110 20 L110 42 M74 34 L92 50 M146 34 L128 50" stroke="#ffe0a3" stroke-width="2.6" stroke-linecap="round" />
      {/* 赤炎丹丸本体与熔岩裂纹 */}
      <circle cx="110" cy="68" r="23" fill="#b82918" stroke="#ffd875" stroke-width="2.2" />
      <path d="M92 60 L108 68 L102 86 M108 68 L128 58 M108 68 L124 82" fill="none" stroke="#fff7cc" stroke-width="2.4" />
      <circle cx="108" cy="68" r="5" fill="#ffffff" />
      <Sparkles color="#ffe0a3" points={[[64, 44, 2.4], [156, 44, 2.4], [110, 18, 2.8]]} />
    </g>
  ),

  // 44. 青木毒丸（衍生灵丸）：翠叶灵藤缠绕的碧玉毒丹，散发荧光孢子
  'al-wood-pellet': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="42" fill={pal.main} opacity="0.24" />
      <circle cx="110" cy="68" r="23" fill="#186b45" stroke="#b8ffd4" stroke-width="2.2" />
      {/* 缠绕丹丸的新芽毒藤 */}
      <path d="M88 74 C98 52 122 84 132 60" fill="none" stroke="#8effbe" stroke-width="2.6" />
      <ellipse cx="98" cy="46" rx="9" ry="4" transform="rotate(-24 98 46)" fill="#6ee09a" />
      <ellipse cx="124" cy="48" rx="9" ry="4" transform="rotate(24 124 48)" fill="#6ee09a" />
      <circle cx="102" cy="60" r="4.5" fill="#ffffff" opacity="0.78" />
      <Sparkles color="#c7ffdd" points={[[70, 52, 2.2], [150, 52, 2.2], [110, 104, 2.2]]} />
    </g>
  ),

  // 45. 乾坤搓丸手：木火阴阳双旋气劲斜向流转，凌空凝炼青木毒丸与赤炎爆丸
  'al-pill-rain': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      <SacredWheel cx={110} cy={68} r={48} color="#ffd875" glow="#8effbe" opacity={0.55} />
      {/* 斜对角流转的木火双龙丹气带（彻底避免水平双眼构图） */}
      <path d="M44 96 C46 36 108 18 158 38" fill="none" stroke="#5ee397" stroke-width="4" stroke-linecap="round" />
      <path d="M176 40 C174 100 112 118 62 98" fill="none" stroke="#ff7d47" stroke-width="4" stroke-linecap="round" />
      {/* 左上青木毒丸（带灵叶纹） */}
      <g transform="translate(82,48)">
        <circle cx="0" cy="0" r="15" fill="#186b45" stroke="#c8ffdf" stroke-width="2" />
        <path d="M-8,4 Q0,-8 8,2" fill="none" stroke="#7ef5ae" stroke-width="2" />
        <circle cx="-4" cy="-5" r="3" fill="#ffffff" opacity="0.85" />
      </g>
      {/* 右下赤炎爆丸（带火纹） */}
      <g transform="translate(138,88)">
        <circle cx="0" cy="0" r="15" fill="#c7351e" stroke="#ffe5a3" stroke-width="2" />
        <path d="M-7,-3 L0,5 L7,-4" fill="none" stroke="#fff5cc" stroke-width="2" />
        <circle cx="-4" cy="-5" r="3" fill="#ffffff" opacity="0.85" />
      </g>
      <Sparkles color="#fff4c2" points={[[110, 68, 3.4], [82, 24, 2.2], [138, 112, 2.2]]} />
    </g>
  ),

  // 46. 腐骨春风化雨：细雨柳风拂面，雨丝半途化作幽绿毒蝶与护体碧障
  'al-plague-wind': ({ pal }) => (
    <g>
      {/* 斜风细雨线 */}
      {[24, 52, 80, 108, 136, 164, 192].map((rx, idx) => (
        <line key={idx} x1={rx + 18} y1="12" x2={rx - 12} y2="124" stroke={idx < 3 ? '#8ef5e2' : '#9c78ff'} stroke-width="1.4" stroke-dasharray="10 6" opacity="0.68" />
      ))}
      {/* 碧玉护身风幕弧线 */}
      <path d="M38 112 Q84 26 178 42" fill="none" stroke={pal.glow} stroke-width="3.5" stroke-linecap="round" />
      {/* 两只腐骨磷粉毒蝶 */}
      {[[128, 56], [164, 82]].map(([bx, by], idx) => (
        <g key={idx} transform={`translate(${bx},${by}) rotate(-18)`}>
          <ellipse cx="-7" cy="-4" rx="8" ry="5" fill="#6ee09a" opacity="0.85" />
          <ellipse cx="7" cy="-4" rx="8" ry="5" fill="#c7a2ff" opacity="0.85" />
          <ellipse cx="-5" cy="5" rx="5" ry="3.5" fill="#6ee09a" />
          <ellipse cx="5" cy="5" rx="5" ry="3.5" fill="#c7a2ff" />
        </g>
      ))}
      <Sparkles color="#c7ffdd" points={[[92, 54, 2.5], [150, 40, 2.2]]} />
    </g>
  ),

  // 47. 神农焚天炉：恢弘双耳神农青铜圣鼎镇压火海，鼎内喷薄百草焚天霞柱
  'al-x-furnace': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 冲天焚天丹霞火柱 */}
      <polygon points="82,66 56,0 164,0 138,66" fill={pal.main} opacity="0.55" />
      <polygon points="92,66 78,0 142,0 128,66" fill="#6ee09a" opacity="0.65" />
      <polygon points="102,66 96,0 124,0 118,66" fill="#fff7cc" opacity="0.92" />
      {/* 神农青铜圆腹宝鼎 + 回纹腹饰（去除两点眼状图案） */}
      <path d="M66 64 H154 L144 104 H76 Z" fill="#2b1d12" stroke="#ffd875" stroke-width="2.4" />
      <path d="M66 64 L52 46 H66 M154 64 L168 46 H154" fill="none" stroke="#ffd875" stroke-width="2.8" stroke-linecap="round" />
      {/* 鼎腹八卦菱火炉窗与山河回纹 */}
      <line x1="72" y1="74" x2="148" y2="74" stroke="#6ee09a" stroke-width="1.5" />
      <polygon points="110,77 126,86 110,96 94,86" fill="#ff7d47" stroke="#fff5cc" stroke-width="1.6" />
      <line x1="84" y1="104" x2="78" y2="128" stroke="#ffd875" stroke-width="4.2" stroke-linecap="round" />
      <line x1="110" y1="104" x2="110" y2="128" stroke="#ffd875" stroke-width="4.2" stroke-linecap="round" />
      <line x1="136" y1="104" x2="142" y2="128" stroke="#ffd875" stroke-width="4.2" stroke-linecap="round" />
      <Sparkles color="#ffffff" points={[[110, 28, 3.8], [76, 48, 2.4], [144, 48, 2.4]]} />
    </g>
  ),

  // 48. 噬金虫海催熟：金银碧三色成熟体噬金虫王展翅领军，漫天虫潮噬甲
  'al-gold-devour-swarm': () => (
    <g>
      <SacredWheel cx={110} cy={68} r={50} color="#ffd875" glow="#6ee09a" opacity={0.5} />
      {/* 环绕席卷的成熟体噬金虫潮小影 */}
      {[[42, 42], [58, 92], [36, 72], [176, 40], [184, 76], [162, 98], [76, 26], [146, 26]].map(([cx, cy], idx) => (
        <g key={idx} transform={`translate(${cx},${cy}) rotate(${idx * 35})`}>
          <ellipse cx="0" cy="0" rx="6" ry="4" fill="#ffd875" stroke="#2d593e" stroke-width="1" />
          <line x1="5" y1="-2" x2="9" y2="-4" stroke="#ffffff" stroke-width="1" />
          <line x1="5" y1="2" x2="9" y2="4" stroke="#ffffff" stroke-width="1" />
        </g>
      ))}
      {/* 中央霸气三色噬金虫王特写（金甲+银翼+翠纹+巨颚） */}
      <g transform="translate(110,70)">
        {/* 透明银光薄翼 */}
        <ellipse cx="-26" cy="-4" rx="22" ry="9" transform="rotate(-28 -26 -4)" fill="#d6f5ff" opacity="0.55" stroke="#ffffff" stroke-width="1.2" />
        <ellipse cx="26" cy="-4" rx="22" ry="9" transform="rotate(28 26 -4)" fill="#d6f5ff" opacity="0.55" stroke="#ffffff" stroke-width="1.2" />
        {/* 三色甲壳虫躯 */}
        <ellipse cx="0" cy="6" rx="18" ry="24" fill="#d9a438" stroke="#fff3b8" stroke-width="2" />
        <line x1="0" y1="-14" x2="0" y2="30" stroke="#1e3d2b" stroke-width="2" />
        <circle cx="0" cy="-14" r="11" fill="#298a5a" stroke="#ffd875" stroke-width="1.8" />
        {/* 狰狞破甲金颚 */}
        <path d="M-7,-22 Q-14,-36 -3,-38 M7,-22 Q14,-36 3,-38" fill="none" stroke="#fff7cc" stroke-width="3" stroke-linecap="round" />
        <circle cx="-5" cy="-16" r="2.2" fill="#ff4d6d" />
        <circle cx="5" cy="-16" r="2.2" fill="#ff4d6d" />
      </g>
      <Sparkles color="#ffe899" points={[[110, 26, 3.2], [68, 64, 2.2], [152, 64, 2.2]]} />
    </g>
  ),

  // 85. 百蛊催毒散：紫玉蛊瓮开启，万千荧光毒蛊呈几何裂变倍增扩散
  'al-ferment-plague': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color={pal.main} glow="#c7a2ff" opacity={0.62} />
      <path d="M86 78 H134 L142 112 H78 Z" fill="#1c122e" stroke="#c7a2ff" stroke-width="2" />
      {[[110, 62, 10], [84, 42, 7], [136, 42, 7], [62, 26, 5], [110, 22, 5], [158, 26, 5]].map(([cx, cy, r], idx) => (
        <circle key={idx} cx={cx} cy={cy} r={r} fill={idx % 2 === 0 ? '#5ee397' : '#c7a2ff'} opacity="0.82" stroke="#ffffff" stroke-width="1.2" />
      ))}
      <Sparkles color="#c8ffdf" points={[[110, 22, 3], [62, 26, 2.2], [158, 26, 2.2]]} />
    </g>
  ),

  // 86. 连珠急火丸：五颗炽热赤炎灵丸拖曳长虹尾焰如流星连珠轰出
  'al-rapid-mortar': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {[
        [44, 96, 7],
        [76, 80, 8.5],
        [110, 64, 10],
        [146, 46, 11.5],
        [182, 28, 13],
      ].map(([cx, cy, r], idx) => (
        <g key={idx}>
          <line x1={cx - 24} y1={cy + 12} x2={cx} y2={cy} stroke="#ff9e44" stroke-width={r * 0.6} stroke-linecap="round" opacity="0.55" />
          <circle cx={cx} cy={cy} r={r} fill="#d9381e" stroke="#fff3b8" stroke-width="1.8" />
        </g>
      ))}
      <Sparkles color="#ffffff" points={[[182, 28, 3.6], [146, 46, 2.6], [110, 64, 2.2]]} />
    </g>
  ),

  // 87. 回春化毒膏：温润白玉药盒盛满碧蓝灵膏，生机莲瓣与翠毒藤丝交融
  'al-spring-nectar': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      <ellipse cx="110" cy="86" rx="44" ry="18" fill="#dff6f2" stroke="#8ef5e2" stroke-width="2.2" />
      <ellipse cx="110" cy="82" rx="34" ry="12" fill="#2ea88c" />
      <path d="M92 80 C88 48 110 34 110 20 C110 34 132 48 128 80" fill="none" stroke="#8effbe" stroke-width="3.2" />
      <Sparkles color="#ffffff" points={[[110, 24, 3.2], [82, 54, 2.2], [138, 54, 2.2]]} />
    </g>
  ),

  // 88. 九转药王鼎：翡翠药王宝鼎悬浮八卦阵心，左吐青木丸、右吐赤炎丸
  'al-immortal-cauldron': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={72} r={50} color="#ffd875" glow={pal.glow} opacity={0.75} />
      <path d="M78 58 H142 L134 98 H86 Z" fill="#144532" stroke="#ffd875" stroke-width="2.4" />
      <polygon points="110,66 122,78 110,90 98,78" fill="#6ee09a" stroke="#ffffff" stroke-width="1.4" />
      <circle cx="58" cy="44" r="11" fill="#1e7d50" stroke="#c8ffdf" stroke-width="1.8" />
      <circle cx="162" cy="44" r="11" fill="#c93822" stroke="#ffe0a3" stroke-width="1.8" />
      <Sparkles color="#fff6cc" points={[[110, 32, 3.4], [58, 44, 2.2], [162, 44, 2.2]]} />
    </g>
  ),
};
