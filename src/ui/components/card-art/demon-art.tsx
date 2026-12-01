import {
  type CardSceneRenderer,
  InkMountains,
  OrnateSword,
  SacredWheel,
  Sparkles,
} from './palettes';

export const DEMON_CARD_SCENES: Record<string, CardSceneRenderer> = {
  // 18. 幽冥煞爪：暗夜血雾中五道森森赤黑魔爪撕裂长空
  'dm-claw': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 四道撕裂虚空的赤煞爪痕 */}
      {[
        'M26 24 Q96 52 192 98',
        'M18 44 Q92 70 184 114',
        'M40 12 Q112 40 202 82',
        'M58 6 Q126 30 208 64',
      ].map((d, idx) => (
        <g key={idx}>
          <path d={d} fill="none" stroke={pal.main} stroke-width="7" stroke-linecap="round" opacity="0.35" />
          <path d={d} fill="none" stroke={`url(#blade-${uid})`} stroke-width="3" stroke-linecap="round" />
          <path d={d} fill="none" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" opacity="0.85" />
        </g>
      ))}
      {/* 左上探出的黑鳞魔爪指尖 */}
      <path d="M8 10 L36 28 L24 30 Z M4 28 L30 46 L18 48 Z M22 4 L52 18 L40 22 Z" fill="#17050c" stroke={pal.glow} stroke-width="1.2" />
      <Sparkles color={pal.glow} points={[[116, 60, 2.6], [168, 86, 2.4], [74, 42, 2]]} />
    </g>
  ),

  // 19. 血煞护体：重瓣血莲魔罡包裹周身，赤玉血珠环绕护主
  'dm-blood-shield': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} />
      <SacredWheel cx={110} cy={72} r={48} color={pal.main} glow={pal.glow} opacity={0.45} />
      {/* 血莲护体穹罩 */}
      <path d="M110 18 C148 34 158 76 110 118 C62 76 72 34 110 18 Z" fill={`url(#aura-${uid})`} stroke={pal.glow} stroke-width="2" />
      <path d="M74 44 C64 78 82 104 110 118 C92 92 92 60 110 30 Z" fill={pal.main} opacity="0.45" />
      <path d="M146 44 C156 78 138 104 110 118 C128 92 128 60 110 30 Z" fill={pal.main} opacity="0.45" />
      {/* 环绕血魄念珠 */}
      {[[54, 68], [72, 34], [148, 34], [166, 68], [78, 104], [142, 104]].map(([bx, by], idx) => (
        <g key={idx}>
          <circle cx={bx} cy={by} r="5.5" fill="#4a0918" stroke={pal.glow} stroke-width="1.4" />
          <circle cx={bx - 1.5} cy={by - 1.5} r="1.6" fill="#ffffff" />
        </g>
      ))}
      <Sparkles color={pal.glow} points={[[110, 22, 2.6], [110, 68, 3]]} />
    </g>
  ),

  // 20. 燃血魔印：赤金燃血掌心咒印，精血升腾化作湛蓝真元灵珠
  'dm-burn-life': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={72} r={46} color={pal.main} glow="#ffbe73" opacity={0.58} />
      {/* 血焰底座 */}
      <path d="M62 118 Q84 72 78 44 Q98 76 110 26 Q124 76 142 44 Q136 72 158 118 Z" fill={pal.main} opacity="0.42" />
      {/* 魔道血掌咒印 */}
      <polygon points="110,30 140,86 80,86" fill="none" stroke={pal.glow} stroke-width="2" />
      <polygon points="110,104 140,48 80,48" fill="none" stroke="#ff9652" stroke-width="1.8" />
      <circle cx="110" cy="68" r="14" fill="#290610" stroke={pal.glow} stroke-width="2" />
      <path d="M110 58 Q118 68 110 78 Q102 68 110 58 Z" fill="#ff4d6d" />
      {/* 升腾转化的两枚真元灵珠 */}
      <circle cx="62" cy="34" r="7" fill="#5ec8ff" stroke="#ffffff" stroke-width="1.5" />
      <circle cx="158" cy="34" r="7" fill="#5ec8ff" stroke="#ffffff" stroke-width="1.5" />
      <Sparkles color="#ffe0a3" points={[[110, 22, 2.8], [62, 34, 2.2], [158, 34, 2.2]]} />
    </g>
  ),

  // 21. 噬心魔火：九幽赤金魔龙炎爪盘绕，烈焰洞穿琉璃道心
  'dm-devour-heart': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      <SacredWheel cx={110} cy={68} r={46} color={pal.main} glow="#ffbe73" opacity={0.45} />
      {/* 熊熊盘旋的三重噬心魔焰火舌 */}
      <path d="M46 114 C38 72 64 36 86 18 C78 46 96 50 110 14 C124 50 142 46 134 18 C156 36 182 72 174 114 Q142 96 110 118 Q78 96 46 114 Z" fill={pal.main} opacity="0.72" />
      <path d="M68 110 C64 76 86 52 110 28 C134 52 156 76 152 110 Z" fill="#ff9e44" opacity="0.75" />
      {/* 中央被黑炎魔棘缠绕贯透的赤晶道心 */}
      <path d="M110 94 C82 76 78 48 96 42 C104 40 110 48 110 52 C110 48 116 40 124 42 C142 48 138 76 110 94 Z" fill="#2b0610" stroke="#fff0b8" stroke-width="2.2" />
      <path d="M70 86 L154 44" stroke={`url(#blade-${uid})`} stroke-width="4.5" stroke-linecap="round" />
      <path d="M70 86 L154 44" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
      <Sparkles color="#fff3b8" points={[[110, 66, 3.8], [86, 26, 2.4], [134, 26, 2.4], [156, 44, 2.6]]} />
    </g>
  ),

  // 22. 夺元魔镰：黑曜赤血巨镰横扫，收割苍青魂魄化为红玉寿元
  'dm-soul-reap': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} />
      {/* 镰刃挥砍残影 */}
      <path d="M36 96 C48 24 148 10 198 54 C146 34 78 48 56 108 Z" fill={`url(#blade-${uid})`} opacity="0.92" />
      <path d="M54 34 C108 14 164 22 198 54" fill="none" stroke="#ffffff" stroke-width="2.4" />
      {/* 黑铁长柄与魔瞳镰首 */}
      <line x1="34" y1="122" x2="146" y2="26" stroke="#c89e7e" stroke-width="4" stroke-linecap="round" />
      <circle cx="134" cy="36" r="7" fill="#1f050d" stroke={pal.glow} stroke-width="1.6" />
      <circle cx="134" cy="36" r="2.8" fill="#ff3b5c" />
      {/* 被收割回流的青魂与血珠 */}
      <path d="M172 78 Q144 96 114 82 T68 94" fill="none" stroke="#7ef0d4" stroke-width="2.2" stroke-dasharray="5 3" />
      <circle cx="172" cy="78" r="5" fill="#7ef0d4" />
      <circle cx="96" cy="86" r="5.5" fill="#ff4d6d" stroke="#ffd6de" stroke-width="1.2" />
      <Sparkles color={pal.glow} points={[[186, 48, 2.8], [96, 86, 2.2]]} />
    </g>
  ),

  // 23. 血海滔天：赤红血月悬空，万丈沸腾血浪翻卷魔影
  'dm-blood-sea': ({ pal }) => (
    <g>
      {/* 诡谲血月 */}
      <circle cx="158" cy="34" r="24" fill="#ff2e55" opacity="0.32" />
      <circle cx="158" cy="34" r="16" fill="#ff5978" stroke="#ffd1da" stroke-width="1.4" />
      {/* 三重惊涛骇浪 */}
      <path d="M0 78 C38 32 88 26 118 52 C92 48 78 66 96 82 C136 58 176 54 220 76 L220 136 L0 136 Z" fill="#6b0f24" stroke={pal.main} stroke-width="2" />
      <path d="M0 100 C46 68 98 72 138 96 C168 80 196 82 220 98 L220 136 L0 136 Z" fill="#3d0714" stroke={pal.glow} stroke-width="1.5" />
      {/* 浪尖白骨血沫与低语魔眼 */}
      <path d="M58 40 Q88 26 118 52" fill="none" stroke="#ffd4dc" stroke-width="2.6" stroke-linecap="round" />
      <ellipse cx="52" cy="96" rx="7" ry="3" fill="#ff9eb0" />
      <ellipse cx="168" cy="108" rx="7" ry="3" fill="#ff9eb0" />
      <Sparkles color="#ffc2d1" points={[[118, 52, 2.8], [84, 38, 2.2], [182, 74, 2]]} />
    </g>
  ),

  // 24. 炼魔成劫：赤火魔漩碾碎紫色心魔鬼面，凝聚一杆破甲劫火神矛
  'dm-feast-demon': ({ uid, pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color="#c96bff" glow={pal.glow} opacity={0.55} />
      {/* 被碾碎吸入的三张紫色心魔残面 */}
      {[[54, 44], [166, 46], [62, 98]].map(([mx, my], idx) => (
        <g key={idx} transform={`translate(${mx},${my}) rotate(${idx * 24 - 18})`} opacity="0.82">
          <ellipse cx="0" cy="0" rx="13" ry="9" fill="#260c33" stroke="#d18cff" stroke-width="1.4" />
          <circle cx="-4" cy="-1" r="2" fill="#ff5978" />
          <circle cx="4" cy="-1" r="2" fill="#ff5978" />
        </g>
      ))}
      {/* 炼化轰出的劫火破甲长矛 */}
      <polygon points="34,112 194,24 176,46 44,118" fill={`url(#blade-${uid})`} />
      <line x1="38" y1="115" x2="194" y2="24" stroke="#ffffff" stroke-width="2.4" />
      <Sparkles color="#ffe0a3" points={[[188, 28, 3.6], [116, 68, 3], [78, 88, 2]]} />
    </g>
  ),

  // 25. 白骨魔铠：森白龙骨胸甲与倒刺肩铠在冥火中合拢护身
  'dm-bone-armor': ({ pal }) => (
    <g>
      <circle cx="110" cy="70" r="46" fill={pal.main} opacity="0.24" />
      {/* 左右倒刺白骨肩甲 */}
      <path d="M34 48 L78 34 L72 64 L44 72 L24 58 Z" fill="#e8dfd1" stroke="#59473e" stroke-width="1.6" />
      <path d="M186 48 L142 34 L148 64 L176 72 L196 58 Z" fill="#e8dfd1" stroke="#59473e" stroke-width="1.6" />
      {/* 中央脊柱与四对合拢骨肋 */}
      <rect x="105" y="28" width="10" height="84" rx="4" fill="#f2eadc" stroke="#4a3933" stroke-width="1.4" />
      {[44, 62, 80, 98].map((ry, idx) => (
        <g key={idx} fill="none" stroke="#f2eadc" stroke-width="5.5" stroke-linecap="round">
          <path d={`M106 ${ry} Q74 ${ry - 4} 68 ${ry + 12}`} />
          <path d={`M114 ${ry} Q146 ${ry - 4} 152 ${ry + 12}`} />
        </g>
      ))}
      {/* 铠中心赤红魔核 */}
      <polygon points="110,54 120,68 110,82 100,68" fill="#ff3358" stroke="#ffffff" stroke-width="1.4" />
      <Sparkles color={pal.glow} points={[[110, 68, 3], [42, 42, 2], [178, 42, 2]]} />
    </g>
  ),

  // 26. 枯荣吸元诀：右枯骨朽木、左繁花碧枝，抽取生机精元虹吸而归
  'dm-siphon-years': ({ pal }) => (
    <g>
      {/* 右侧枯死古木与灰败裂土 */}
      <path d="M168 128 L164 68 L144 40 M164 74 L190 46 M166 56 L178 26" fill="none" stroke="#6e6259" stroke-width="4.5" stroke-linecap="round" />
      {/* 左侧得道滋养的血翠虬枝 */}
      <path d="M56 128 Q62 82 48 48 M58 84 Q80 62 76 34 M52 64 Q32 46 34 26" fill="none" stroke="#3da872" stroke-width="5" stroke-linecap="round" />
      <circle cx="48" cy="42" r="12" fill="#5ee397" opacity="0.65" />
      <circle cx="76" cy="34" r="10" fill="#ff5978" opacity="0.75" />
      <circle cx="34" cy="28" r="9" fill="#5ee397" opacity="0.7" />
      {/* 横跨左右的虹吸生机灵流 */}
      <path d="M172 52 C138 26 98 96 58 52" fill="none" stroke="#8effbe" stroke-width="3.2" stroke-linecap="round" />
      <path d="M166 76 C132 54 96 112 58 72" fill="none" stroke="#ff6b88" stroke-width="2.4" stroke-dasharray="6 3" />
      <Sparkles color="#c8ffdf" points={[[58, 52, 3], [114, 64, 2.4], [76, 34, 2.2]]} />
    </g>
  ),

  // 27. 太古天魔解体：双角六翼天魔真身崩裂化作毁天灭地赤黑超新星
  'dm-annihilation': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="58" fill={pal.main} opacity="0.35" />
      <circle cx="110" cy="68" r="36" fill="#ffffff" opacity="0.88" />
      {/* 十二道崩裂毁灭冲击射线 */}
      {Array.from({ length: 12 }).map((_, i) => {
        const rad = (i * 30 * Math.PI) / 180;
        return (
          <polygon
            key={i}
            points={`110,68 ${110 + Math.cos(rad - 0.08) * 108},${68 + Math.sin(rad - 0.08) * 82} ${110 + Math.cos(rad + 0.08) * 108},${68 + Math.sin(rad + 0.08) * 82}`}
            fill={i % 2 === 0 ? pal.main : '#ffbe73'}
            opacity="0.62"
          />
        );
      })}
      {/* 寸寸碎裂的双角天魔剪影 */}
      <path d="M92 22 L102 44 L118 44 L128 22 L124 48 L158 32 L134 68 L164 88 L124 84 L118 118 L102 118 L96 84 L56 88 L86 68 L62 32 L96 48 Z" fill="#17040a" stroke="#fff0b8" stroke-width="1.8" />
      {/* 躯体内部炸开的金红裂痕 */}
      <path d="M98 48 L114 68 L102 92 M86 68 L134 68" stroke="#ffffff" stroke-width="2.4" />
      <Sparkles color="#ffffff" points={[[110, 68, 4.5], [64, 38, 2.6], [156, 38, 2.6]]} />
    </g>
  ),

  // 28. 九幽煞阵：地渊六芒血祭魔坛喷涌赤火与碧绿尸毒火柱
  'dm-hell-furnace': ({ pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 透视九幽六芒祭坛 */}
      <ellipse cx="110" cy="104" rx="76" ry="20" fill="#260810" stroke={pal.main} stroke-width="2" />
      <polygon points="52,104 138,88 138,120" fill="none" stroke={pal.glow} stroke-width="1.4" />
      <polygon points="168,104 82,88 82,120" fill="none" stroke="#6ee09a" stroke-width="1.4" />
      {/* 三道冲天煞火毒柱 */}
      <path d="M96 104 Q92 52 110 14 Q128 52 124 104 Z" fill={pal.main} opacity="0.85" />
      <path d="M104 104 Q104 60 110 26 Q116 60 116 104 Z" fill="#ffe299" />
      <path d="M56 104 Q54 68 64 42 Q74 68 72 104 Z" fill="#5ee397" opacity="0.75" />
      <path d="M148 104 Q146 68 156 42 Q166 68 164 104 Z" fill="#5ee397" opacity="0.75" />
      <Sparkles color="#7ef0ae" points={[[64, 40, 2.4], [156, 40, 2.4], [110, 18, 3]]} />
    </g>
  ),

  // 29. 血祭化灵：青铜血爵之上，一页玉简焚作红莲血灰，化生双团真元
  'dm-blood-sacrifice': ({ pal }) => (
    <g>
      <InkMountains pal={pal} />
      {/* 古朴三足血爵杯 */}
      <path d="M78 86 Q110 112 142 86 L130 114 L90 114 Z" fill="#3a1620" stroke="#dfa960" stroke-width="1.8" />
      <line x1="94" y1="114" x2="88" y2="128" stroke="#dfa960" stroke-width="2.2" />
      <line x1="126" y1="114" x2="132" y2="128" stroke="#dfa960" stroke-width="2.2" />
      {/* 半空焚毁化灰的符牌 */}
      <g transform="translate(110,54) rotate(-14)">
        <rect x="-18" y="-26" width="36" height="48" rx="4" fill="#2a1019" stroke={pal.glow} stroke-width="1.6" stroke-dasharray="18 4" />
        <path d="M-10,-10 L10,10 M10,-10 L-10,10" stroke={pal.main} stroke-width="2" />
      </g>
      {/* 化生的两团澄澈真元灵火 */}
      <circle cx="56" cy="48" r="10" fill="#63ccff" opacity="0.85" />
      <circle cx="56" cy="48" r="5" fill="#ffffff" />
      <circle cx="164" cy="48" r="10" fill="#63ccff" opacity="0.85" />
      <circle cx="164" cy="48" r="5" fill="#ffffff" />
      <Sparkles color={pal.glow} points={[[110, 32, 2.6], [56, 48, 2.4], [164, 48, 2.4]]} />
    </g>
  ),

  // 30. 焚骨魔刃：弯月白骨龙牙魔刀裹挟赤金业火怒斩而下
  'dm-ash-strike': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      {/* 狂暴赤焰刀弧 */}
      <path d="M18 96 C62 18 148 8 202 52 C146 32 82 48 44 114 Z" fill="#ff542e" opacity="0.52" />
      {/* 弯弧龙牙焚骨魔刀主体 */}
      <path d="M46 106 C76 46 138 24 192 38 C154 54 112 74 62 114 Z" fill={`url(#blade-${uid})`} stroke="#fff2bd" stroke-width="1.8" />
      <path d="M88 64 L82 48 L98 54 L96 38 L114 46 L116 30 L132 38" fill="#f5ede2" stroke="#592218" stroke-width="1" />
      {/* 白骨刀镡与长柄 */}
      <ellipse cx="56" cy="108" rx="12" ry="5" transform="rotate(-38 56 108)" fill="#f2e8da" stroke="#ff825c" stroke-width="1.4" />
      <line x1="54" y1="109" x2="28" y2="128" stroke="#c79e7a" stroke-width="4.5" stroke-linecap="round" />
      <Sparkles color="#fff0b8" points={[[186, 40, 3.6], [134, 48, 2.8], [94, 72, 2.4]]} />
    </g>
  ),

  // 31. 万魔朝宗：魔渊绝巅之上万千赤瞳魔影俯首，汇聚一道通天魔主剑柱
  'dm-myriad-demons': ({ uid, pal }) => (
    <g>
      {/* 冲天万魔煞气光柱 */}
      <rect x="92" y="0" width="36" height="136" fill={pal.main} opacity="0.32" />
      <rect x="102" y="0" width="16" height="136" fill={`url(#blade-${uid})`} opacity="0.85" />
      {/* 绝巅魔坛与两侧朝拜群魔剪影 */}
      <polygon points="74,136 110,74 146,136" fill="#14040a" stroke={pal.main} stroke-width="1.5" />
      <path d="M0 136 L22 96 L42 112 L58 88 L76 136 Z" fill="#1d0710" />
      <path d="M220 136 L198 96 L178 112 L162 88 L144 136 Z" fill="#1d0710" />
      {/* 群魔猩红双瞳 */}
      {[[22, 106], [56, 98], [40, 120], [196, 106], [164, 98], [180, 120]].map(([ex, ey], idx) => (
        <g key={idx} fill="#ff3b5c">
          <circle cx={ex - 3} cy={ey} r="1.6" />
          <circle cx={ex + 3} cy={ey} r="1.6" />
        </g>
      ))}
      <OrnateSword x={110} y={48} angle={0} scale={1.15} bladeFill="#ffffff" hiltColor="#ff8da6" />
      <Sparkles color={pal.glow} points={[[110, 22, 3.6], [82, 54, 2], [138, 54, 2]]} />
    </g>
  ),

  // 32. 逆天燃血咒：展开的禁忌血帛古卷，赤金锁链与反伤荆棘盘绕
  'dm-life-pact': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color={pal.main} glow={pal.glow} opacity={0.5} />
      {/* 展开的血玉咒卷 */}
      <rect x="68" y="24" width="84" height="88" rx="4" fill="#2b0913" stroke="#ffb875" stroke-width="2" />
      <rect x="60" y="20" width="100" height="7" rx="3" fill="#cfa263" />
      <rect x="60" y="109" width="100" height="7" rx="3" fill="#cfa263" />
      {/* 卷面朱砂血咒篆纹 */}
      <path d="M110 36 V98 M92 48 H128 M88 68 H132 M94 88 L126 88" stroke={pal.glow} stroke-width="2.2" stroke-linecap="round" />
      {/* 交叉锁魂反震赤链 */}
      <path d="M24 34 L196 102 M24 102 L196 34" stroke={pal.main} stroke-width="3" stroke-dasharray="7 4" />
      <Sparkles color="#ffe0a3" points={[[110, 68, 3.2], [44, 42, 2], [176, 42, 2]]} />
    </g>
  ),

  // 33. 玄天斩灵血剑：混沌万灵榜第一 · 虬结黑木血藤古剑劈开星河血缝
  'dm-xuantian-slash': ({ pal }) => (
    <g>
      {/* 碎裂星空背景 */}
      <Sparkles color="#ffffff" points={[[32, 24, 1.5], [76, 18, 1.4], [184, 22, 1.6], [196, 84, 1.4], [28, 96, 1.5]]} />
      {/* 被玄天剑劈开的猩红空间裂缝 */}
      <polygon points="18,120 96,58 204,14 134,78" fill="#ff1e4d" opacity="0.45" />
      <path d="M18 120 L98 62 L204 14" fill="none" stroke="#ffffff" stroke-width="2.8" />
      {/* 虬结古木血纹玄天残剑 */}
      <g transform="translate(112,68) rotate(54)">
        <path d="M0,-62 C7,-32 5,4 6,26 L-6,26 C-5,4 -7,-32 0,-62 Z" fill="#1c080f" stroke="#ff4d6d" stroke-width="2" />
        {/* 剑身血色灵根脉络 */}
        <path d="M0,-54 Q4,-28 -2,-6 Q3,10 0,24" fill="none" stroke="#ff9eb0" stroke-width="1.8" />
        {/* 枯藤魔眼剑格 */}
        <path d="M-18,24 Q-6,14 0,22 Q6,14 18,24 Q6,30 -18,24 Z" fill="#3d141c" stroke="#ffd875" stroke-width="1.4" />
        <circle cx="0" cy="24" r="3.5" fill="#ff2e55" />
        <rect x="-3" y="27" width="6" height="16" fill="#2b1216" stroke="#cfa263" stroke-width="1" />
      </g>
      <Sparkles color="#ffc2d1" points={[[168, 32, 3.6], [72, 92, 2.8], [112, 68, 3]]} />
    </g>
  ),

  // 81. 残血狂魔斩：破碎染血道心激起双倍猩红狂刀风暴横贯天地
  'dm-desperate-slash': ({ uid, pal }) => (
    <g>
      <InkMountains pal={pal} variant={1} />
      <path d="M14 110 C68 20 152 14 206 42 C142 36 82 62 34 122 Z" fill={`url(#blade-${uid})`} />
      <path d="M22 86 C76 8 158 6 208 26" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
      <circle cx="64" cy="48" r="14" fill="#3b0814" stroke="#ff5c7c" stroke-width="2" />
      <path d="M56 40 L66 50 L60 60" fill="none" stroke="#ffffff" stroke-width="2" />
      <Sparkles color="#ffc2d1" points={[[186, 32, 3.6], [118, 52, 2.8], [64, 48, 2.4]]} />
    </g>
  ),

  // 82. 养魔吞心诀：魔修双手结印吞纳两团紫黑心魔鬼影，化为澎湃湛蓝真元
  'dm-raise-gu': ({ pal }) => (
    <g>
      <SacredWheel cx={110} cy={68} r={48} color="#c96bff" glow={pal.glow} opacity={0.65} />
      <circle cx="66" cy="54" r="14" fill="#290a38" stroke="#d99eff" stroke-width="1.8" />
      <circle cx="154" cy="54" r="14" fill="#290a38" stroke="#d99eff" stroke-width="1.8" />
      <path d="M66 54 Q110 88 110 68 M154 54 Q110 88 110 68" fill="none" stroke="#ff5c8a" stroke-width="2.6" />
      <circle cx="110" cy="68" r="16" fill="#184d6e" stroke="#8ef5e2" stroke-width="2.2" />
      <Sparkles color="#ffffff" points={[[110, 68, 3.6], [66, 54, 2.2], [154, 54, 2.2]]} />
    </g>
  ),

  // 83. 化骨焚尸爆：两张燃烧残符在白骨火莲核心引爆，炸开赤白穿甲冲击波
  'dm-corpse-explosion': ({ pal }) => (
    <g>
      <circle cx="110" cy="68" r="50" fill={pal.main} opacity="0.34" />
      <rect x="52" y="38" width="22" height="32" rx="3" transform="rotate(-22 63 54)" fill="#2b0c12" stroke="#ffd875" stroke-width="1.5" />
      <rect x="146" y="38" width="22" height="32" rx="3" transform="rotate(22 157 54)" fill="#2b0c12" stroke="#ffd875" stroke-width="1.5" />
      <polygon points="110,16 124,54 166,68 124,82 110,120 96,82 54,68 96,54" fill="#fff4c4" stroke="#ff5238" stroke-width="2" />
      <Sparkles color="#ffffff" points={[[110, 68, 4.2], [62, 54, 2.4], [158, 54, 2.4]]} />
    </g>
  ),

  // 84. 修罗血狱阵：修罗血海升起黑曜王座与四根血煞锁魂柱
  'dm-blood-throne': ({ pal }) => (
    <g>
      <ellipse cx="110" cy="108" rx="82" ry="18" fill="#420816" stroke={pal.main} stroke-width="2" />
      {[46, 76, 144, 174].map((px, idx) => (
        <rect key={idx} x={px - 4} y="44" width="8" height="64" rx="2" fill="#1c060d" stroke={pal.glow} stroke-width="1.4" />
      ))}
      <polygon points="90,108 96,42 110,26 124,42 130,108" fill="#290610" stroke="#ffd875" stroke-width="2" />
      <circle cx="110" cy="56" r="8" fill="#ff3b5c" />
      <Sparkles color="#ffc2d1" points={[[110, 26, 3.2], [46, 44, 2.2], [174, 44, 2.2]]} />
    </g>
  ),
};
