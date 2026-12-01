import {
  type CardSceneRenderer,
  CloudWisps,
  InkMountains,
  OrnateSword,
  SacredWheel,
  Sparkles,
} from './palettes';

export const SWORD_CARD_SCENES: Record<string, CardSceneRenderer> = {
  // 1. 青萍剑气：竹影满月 · 青萍古剑锋芒毕露，三道半透青金剑气长虹破竹而出
  'sw-slash': ({ uid, pal }) => (
    <g>
      <circle cx="170" cy="30" r="24" fill="#8ef5e2" opacity="0.16" />
      <circle cx="170" cy="30" r="14" fill="#fff7d6" opacity="0.68" />
      <InkMountains pal={pal} />
      {/* 苍翠墨竹林与飘落竹叶 */}
      <g stroke="#32695e" stroke-width="2.4" opacity="0.75">
        <line x1="26" y1="136" x2="36" y2="12" />
        <line x1="46" y1="136" x2="56" y2="34" />
        <line x1="194" y1="136" x2="184" y2="48" />
      </g>
      <g fill="#6ee0b0" opacity="0.82">
        <ellipse cx="44" cy="36" rx="10" ry="2.8" transform="rotate(-28 44 36)" />
        <ellipse cx="26" cy="54" rx="11" ry="2.8" transform="rotate(22 26 54)" />
        <ellipse cx="66" cy="60" rx="9" ry="2.5" transform="rotate(-18 66 60)" />
        <ellipse cx="146" cy="86" rx="8" ry="2.3" transform="rotate(32 146 86)" />
      </g>
      {/* 半透明青金三叠弯月剑气（不遮盖古剑本体） */}
      <path d="M22 104 Q94 18 202 30 Q130 42 46 116 Z" fill="#6ee0c8" opacity="0.32" />
      <path d="M30 98 Q102 24 198 32" fill="none" stroke={pal.glow} stroke-width="3.6" stroke-linecap="round" opacity="0.88" />
      <path d="M44 108 Q114 42 192 46" fill="none" stroke="#8ef5e2" stroke-width="2" stroke-linecap="round" opacity="0.8" />
      {/* 居中凌厉青萍古剑特写 + 飘扬朱红剑穗 */}
      <OrnateSword x={112} y={68} angle={56} scale={1.38} bladeFill={`url(#blade-${uid})`} hiltColor="#ffd875" glowColor="#ffffff" />
      <path d="M72 94 C56 106 44 98 34 112 C50 118 62 108 74 98" fill="none" stroke="#ff5c5c" stroke-width="2.4" stroke-linecap="round" />
      <Sparkles color="#ffffff" points={[[160, 38, 3.2], [186, 32, 2.4], [116, 64, 2.6], [84, 84, 2]]} />
    </g>
  ),

  // 2. 剑幕护身：七柄飞剑呈莲扇拱卫，织成鎏金剑罡光幕弹开火星
  'sw-ward': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      <SacredWheel cx={110} cy={84} r={54} color={pal.main} glow={pal.glow} opacity={0.45} />
      {/* 半圆剑幕光罩 */}
      <path d="M36 118 A76 74 0 0 1 184 118" fill={`url(#aura-${uid})`} stroke={pal.glow} stroke-width="2.2" />
      <path d="M48 118 A64 62 0 0 1 172 118" fill="none" stroke={pal.main} stroke-width="1.2" stroke-dasharray="6 4" />
      {/* 七口护身飞剑扇列 */}
      {[-54, -36, -18, 0, 18, 36, 54].map((ang, idx) => (
        <OrnateSword
          key={idx}
          x={110 + Math.sin((ang * Math.PI) / 180) * 44}
          y={92 - Math.cos((ang * Math.PI) / 180) * 38}
          angle={ang}
          scale={0.76}
          bladeFill={`url(#blade-${uid})`}
        />
      ))}
      {/* 弹开的外来赤煞火星 */}
      <path d="M22 30 L56 52 M48 56 L30 70" stroke="#ff8266" stroke-width="2" stroke-linecap="round" />
      <path d="M198 28 L166 50 M172 55 L190 68" stroke="#ff8266" stroke-width="2" stroke-linecap="round" />
      <Sparkles color="#ffffff" points={[[58, 52, 2.6], [164, 50, 2.6], [110, 26, 2.2]]} />
    </g>
  ),

  // 3. 养剑意：明月松台 · 盘坐剑修横膝抱古鞘，金龙剑魄自剑柄腾起
  'sw-focus': ({ uid, pal }) => (
    <g>
      <circle cx="110" cy="40" r="30" fill={pal.glow} opacity="0.22" />
      <circle cx="110" cy="40" r="20" fill="#fff7dc" opacity="0.72" />
      <InkMountains pal={pal} />
      <CloudWisps color={pal.glow} opacity={0.36} />
      {/* 盘坐剑修剪影 */}
      <path d="M110 46 C116 46 120 52 118 58 C128 66 136 82 140 100 L152 114 L68 114 L80 100 C84 82 92 66 102 58 C100 52 104 46 110 46 Z" fill="#0d1b24" stroke={pal.main} stroke-width="1.2" />
      {/* 横膝古剑玉鞘 */}
      <rect x="52" y="95" width="116" height="7" rx="3" fill="#1e353d" stroke={pal.glow} stroke-width="1.5" />
      <line x1="66" y1="98.5" x2="154" y2="98.5" stroke={pal.main} stroke-width="1.2" />
      {/* 盘旋升腾的金白剑意游龙气旋 */}
      <path d="M72 95 C56 68 88 48 110 58 C134 68 156 40 132 20 C118 10 98 18 106 32" fill="none" stroke={`url(#blade-${uid})`} stroke-width="4" stroke-linecap="round" />
      <path d="M72 95 C56 68 88 48 110 58 C134 68 156 40 132 20" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" />
      <Sparkles color={pal.glow} points={[[132, 20, 2.8], [76, 62, 2], [148, 56, 2.2]]} />
    </g>
  ),

  // 4. 御剑术：破空流光 · 飞剑化虹横穿云海双气环
  'sw-flying': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} />
      <CloudWisps color="#a8e6f0" opacity={0.42} />
      {/* 破空音爆双灵环 */}
      <ellipse cx="82" cy="72" rx="11" ry="28" transform="rotate(24 82 72)" fill="none" stroke={pal.accent} stroke-width="2" opacity="0.72" />
      <ellipse cx="122" cy="56" rx="14" ry="34" transform="rotate(24 122 56)" fill="none" stroke={pal.glow} stroke-width="2.2" opacity="0.85" />
      {/* 尾迹流虹 */}
      <polygon points="10,104 166,34 172,44 18,116" fill={`url(#blade-${uid})`} opacity="0.55" />
      <line x1="12" y1="108" x2="178" y2="36" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" />
      <OrnateSword x={156} y={46} angle={66} scale={1.15} bladeFill={`url(#blade-${uid})`} glowColor="#ffffff" />
      <Sparkles color="#ffffff" points={[[192, 30, 3], [116, 58, 2.2], [62, 84, 1.8]]} />
    </g>
  ),

  // 5. 惊雷刺：紫电螺旋锥一剑洞穿崩裂玄铁重盾
  'sw-thunder-pierce': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 被一剑贯穿崩裂的敌方玄铁盾牌 */}
      <path d="M126 22 L156 34 L148 72 L124 62 Z" fill="#231c33" stroke="#9e8ec2" stroke-width="1.8" transform="translate(8,-5) rotate(8 140 46)" />
      <path d="M122 68 L146 78 L130 112 L104 94 Z" fill="#1a1428" stroke="#9e8ec2" stroke-width="1.8" transform="translate(6,6) rotate(-9 125 90)" />
      {/* 贯穿全屏的紫白惊雷剑锥 */}
      <polygon points="14,96 198,34 146,66" fill={pal.main} opacity="0.45" />
      <OrnateSword x={118} y={62} angle={71} scale={1.28} bladeFill={`url(#blade-${uid})`} hiltColor="#ffd875" />
      {/* 螺旋雷弧 */}
      <path d="M26 92 L58 68 L70 84 L106 54 L118 70 L162 40 L172 52 L206 30" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round" />
      <path d="M44 98 L82 76 L96 52 L140 66 L188 34" fill="none" stroke={pal.accent} stroke-width="1.6" />
      <Sparkles color="#ffffff" points={[[136, 56, 3.4], [198, 32, 2.6], [92, 70, 2]]} />
    </g>
  ),

  // 6. 双燕分波：双燕剪水 · 两只玄金灵燕交叉掠波，双剑分浪
  'sw-twin-swallow': ({ uid, pal }) => (
    <g>
      {/* 碧波分浪底纹 */}
      <path d="M0 98 Q55 82 110 98 T220 96 L220 136 L0 136 Z" fill="#0d2c38" />
      <path d="M0 112 Q55 96 110 112 T220 110" fill="none" stroke="#7cd8e8" stroke-width="1.6" opacity="0.65" />
      {/* 交叉分波双剑虹 */}
      <path d="M18 106 Q92 38 194 28" fill="none" stroke={`url(#blade-${uid})`} stroke-width="5" stroke-linecap="round" opacity="0.82" />
      <path d="M24 34 Q108 46 196 104" fill="none" stroke="#8ef5e2" stroke-width="4" stroke-linecap="round" opacity="0.78" />
      {/* 左上灵燕剪影（展翅剪尾） */}
      <g transform="translate(154,36) rotate(-18)">
        <path d="M-24,4 Q-6,-14 18,-18 Q4,-2 0,4 Q6,10 20,20 Q-4,14 -24,4 Z" fill="#101c24" stroke={pal.glow} stroke-width="1.5" />
        <path d="M-22,4 L-38,-6 L-30,4 L-38,14 Z" fill={pal.main} />
        <circle cx="4" cy="2" r="1.8" fill="#ffd875" />
      </g>
      {/* 右下第二只灵燕 */}
      <g transform="translate(158,88) rotate(24) scale(0.9)">
        <path d="M-24,4 Q-6,-14 18,-18 Q4,-2 0,4 Q6,10 20,20 Q-4,14 -24,4 Z" fill="#101c24" stroke="#8ef5e2" stroke-width="1.5" />
        <path d="M-22,4 L-38,-6 L-30,4 L-38,14 Z" fill="#8ef5e2" />
      </g>
      <OrnateSword x={78} y={66} angle={58} scale={0.85} bladeFill={`url(#blade-${uid})`} />
      <OrnateSword x={88} y={64} angle={118} scale={0.82} bladeFill="#b8f7ff" />
      <Sparkles color="#ffffff" points={[[112, 56, 2.8], [182, 30, 2.2], [52, 96, 2]]} />
    </g>
  ),

  // 7. 青莲剑雨：天穹盛放青金莲台，倾泻十六道凌厉剑雨
  'sw-sword-rain': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} />
      {/* 穹顶青莲剑台 */}
      <g transform="translate(110,24)">
        <ellipse cx="0" cy="4" rx="44" ry="12" fill="#4fe3b8" opacity="0.22" />
        <path d="M0,-16 Q10,0 0,12 Q-10,0 0,-16 Z" fill="#a8ffdf" />
        <path d="M-20,-10 Q-4,-2 -2,12 Q-16,6 -20,-10 Z" fill="#5ee397" />
        <path d="M20,-10 Q4,-2 2,12 Q16,6 20,-10 Z" fill="#5ee397" />
        <path d="M-36,-2 Q-16,0 -6,12 Q-26,12 -36,-2 Z" fill={pal.main} opacity="0.88" />
        <path d="M36,-2 Q16,0 6,12 Q26,12 36,-2 Z" fill={pal.main} opacity="0.88" />
      </g>
      {/* 漫天倾盆青金剑雨 */}
      {[
        [34, 72], [56, 92], [76, 66], [94, 100], [112, 78],
        [132, 98], [152, 68], [174, 90], [192, 64], [44, 112], [164, 114],
      ].map(([sx, sy], idx) => (
        <g key={idx}>
          <line x1={sx + 14} y1={sy - 38} x2={sx - 8} y2={sy + 20} stroke={idx % 2 === 0 ? '#9effdf' : pal.glow} stroke-width="2.1" stroke-linecap="round" />
          <polygon points={`${sx - 10},${sy + 25} ${sx - 3},${sy + 12} ${sx - 9},${sy + 10}`} fill="#ffffff" />
        </g>
      ))}
      <OrnateSword x={108} y={78} angle={202} scale={0.95} bladeFill={`url(#blade-${uid})`} hiltColor="#7ef0c4" />
      <Sparkles color="#c8ffea" points={[[68, 86, 2.2], [142, 84, 2.4], [104, 112, 2.6]]} />
    </g>
  ),

  // 8. 听泉拆招：飞瀑奇松 · 寒玉剑斜架格挡，激起漫天晶莹泉珠反震
  'sw-parry-counter': ({ uid, pal }) => (
    <g>
      {/* 悬崖飞瀑 */}
      <path d="M0 16 L54 16 L68 136 L0 136 Z" fill="#0d2230" />
      <path d="M24 16 Q38 68 30 136 M36 16 Q50 72 44 136 M46 16 Q58 68 54 136" fill="none" stroke={pal.glow} stroke-width="3" opacity="0.55" />
      <path d="M54 108 Q128 96 220 116 L220 136 L54 136 Z" fill="#091d2b" />
      {/* 寒玉剑斜架拆招 */}
      <OrnateSword x={118} y={70} angle={38} scale={1.25} bladeFill={`url(#blade-${uid})`} hiltColor="#a8e8ff" />
      {/* 敌刃被卸开的火花弧线 */}
      <path d="M196 22 Q144 54 122 58 Q152 84 196 96" fill="none" stroke="#ffd599" stroke-width="2.6" stroke-linecap="round" />
      {/* 激溅泉珠水环 */}
      <circle cx="122" cy="58" r="20" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.8" />
      <circle cx="122" cy="58" r="34" fill="none" stroke={pal.main} stroke-width="1.1" stroke-dasharray="5 4" />
      <Sparkles color="#e0f8ff" points={[[122, 58, 3.6], [94, 42, 2.2], [154, 44, 2.2], [142, 82, 2]]} />
    </g>
  ),

  // 9. 雷引归鞘：紫金云纹剑鞘竖立中央，九天雷电如漏斗灌入鞘口化生双剑影
  'sw-thunder-sheath': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      <SacredWheel cx={110} cy={72} r={46} color={pal.main} glow={pal.glow} opacity={0.5} />
      {/* 左右化生的两柄虚影灵剑 */}
      <g opacity="0.62">
        <OrnateSword x={62} y={74} angle={-16} scale={0.88} bladeFill={pal.glow} hiltColor={pal.main} />
        <OrnateSword x={158} y={74} angle={16} scale={0.88} bladeFill={pal.glow} hiltColor={pal.main} />
      </g>
      {/* 中央紫金古剑鞘 */}
      <rect x="103" y="48" width="14" height="76" rx="4" fill="#1e1233" stroke="#ffd875" stroke-width="2" />
      <path d="M103 66 H117 M103 88 H117 M103 108 H117" stroke={pal.main} stroke-width="1.5" />
      <ellipse cx="110" cy="48" rx="11" ry="4" fill="#ffffff" stroke="#ffd875" stroke-width="1.5" />
      {/* 九霄紫电灌入鞘口 */}
      <path d="M44 4 L86 26 L76 34 L110 48" fill="none" stroke={pal.glow} stroke-width="2.8" />
      <path d="M178 4 L138 24 L148 34 L110 48" fill="none" stroke={pal.glow} stroke-width="2.8" />
      <path d="M110 0 L104 22 L116 28 L110 48" fill="none" stroke="#ffffff" stroke-width="3.2" />
      <Sparkles color="#ffd875" points={[[110, 46, 3.5], [62, 42, 2], [158, 42, 2]]} />
    </g>
  ),

  // 10. 万剑归宗：二十口金剑组成璀璨万剑轮盘朝中央帝剑朝拜汇聚
  'sw-myriad-return': ({ uid, pal }) => (
    <g>
      <circle cx="110" cy="68" r="56" fill={`url(#aura-${uid})`} />
      <SacredWheel cx={110} cy={68} r={50} color="#ffd875" glow="#ffffff" opacity={0.7} />
      {/* 外环十六口金色灵剑向心朝拜 */}
      {Array.from({ length: 16 }).map((_, i) => {
        const deg = i * 22.5;
        const rad = (deg * Math.PI) / 180;
        const x1 = 110 + Math.cos(rad) * 62;
        const y1 = 68 + Math.sin(rad) * 54;
        const x2 = 110 + Math.cos(rad) * 26;
        const y2 = 68 + Math.sin(rad) * 23;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 2 === 0 ? '#ffe699' : '#ffffff'} stroke-width={i % 2 === 0 ? '2.4' : '1.5'} stroke-linecap="round" />
            <circle cx={x1} cy={y1} r="1.8" fill="#ffd875" />
          </g>
        );
      })}
      {/* 中央至尊主剑擎天 */}
      <OrnateSword x={110} y={70} angle={0} scale={1.32} bladeFill={`url(#blade-${uid})`} hiltColor="#ffd875" glowColor="#ffffff" />
      <Sparkles color="#fff7cc" points={[[110, 16, 3.6], [56, 40, 2.4], [164, 40, 2.4], [64, 96, 2], [156, 96, 2]]} />
    </g>
  ),

  // 11. 斩天拔剑术：血蚀黑日被一剑斜劈两半，苍穹裂开雷霆深渊
  'sw-heaven-cleave': ({ uid, pal }) => (
    <g>
      {/* 被一剑斩成错位两半的血蚀日轮 */}
      <g transform="translate(-5,-3)">
        <path d="M84 48 A26 26 0 0 1 132 28 L84 48 Z" fill="#12051a" stroke="#ff5978" stroke-width="2.4" />
      </g>
      <g transform="translate(6,4)">
        <path d="M88 52 L136 32 A26 26 0 0 1 88 52 Z" fill="#12051a" stroke="#ff5978" stroke-width="2.4" />
      </g>
      {/* 撕裂苍穹的紫白拔剑次元裂缝 */}
      <polygon points="0,118 220,12 220,26 0,130" fill="#d9b3ff" opacity="0.38" />
      <polygon points="0,122 220,16 220,22 0,126" fill="#ffffff" />
      {/* 左下燃血拔剑鞘口与迸发雷弧 */}
      <rect x="14" y="96" width="56" height="9" rx="3" transform="rotate(-25 42 100)" fill="#2a0a16" stroke="#ff6b88" stroke-width="1.6" />
      <path d="M58 92 L98 62 L106 74 L154 38 L162 48 L212 16" fill="none" stroke={pal.accent} stroke-width="2.2" />
      <Sparkles color="#ffffff" points={[[68, 90, 3.8], [134, 56, 3.2], [190, 28, 2.8]]} />
    </g>
  ),

  // 12. 大庚剑阵：八门庚金巨剑立地成坛，金芒阵线纵横交织
  'sw-sword-formation': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} />
      {/* 透视八角剑坛地盘 */}
      <ellipse cx="110" cy="102" rx="78" ry="22" fill="rgba(236, 205, 130, 0.14)" stroke={pal.main} stroke-width="1.8" />
      <ellipse cx="110" cy="102" rx="54" ry="14" fill="none" stroke={pal.glow} stroke-width="1.1" stroke-dasharray="5 3" />
      {/* 纵横激光阵丝 */}
      <path d="M42 98 L178 98 M64 88 L156 114 M64 114 L156 88" stroke="#fff3c4" stroke-width="1.2" opacity="0.78" />
      {/* 八口镇阵古剑环绕林立 */}
      {[42, 66, 92, 128, 154, 178].map((sx, idx) => (
        <OrnateSword
          key={idx}
          x={sx}
          y={idx === 2 || idx === 3 ? 66 : 74}
          angle={180}
          scale={idx === 2 || idx === 3 ? 0.92 : 0.76}
          bladeFill={`url(#blade-${uid})`}
        />
      ))}
      <OrnateSword x={110} y={56} angle={180} scale={1.18} bladeFill="#ffffff" hiltColor="#ffd875" />
      <Sparkles color="#ffeaa0" points={[[110, 96, 3], [42, 98, 2], [178, 98, 2]]} />
    </g>
  ),

  // 13. 止水剑罡：平湖冷月 · 水镜倒映寒剑，激起层层水镜罡波反弹金针
  'sw-mirror-counter': ({ uid, pal }) => (
    <g>
      {/* 上下对称明镜湖面 */}
      <rect x="0" y="74" width="220" height="62" fill="#071a29" opacity="0.9" />
      <line x1="0" y1="74" x2="220" y2="74" stroke={pal.glow} stroke-width="1.5" opacity="0.75" />
      {/* 水面涟漪同心椭圆 */}
      <ellipse cx="110" cy="74" rx="34" ry="8" fill="none" stroke="#ffffff" stroke-width="1.6" />
      <ellipse cx="110" cy="74" rx="64" ry="15" fill="none" stroke={pal.main} stroke-width="1.3" opacity="0.8" />
      <ellipse cx="110" cy="74" rx="92" ry="22" fill="none" stroke={pal.accent} stroke-width="1" stroke-dasharray="6 4" opacity="0.6" />
      {/* 竖立寒水古剑与水中倒影 */}
      <OrnateSword x={110} y={44} angle={180} scale={0.95} bladeFill={`url(#blade-${uid})`} hiltColor="#b8ecff" />
      <g opacity="0.38" transform="translate(0,148) scale(1,-1)">
        <OrnateSword x={110} y={44} angle={180} scale={0.95} bladeFill={pal.main} hiltColor={pal.glow} />
      </g>
      {/* 水镜反震飞散的剑芒 */}
      <path d="M74 62 L34 26 M146 62 L186 26 M68 70 L24 54 M152 70 L196 54" stroke="#d4f6ff" stroke-width="2" stroke-linecap="round" />
      <Sparkles color="#ffffff" points={[[110, 74, 3.2], [44, 34, 2], [176, 34, 2]]} />
    </g>
  ),

  // 14. 逆鳞反剑诀：紫电龙鳞逆竖，四周迸射十二道反击雷剑风暴
  'sw-counter-storm': ({ uid, pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color={pal.main} glow={pal.accent} opacity={0.6} />
      {/* 中央紫金逆鳞纹盾核 */}
      <g transform="translate(110,68)">
        <path d="M0,-28 L24,-10 L18,22 L0,32 L-18,22 L-24,-10 Z" fill="#23123b" stroke="#ffd875" stroke-width="2.2" />
        <path d="M-14,-6 Q0,-20 14,-6 M-16,6 Q0,-8 16,6 M-10,18 Q0,6 10,18" fill="none" stroke={pal.glow} stroke-width="1.8" />
      </g>
      {/* 四周迸射的反击雷剑与电弧 */}
      {[-145, -115, -65, -35, 35, 65, 115, 145].map((ang, idx) => (
        <OrnateSword
          key={idx}
          x={110 + Math.sin((ang * Math.PI) / 180) * 58}
          y={68 - Math.cos((ang * Math.PI) / 180) * 44}
          angle={ang}
          scale={0.64}
          bladeFill={`url(#blade-${uid})`}
          hiltColor="#ffd875"
        />
      ))}
      <path d="M22 24 L68 50 M198 24 L152 50 M26 112 L70 86 M194 112 L150 86" stroke="#ffffff" stroke-width="1.8" />
      <Sparkles color="#ffd875" points={[[110, 68, 3], [48, 34, 2.2], [172, 34, 2.2]]} />
    </g>
  ),

  // 15. 太白诛仙剑：九霄紫金雷涡垂落擎天太白仙剑，四枚古剑印环侍
  'sw-x-zhuxian': ({ uid, pal }) => (
    <g>
      {/* 穹顶太白雷云漩涡 */}
      <ellipse cx="110" cy="18" rx="88" ry="20" fill="#3a1f66" opacity="0.72" />
      <ellipse cx="110" cy="18" rx="52" ry="11" fill="#ffd875" opacity="0.45" />
      <InkMountains pal={pal} variant={1} />
      {/* 擎天诛仙巨剑 */}
      <polygon points="110,126 96,20 124,20" fill={`url(#blade-${uid})`} />
      <polygon points="110,126 103,20 110,20" fill="#ffffff" opacity="0.9" />
      <path d="M80 24 L140 24 L128 32 L92 32 Z" fill="#ffd875" />
      {/* 缠绕巨剑的紫金雷龙 */}
      <path d="M90 28 L128 48 L92 70 L126 92 L104 116" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linejoin="round" />
      <path d="M130 30 L92 52 L128 76 L96 100" fill="none" stroke="#ffd875" stroke-width="1.8" />
      {/* 左右四枚诛仙剑符 */}
      {[[52, 48], [168, 48], [62, 88], [158, 88]].map(([cx, cy], idx) => (
        <g key={idx} transform={`translate(${cx},${cy})`}>
          <rect x="-8" y="-12" width="16" height="24" rx="2" fill="#24133d" stroke="#ffd875" stroke-width="1.3" />
          <line x1="0" y1="-7" x2="0" y2="7" stroke={pal.glow} stroke-width="1.6" />
        </g>
      ))}
      <Sparkles color="#ffffff" points={[[110, 118, 3.8], [52, 48, 2.2], [168, 48, 2.2]]} />
    </g>
  ),

  // 16. 一线天拔剑：极夜玄墨峡谷被一道水平纯白金芒瞬间横断，残叶一分为二
  'sw-flash-draw': ({ pal }) => (
    <g>
      <rect x="0" y="0" width="220" height="136" fill="#070d12" opacity="0.65" />
      {/* 两侧陡峭峡谷暗影 */}
      <polygon points="0,0 72,0 44,136 0,136" fill="#0c1720" />
      <polygon points="220,0 156,0 182,136 220,136" fill="#0c1720" />
      {/* 一线天水平拔剑极光 */}
      <rect x="0" y="63" width="220" height="10" fill={pal.main} opacity="0.32" />
      <line x1="0" y1="68" x2="220" y2="68" stroke="#ffffff" stroke-width="3.2" />
      <line x1="20" y1="65" x2="200" y2="71" stroke={pal.glow} stroke-width="1.2" />
      {/* 拔剑交汇寒星 */}
      <path d="M148 40 L152 68 L148 96 M122 68 L182 68" stroke="#ffffff" stroke-width="2" />
      {/* 被一剑斩成上下两截的金竹叶 */}
      <path d="M84 52 Q96 48 102 60 Z" fill="#ffd875" />
      <path d="M88 75 Q100 73 106 84 Z" fill="#ffd875" />
      <Sparkles color="#ffffff" points={[[150, 68, 4], [94, 68, 2.2]]} />
    </g>
  ),

  // 17. 青元 · 大庚剑阵：韩立七十二口青竹蜂云剑结成翠金莲华剑域，金雷交织
  'sw-dageng-sword-array': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="58" fill="#4fe39b" opacity="0.16" />
      <SacredWheel cx={110} cy={68} r={52} color="#ffd875" glow="#8effbe" opacity={0.78} />
      <SacredWheel cx={110} cy={68} r={34} color="#5ee397" glow="#ffd875" opacity={0.72} />
      {/* 双圈二十四口青竹蜂云飞剑阵列 */}
      {Array.from({ length: 12 }).map((_, i) => {
        const rad = (i * 30 * Math.PI) / 180;
        const x1 = 110 + Math.cos(rad) * 56;
        const y1 = 68 + Math.sin(rad) * 48;
        const x2 = 110 + Math.cos(rad) * 32;
        const y2 = 68 + Math.sin(rad) * 28;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7ef5b5" stroke-width="2.5" stroke-linecap="round" />
            <line x1={x1} y1={y1} x2={110 + Math.cos(rad + 0.52) * 56} y2={68 + Math.sin(rad + 0.52) * 48} stroke="#ffd875" stroke-width="0.9" opacity="0.7" />
          </g>
        );
      })}
      {/* 中央本命青竹金雷主剑 */}
      <OrnateSword x={110} y={70} angle={0} scale={1.26} bladeFill="#9effc8" hiltColor="#ffd875" glowColor="#ffffff" />
      {/* 辟邪神雷金丝 */}
      <path d="M58 34 L88 54 L80 68 L110 68 L138 50 L166 36" fill="none" stroke="#ffe588" stroke-width="1.8" />
      <Sparkles color="#ffe899" points={[[110, 18, 3.4], [54, 68, 2.5], [166, 68, 2.5], [110, 118, 2.6]]} />
    </g>
  ),

  // 77. 藏锋归鞘：古剑缓缓敛入鎏金云鞘，鞘身骤亮双环倍增金芒
  'sw-sheath-meditate': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} />
      <SacredWheel cx={110} cy={68} r={48} color="#ffd875" glow="#ffffff" opacity={0.72} />
      <circle cx="110" cy="68" r="32" fill="none" stroke={pal.glow} stroke-width="2" stroke-dasharray="10 4" />
      <rect x="46" y="63" width="88" height="10" rx="4" fill="#1b2d36" stroke="#ffd875" stroke-width="2" />
      <OrnateSword x={148} y={68} angle={-90} scale={1.08} bladeFill={`url(#blade-${uid})`} hiltColor="#ffd875" />
      <Sparkles color="#fff6cc" points={[[134, 68, 3.8], [76, 40, 2.4], [144, 96, 2.4]]} />
    </g>
  ),

  // 78. 子母蜂云刺：一柄青金母剑居中破空，四周分化八口纤细子剑连珠攒射
  'sw-bamboo-swarm': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {[
        [34, 42], [46, 86], [64, 30], [72, 104],
        [92, 24], [104, 112], [128, 30], [138, 102],
      ].map(([sx, sy], idx) => (
        <line key={idx} x1={sx} y1={sy} x2={sx + 48} y2={sy - 14} stroke="#8effc8" stroke-width="2" stroke-linecap="round" />
      ))}
      <OrnateSword x={128} y={64} angle={72} scale={1.26} bladeFill={`url(#blade-${uid})`} hiltColor="#ffd875" />
      <Sparkles color="#ffffff" points={[[186, 44, 3.4], [148, 32, 2.2], [156, 88, 2.2]]} />
    </g>
  ),

  // 79. 玄铁重剑诀：大巧不工的无锋玄铁阔剑镇压千钧，剑意金焰冲霄
  'sw-heavy-colossus': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      <ellipse cx="110" cy="112" rx="76" ry="14" fill="none" stroke="#ffd875" stroke-width="2.2" />
      <polygon points="94,26 126,26 130,104 110,116 90,104" fill="#261f18" stroke="#ffd875" stroke-width="2.4" />
      <line x1="110" y1="28" x2="110" y2="108" stroke={pal.glow} stroke-width="2.4" />
      <rect x="78" y="20" width="64" height="8" rx="3" fill="#cfa263" />
      <rect x="105" y="4" width="10" height="16" rx="2" fill="#593d22" stroke="#ffd875" stroke-width="1.2" />
      <Sparkles color="#fff3b8" points={[[110, 112, 3.8], [66, 98, 2.4], [154, 98, 2.4]]} />
    </g>
  ),

  // 80. 天罡反剑域：冰蓝八卦水镜大阵悬浮，四周十二口反击冰剑齐指苍穹
  'sw-reflect-domain': ({ uid, pal }) => (
    <g>
      <SacredWheel cx={110} cy={72} r={52} color={pal.main} glow="#ffffff" opacity={0.8} />
      <ellipse cx="110" cy="94" rx="74" ry="20" fill="rgba(102, 199, 255, 0.2)" stroke="#ffffff" stroke-width="1.8" />
      {[-50, -25, 0, 25, 50].map((ang, idx) => (
        <OrnateSword
          key={idx}
          x={110 + ang * 1.15}
          y={68 - Math.cos((ang * Math.PI) / 180) * 14}
          angle={ang * 0.5}
          scale={0.84}
          bladeFill={`url(#blade-${uid})`}
          hiltColor="#b8ecff"
        />
      ))}
      <Sparkles color="#ffffff" points={[[110, 24, 3.4], [54, 58, 2.4], [166, 58, 2.4]]} />
    </g>
  ),
};
