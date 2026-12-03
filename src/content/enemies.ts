import type { ActNumber, EnemyDef } from '../core/types';

export const ENEMIES: Record<string, EnemyDef> = {
  // ==================== 第一卷：人界篇 · 天南初修（炼气 ➔ 筑基 · 7位独有强敌） ====================
  'e1-wolf': {
    id: 'e1-wolf', name: '七玄雾林 · 双首银狼王', title: '神手谷外凶悍妖狼王', act: 1, tier: 'normal', maxHp: 60, artStyle: 'beast',
    trait: { id: 'pack-howl', name: '群狼嗜血', description: '你结束回合时若未持有任何护体罡气（护盾为 0），狼王嗅血狂化获得 +2 杀意。', value: 2 },
    intents: [
      { kind: 'attack', label: '孤狼扑杀', damage: 11 },
      { kind: 'multi-attack', label: '双首撕咬', damage: 6, hits: 2 },
      { kind: 'defend', label: '啸月蓄威', damage: 9, block: 10, strengthGain: 2 },
    ],
  },
  'e1-bandit': {
    id: 'e1-bandit', name: '越国皇城 · 黑煞教血侍', title: '修炼血炼魔功的邪修', act: 1, tier: 'normal', maxHp: 64, artStyle: 'cultivator',
    trait: { id: 'blood-leech', name: '饮血煞功', description: '每次攻击对你造成未格挡的气血实伤时，血侍吸取精血恢复 6 点气血。', value: 6 },
    intents: [
      { kind: 'attack', label: '血煞毒镖', damage: 10, poison: 2 },
      { kind: 'attack', label: '泣血黑爪', damage: 14, vulnerable: 1 },
      { kind: 'defend', label: '阴风血障斩', damage: 9, block: 11 },
    ],
  },
  'e1-centipede': {
    id: 'e1-centipede', name: '血色禁地 · 铁背飞天蚣', title: '奇虫榜剧毒异种', act: 1, tier: 'normal', maxHp: 68, artStyle: 'beast',
    trait: { id: 'thorns', name: '毒甲反刺', description: '每次受到直接攻击时，背甲毒刺反震你 2 点伤害（可被护盾抵挡）。', value: 2 },
    intents: [
      { kind: 'debuff', label: '腐骨毒雾', damage: 8, poison: 3, weak: 1 },
      { kind: 'attack', label: '铁颚剪杀', damage: 13 },
      { kind: 'defend', label: '百足盘甲冲', damage: 9, block: 13 },
    ],
  },
  'e1-elite-steward': {
    id: 'e1-elite-steward', name: '魔道入侵 · 合欢鬼灵执事', title: '魔道六宗截杀精锐', act: 1, tier: 'elite', maxHp: 116, artStyle: 'demon',
    trait: { id: 'anti-skill', name: '禁法妖瞳', description: '你每打出 1 张【运转】牌，执事窥破灵气获得 +2 杀意。', value: 2 },
    intents: [
      { kind: 'multi-attack', label: '鬼灵双刃', damage: 8, hits: 2 },
      { kind: 'buff', label: '祭起万魂幡', damage: 11, block: 13, strengthGain: 2 },
      { kind: 'debuff', label: '摄魂碎罡音', damage: 15, shredBlockPct: 35, addCurse: 'curse-whisper' },
    ],
  },
  'e1-elite-golem': {
    id: 'e1-elite-golem', name: '千竹教 · 大衍巨剑傀儡', title: '三转重元机关兽', act: 1, tier: 'elite', maxHp: 124, artStyle: 'beast',
    trait: { id: 'stone-shell', name: '铁木重甲', description: '每回合受到的第 1 次直接攻击伤害减半（先用轻招破甲再施重击！）。', value: 50 },
    intents: [
      { kind: 'attack', label: '灵石重炮', damage: 14, vulnerable: 2 },
      { kind: 'defend', label: '玄铁盾阵撞', damage: 11, block: 16 },
      { kind: 'attack', label: '机关断岳剑', damage: 20, shredBlockPct: 35 },
    ],
  },
  'e1-fury-mojia': {
    id: 'e1-fury-mojia', name: '血禁寒潭 · 成年顶阶墨蛟', title: '守护陈巧倩与灵药的二级顶阶妖蛟', act: 1, tier: 'fury', maxHp: 152, artStyle: 'beast',
    trait: { id: 'molt-scales', name: '墨鳞蜕甲', description: '气血首次跌破 55% 时蜕鳞狂化：净化自身负面，凝结 24 点蛟鳞盾并令你虚弱 1 回合！', value: 24 },
    intents: [
      { kind: 'attack', label: '墨蛟翻江尾', damage: 15 },
      { kind: 'debuff', label: '腥风毒涎喷吐', damage: 12, poison: 3, vulnerable: 1 },
      { kind: 'multi-attack', label: '金角裂甲双噬', damage: 10, hits: 2, shredBlockPct: 30 },
    ],
  },
  'e1-boss-tribulation': {
    id: 'e1-boss-tribulation', name: '筑基天劫 · 血禁九霄雷', title: '天南破境大劫（撑过 6 劫或劈碎劫眼）',
    act: 1, tier: 'tribulation', maxHp: 235, tribulationWaves: 6, artStyle: 'thunder',
    trait: { id: 'thunder-temper', name: '天威试道', description: '你单回合每打出第 4 张及以上的牌引动天机，劫眼自动凝结 8 点雷障护盾。', value: 8 },
    phase2: {
      title: '筑基天劫 · 紫霄劫眼怒睁',
      announcement: '⚡ 劫云翻涌，紫霄劫眼怒睁！护体雷障凝结，天威暴涨！',
      shieldGain: 32,
      strengthGain: 3,
      intents: [
        { kind: 'tribulation-bolt', label: '怒劫 · 双生紫雷', damage: 12, hits: 2 },
        { kind: 'tribulation-bolt', label: '怒劫 · 诛心破罡雷', damage: 21, shredBlockPct: 35, vulnerable: 1, addCurse: 'curse-whisper' },
        { kind: 'tribulation-bolt', label: '终劫 · 九霄灭世雷', damage: 29 },
      ],
    },
    intents: [
      { kind: 'tribulation-bolt', label: '初重 · 试道青雷', damage: 14 },
      { kind: 'tribulation-bolt', label: '二重 · 破妄紫雷', damage: 16, addCurse: 'curse-whisper' },
      { kind: 'tribulation-bolt', label: '三重 · 连环落雷', damage: 10, hits: 2 },
      { kind: 'tribulation-bolt', label: '四重 · 罡风雷狱', damage: 19, vulnerable: 1 },
      { kind: 'tribulation-bolt', label: '五重 · 焚心劫火', damage: 23, shredBlockPct: 35 },
      { kind: 'tribulation-bolt', label: '终劫 · 紫霄神雷', damage: 28 },
    ],
  },

  // ==================== 第二卷：人界篇 · 乱星奇渊（结丹 ➔ 元婴 · 5位独有强敌） ====================
  'e2-corpse': {
    id: 'e2-corpse', name: '阴冥之地 · 血炼铜甲尸', title: '鬼雾暴风诞生的尸灵', act: 2, tier: 'normal', maxHp: 160, artStyle: 'demon',
    trait: { id: 'corpse-miasma', name: '阴冥尸毒', description: '每回合开始时若你身上没有护盾，阴冥尸气入体令你暴露 1 层【破绽】。', value: 1 },
    intents: [
      { kind: 'attack', label: '修罗尸爪', damage: 20, poison: 3 },
      { kind: 'defend', label: '铜甲尸煞冲', damage: 16, block: 20, strengthGain: 3 },
      { kind: 'attack', label: '阴煞碎骨锤', damage: 27, shredBlockPct: 35 },
    ],
  },
  'e2-sword-disciple': {
    id: 'e2-sword-disciple', name: '妙音门 · 紫霄护法剑修', title: '内星海结丹客卿', act: 2, tier: 'normal', maxHp: 154, artStyle: 'cultivator',
    trait: { id: 'sword-guard', name: '剑心识破', description: '你每回合打出的第 4 张牌起，剑修自动凝结 10 点护体剑罡。', value: 10 },
    intents: [
      { kind: 'multi-attack', label: '三叠剑光', damage: 9, hits: 3 },
      { kind: 'buff', label: '紫霄剑诀斩', damage: 18, block: 18, strengthGain: 3 },
      { kind: 'attack', label: '贯日长虹', damage: 29 },
    ],
  },
  'e2-elite-elder': {
    id: 'e2-elite-elder', name: '逆星盟 · 六道极圣分魂', title: '乱星海魔道第一巨头分身', act: 2, tier: 'elite', maxHp: 262, artStyle: 'demon',
    trait: { id: 'seal-lock', name: '封灵魔瘴', description: '六道天魔气封锁天机，你的五行灵印槽上限减少 1 格。', value: 2 },
    intents: [
      { kind: 'debuff', label: '六道缚魂击', damage: 22, weak: 2, addCurse: 'curse-whisper' },
      { kind: 'multi-attack', label: '万鬼噬心', damage: 12, hits: 3 },
      { kind: 'defend', label: '真魔碎罡掌', damage: 27, shredBlockPct: 35, block: 26, strengthGain: 3 },
    ],
  },
  'e2-fury-manbeard': {
    id: 'e2-fury-manbeard', name: '虚天夺宝 · 天火莽胡子', title: '修炼《托天魔功》的元婴夺宝巨枭', act: 2, tier: 'fury', maxHp: 335, artStyle: 'cultivator',
    trait: { id: 'totian-rage', name: '托天金身', description: '开场自带 25 点金身盾；每次护盾被普通攻击击碎归零时，震伤你 6 点气血并 +2 杀意（穿甲/丹毒不触发）！', value: 6 },
    intents: [
      { kind: 'buff', label: '托天金身霸拳', damage: 22, block: 28, strengthGain: 3 },
      { kind: 'multi-attack', label: '天火流星连轰', damage: 13, hits: 3 },
      { kind: 'attack', label: '碎鼎霸王击', damage: 34, shredBlockPct: 40, vulnerable: 2 },
    ],
  },
  'e2-boss-demon': {
    id: 'e2-boss-demon', name: '虚天内殿 · 极阴玄骨老魔', title: '虚天夺鼎师徒老怪', act: 2, tier: 'boss', maxHp: 440, artStyle: 'demon',
    trait: { id: 'soul-parasite', name: '玄骨附魂', description: '结束回合时你手中每残留 1 张未打出的牌，玄骨吸灵恢复 6 点气血并获 4 点护盾。', value: 6 },
    phase2: {
      title: '玄骨夺舍 · 天都尸火真魔相',
      announcement: '👹 玄骨反噬极阴，祭出九曲灵参天都尸火！获得 60 点魔盾与 +5 杀意！',
      shieldGain: 60,
      strengthGain: 5,
      intents: [
        { kind: 'multi-attack', label: '天都尸火三连', damage: 14, hits: 3 },
        { kind: 'debuff', label: '玄魂破罡妖咒', damage: 32, shredBlockPct: 40, weak: 2, addCurse: 'curse-whisper' },
        { kind: 'attack', label: '虚天碎婴印', damage: 45 },
      ],
    },
    intents: [
      { kind: 'debuff', label: '天都尸火威压', damage: 22, block: 24, strengthGain: 3, addCurse: 'curse-whisper' },
      { kind: 'multi-attack', label: '极阴寒焰爪', damage: 12, hits: 3 },
      { kind: 'debuff', label: '搜魂魔瞳', damage: 27, vulnerable: 2 },
      { kind: 'attack', label: '修罗圣火击', damage: 38, shredBlockPct: 35 },
    ],
  },

  // ==================== 第三卷：人界篇 · 坠魔化神（化神 ➔ 飞升灵界 · 5位独有强敌） ====================
  'e3-dragon': {
    id: 'e3-dragon', name: '坠魔谷 · 双首裂空古魔', title: '跨界上古魔族战躯', act: 3, tier: 'normal', maxHp: 280, artStyle: 'beast',
    trait: { id: 'twin-heads', name: '双首同心', description: '每回合若未受到至少 2 次直接攻击（或灵印共鸣），古魔回合末自愈恢复 18 点气血。', value: 18 },
    intents: [
      { kind: 'attack', label: '古魔裂空爪', damage: 31 },
      { kind: 'defend', label: '魔鳞狂震', damage: 23, block: 32, strengthGain: 4 },
      { kind: 'multi-attack', label: '双首魔焰弹', damage: 15, hits: 3 },
    ],
  },
  'e3-immortal-envoy': {
    id: 'e3-immortal-envoy', name: '大晋昆吾 · 呼老魔', title: '搜寻八灵尺的化神初期老怪', act: 3, tier: 'normal', maxHp: 272, artStyle: 'celestial',
    trait: { id: 'qi-tax', name: '化神灵压', description: '化神级天地元气威压：每场战斗第 1 回合你的起始真元减少 1 点（第 2 回合起恢复正常）。', value: 1 },
    intents: [
      { kind: 'attack', label: '天地元气斩', damage: 30, shredBlockPct: 35, vulnerable: 2 },
      { kind: 'multi-attack', label: '万剑归宗雨', damage: 14, hits: 3 },
      { kind: 'defend', label: '八灵尺震击', damage: 24, block: 34 },
    ],
  },
  'e3-elite-phoenix': {
    id: 'e3-elite-phoenix', name: '昆吾真灵 · 冰凤之魂', title: '被困昆吾殿的十级顶阶真灵', act: 3, tier: 'elite', maxHp: 415, artStyle: 'celestial',
    trait: { id: 'phoenix-rebirth', name: '涅槃冰焰', description: '首次气血归零时浴火涅槃，恢复 35% 气血、净化负面并获得 +4 杀意！', value: 35 },
    intents: [
      { kind: 'attack', label: '太阴冰焰焚', damage: 34, poison: 5 },
      { kind: 'multi-attack', label: '冰凰千羽破', damage: 15, hits: 3 },
      { kind: 'buff', label: '凤翎裂空击', damage: 29, shredBlockPct: 40, block: 36, strengthGain: 4 },
    ],
  },
  'e3-fury-yuansha': {
    id: 'e3-fury-yuansha', name: '坠魔裂隙 · 元刹圣祖分魂', title: '破开灵缈园封印的魔界圣祖投影', act: 3, tier: 'fury', maxHp: 540, artStyle: 'demon',
    trait: { id: 'black-wind-seal', name: '黑风泯印', description: '每回合结束时，跨界黑风会吹散抹除你灵印槽中最右侧的 1 枚灵印（请当回合凑齐连招！）。', value: 1 },
    intents: [
      { kind: 'multi-attack', label: '天狼黑风双噬', damage: 20, hits: 2, shredBlockPct: 35 },
      { kind: 'debuff', label: '真魔夺舍魔音', damage: 32, weak: 2, addCurse: 'curse-whisper' },
      { kind: 'buff', label: '法相吞天击', damage: 38, block: 42, strengthGain: 5 },
    ],
  },
  'e3-boss-ascension': {
    id: 'e3-boss-ascension', name: '空间节点 · 破界九重罡雷', title: '偷渡飞升灵界大劫（撑过 7 劫或斩开界壁）',
    act: 3, tier: 'tribulation', maxHp: 860, tribulationWaves: 7, artStyle: 'thunder',
    trait: { id: 'void-turbulence', name: '空间乱流', description: '每逢双数波次空间剧烈坍缩，往你的弃牌堆卷入 1 张虚无【心魔低语】扰乱气机。', value: 1 },
    phase2: {
      title: '空间风暴 · 界面壁障崩裂',
      announcement: '⛈️ 空间节点轰然崩裂，触发破境锁血护道！银色罡雷倾泻而下！',
      shieldGain: 105,
      strengthGain: 5,
      intents: [
        { kind: 'tribulation-bolt', label: '破界 · 阴阳空间刃', damage: 23, hits: 2 },
        { kind: 'tribulation-bolt', label: '破界 · 碎罡空间暴', damage: 45, shredBlockPct: 40, vulnerable: 2 },
        { kind: 'tribulation-bolt', label: '终劫 · 飞升裂界神雷', damage: 56 },
      ],
    },
    intents: [
      { kind: 'tribulation-bolt', label: '一重 · 空间乱流', damage: 27 },
      { kind: 'tribulation-bolt', label: '二重 · 蚀魂阴风', damage: 31, addCurse: 'curse-whisper' },
      { kind: 'tribulation-bolt', label: '三重 · 银色界刃', damage: 18, hits: 2 },
      { kind: 'tribulation-bolt', label: '四重 · 虚空坍缩', damage: 36, shredBlockPct: 35, vulnerable: 2 },
      { kind: 'tribulation-bolt', label: '五重 · 五行绝灭雷', damage: 17, hits: 3 },
      { kind: 'tribulation-bolt', label: '六重 · 界面排斥力', damage: 44, weak: 2 },
      { kind: 'tribulation-bolt', label: '终劫 · 破界飞升雷', damage: 54 },
    ],
  },

  // ==================== 第四卷：灵界篇 · 风元天渊（炼虚 ➔ 合体 · 5位独有强敌） ====================
  'e4-horn-warrior': {
    id: 'e4-horn-warrior', name: '天渊城外 · 角蚩族炼虚战将', title: '异族联军攻城先锋', act: 4, tier: 'normal', maxHp: 740, artStyle: 'cultivator',
    trait: { id: 'armor-spikes', name: '战甲蓄势', description: '开场自带 35 点战甲盾；只要回合末仍残留护盾，战将本回合攻击伤害提高 25%（先破盾可瓦解！）。', value: 25 },
    intents: [
      { kind: 'attack', label: '破天巨矛', damage: 52, shredBlockPct: 35 },
      { kind: 'defend', label: '百族灵阵冲', damage: 40, block: 62, strengthGain: 5 },
      { kind: 'multi-attack', label: '战纹三连刺', damage: 22, hits: 3 },
    ],
  },
  'e4-thunder-beast': {
    id: 'e4-thunder-beast', name: '风元蛮荒 · 独足夔牛雷兽', title: '雷泽深处炼虚巅峰凶兽', act: 4, tier: 'normal', maxHp: 780, artStyle: 'beast',
    trait: { id: 'static-overload', name: '狂雷感电', description: '每当你单回合累计消耗 ≥4 点元气时，夔牛感电获得 24 点雷盾并反劈你 6 点雷伤（每回合限 1 次）。', value: 24 },
    intents: [
      { kind: 'attack', label: '独足震天雷', damage: 52, vulnerable: 2 },
      { kind: 'multi-attack', label: '狂雷双角撞', damage: 31, hits: 2 },
      { kind: 'buff', label: '狂雷吞吐轰击', damage: 44, block: 56, strengthGain: 6 },
    ],
  },
  'e4-elite-guard': {
    id: 'e4-elite-guard', name: '广寒仙殿 · 镇殿金甲仙傀', title: '上古真仙遗迹不朽守卫', act: 4, tier: 'elite', maxHp: 1160, artStyle: 'celestial',
    trait: { id: 'golden-aegis', name: '广寒仙金躯', description: '开场自带 55 点仙金护盾；无视轻微毒素，每回合毒发前自动净化自身 3 层【丹毒】。', value: 55 },
    intents: [
      { kind: 'multi-attack', label: '金戈三连斩', damage: 26, hits: 3 },
      { kind: 'defend', label: '仙傀圣光斩', damage: 48, block: 72, strengthGain: 6 },
      { kind: 'attack', label: '镇界破罡重戟', damage: 68, shredBlockPct: 40, vulnerable: 2 },
    ],
  },
  'e4-fury-ape': {
    id: 'e4-fury-ape', name: '地渊血坛 · 七目妖王天哭', title: '地渊深处统御万妖的合体妖主', act: 4, tier: 'fury', maxHp: 1490, artStyle: 'beast',
    trait: { id: 'seven-eyes-gaze', name: '七目邪瞳', description: '每回合你打出的第 1 次直接攻击被邪瞳洞穿，伤害降低 40% 且令妖王获得 20 点妖罡！', value: 40 },
    intents: [
      { kind: 'debuff', label: '七目泣血神光', damage: 56, vulnerable: 2, weak: 1 },
      { kind: 'multi-attack', label: '搬山巨猿三连砸', damage: 29, hits: 3 },
      { kind: 'attack', label: '裂渊碎罡重拳', damage: 74, shredBlockPct: 40, strengthGain: 6 },
    ],
  },
  'e4-boss-dao': {
    id: 'e4-boss-dao', name: '地渊血祭 · 血光圣祖化身', title: '跨界降临的魔界圣祖化身', act: 4, tier: 'boss', maxHp: 1820, artStyle: 'demon',
    trait: { id: 'blood-sacrifice-aura', name: '血海献祭域', description: '战场上每当有卡牌被【消耗】或你主动燃血，血光化身同步汲取血气恢复 22 点气血并 +2 杀意。', value: 22 },
    phase2: {
      title: '血光圣祖 · 血海魔龙真身',
      announcement: '🩸 血光圣祖锁血护道，化出百丈血海魔龙！护盾 +190，杀意暴涨！',
      shieldGain: 190,
      strengthGain: 7,
      intents: [
        { kind: 'multi-attack', label: '血海狂龙噬', damage: 31, hits: 3 },
        { kind: 'debuff', label: '化血破罡魔刀', damage: 68, shredBlockPct: 45, weak: 2, vulnerable: 2, addCurse: 'curse-whisper' },
        { kind: 'attack', label: '圣祖血河崩', damage: 90 },
      ],
    },
    intents: [
      { kind: 'debuff', label: '地渊血祭轰击', damage: 52, block: 68, strengthGain: 5, addCurse: 'curse-whisper' },
      { kind: 'multi-attack', label: '血影三绝斩', damage: 26, hits: 3 },
      { kind: 'debuff', label: '污血蚀灵光', damage: 58, shredBlockPct: 35, weak: 2 },
      { kind: 'attack', label: '破界魔印', damage: 76 },
    ],
  },

  // ==================== 第五卷：灵界篇 · 魔劫纵横（合体 ➔ 大乘 · 5位独有强敌） ====================
  'e5-demon-lord': {
    id: 'e5-demon-lord', name: '魔金山脉 · 圣阶双首魔尊', title: '浩劫入侵合体后期统领', act: 5, tier: 'normal', maxHp: 1060, artStyle: 'demon',
    trait: { id: 'sunder-fang', name: '狂战嗜怒', description: '魔尊的攻击若被你的护盾完全挡下未伤及气血，魔尊暴怒立即永久获得 +5 杀意！', value: 5 },
    intents: [
      { kind: 'multi-attack', label: '紫魔双刃狂斩', damage: 35, hits: 2 },
      { kind: 'attack', label: '焚天黑炎炮', damage: 64, poison: 7 },
      { kind: 'buff', label: '吞噬魔核重击', damage: 50, block: 78, strengthGain: 6 },
    ],
  },
  'e5-beetle-king': {
    id: 'e5-beetle-king', name: '奇虫失控 · 变异金甲噬金虫王', title: '吞噬万灵的凶虫霸主', act: 5, tier: 'normal', maxHp: 1110, artStyle: 'beast',
    trait: { id: 'devour-ward', name: '噬金吞盾', description: '虫王出击前若你持有护体罡气，会先一口啃食你 28% 的护盾并等量转化为虫王自身甲壳！', value: 28 },
    intents: [
      { kind: 'multi-attack', label: '万虫噬灵潮', damage: 25, hits: 3 },
      { kind: 'attack', label: '噬金破罡鳌', damage: 60, vulnerable: 2 },
      { kind: 'defend', label: '不灭金甲冲', damage: 48, block: 82 },
    ],
  },
  'e5-elite-baohua': {
    id: 'e5-elite-baohua', name: '魔界始祖 · 宝花魅影', title: '魔界第一始祖玄天灵域投影', act: 5, tier: 'elite', maxHp: 1640, artStyle: 'celestial',
    trait: { id: 'lotus-charm', name: '忘忧幻花域', description: '每当你触发【灵印相生共鸣】时，忘忧花瓣反噬震伤你 7 点并替宝花凝结 28 点护盾。', value: 28 },
    intents: [
      { kind: 'debuff', label: '忘忧花海惑心', damage: 60, weak: 2, addCurse: 'curse-whisper' },
      { kind: 'multi-attack', label: '落英神剑雨', damage: 30, hits: 3 },
      { kind: 'buff', label: '玄天破界花刃', damage: 68, shredBlockPct: 40, block: 90, strengthGain: 7 },
    ],
  },
  'e5-fury-yuanyan': {
    id: 'e5-fury-yuanyan', name: '圣岛煞眼 · 元魇始祖魔躯', title: '掌控空间黑洞的魔界三大始祖之一', act: 5, tier: 'fury', maxHp: 2100, artStyle: 'demon',
    trait: { id: 'abyss-vortex', name: '黑洞吞宝', description: '每逢第 2、4、6… 双数回合初，元魇黑洞吞吸法宝灵光，令你所有本命法宝充能 -2（建议单数回合及时祭出）！', value: 2 },
    intents: [
      { kind: 'multi-attack', label: '黑洞魔光双连轰', damage: 40, hits: 2, shredBlockPct: 40 },
      { kind: 'debuff', label: '大修罗碎魂咒', damage: 66, vulnerable: 2, addCurse: 'curse-whisper' },
      { kind: 'attack', label: '空间坍缩灭界击', damage: 92, block: 95, strengthGain: 7 },
    ],
  },
  'e5-boss-nirvana': {
    id: 'e5-boss-nirvana', name: '圣岛魔灾 · 涅槃圣祖真身', title: '魔界三大始祖真身跨界', act: 5, tier: 'boss', maxHp: 2480, artStyle: 'demon',
    trait: { id: 'nirvana-body', name: '寂灭三变圣魔体', description: '首次气血归零时寂灭重生（回 24% 气血、+6 杀意）；且生命 ≤50% 期间每次受直接攻击反震 5 点寂灭魔火！', value: 24 },
    phase2: {
      title: '涅槃圣祖 · 三头六臂圣魔体',
      announcement: '🔥 涅槃圣祖催动寂灭真血锁血护道，显化三头六臂黄金圣魔体！护盾 +260！',
      shieldGain: 260,
      strengthGain: 9,
      intents: [
        { kind: 'multi-attack', label: '六臂寂灭神拳', damage: 36, hits: 3 },
        { kind: 'debuff', label: '真魔碎罡吼', damage: 78, shredBlockPct: 45, vulnerable: 2, weak: 2 },
        { kind: 'attack', label: '灭仙寂灭一击', damage: 108 },
      ],
    },
    intents: [
      { kind: 'attack', label: '黄金圣魔拳', damage: 68 },
      { kind: 'multi-attack', label: '极道拳风连轰', damage: 30, hits: 3 },
      { kind: 'buff', label: '寂灭金身震击', damage: 56, block: 92, strengthGain: 6 },
      { kind: 'debuff', label: '血海碎罡威压', damage: 64, shredBlockPct: 40, vulnerable: 2, addCurse: 'curse-whisper' },
    ],
  },

  // ==================== 第六卷：灵界篇 · 万族问鼎（大乘 ➔ 飞升仙界 · 5位独有强敌） ====================
  'e6-thunder-dragon': {
    id: 'e6-thunder-dragon', name: '摩诃雷海 · 太古紫电孽龙', title: '大乘级真灵遗种', act: 6, tier: 'normal', maxHp: 1600, artStyle: 'beast',
    trait: { id: 'thunder-scales', name: '紫电逆鳞', description: '单段攻击伤害超过 180 点时，逆鳞激荡卸去超出部分的 50% 并反劈你 10 点紫电（多段连斩与丹毒不受限）！', value: 180 },
    intents: [
      { kind: 'attack', label: '九天狂雷摆尾', damage: 84 },
      { kind: 'multi-attack', label: '万雷轰顶', damage: 34, hits: 3 },
      { kind: 'defend', label: '雷池龙鳞震', damage: 64, block: 110, strengthGain: 8 },
    ],
  },
  'e6-corpse-emperor': {
    id: 'e6-corpse-emperor', name: '冥河之地 · 黄泉天尸皇', title: '大乘期阴司霸主', act: 6, tier: 'normal', maxHp: 1660, artStyle: 'demon',
    trait: { id: 'styx-rot', name: '黄泉腐脉', description: '黄泉死气弥漫全场：战斗中你获得的所有【护体罡气】数值降低 20%。', value: 20 },
    intents: [
      { kind: 'debuff', label: '黄泉死气侵蚀', damage: 68, poison: 9, weak: 2 },
      { kind: 'attack', label: '尸皇破罡印', damage: 88, shredBlockPct: 35 },
      { kind: 'defend', label: '冥河重水击', damage: 66, block: 115 },
    ],
  },
  'e6-elite-locust': {
    id: 'e6-elite-locust', name: '灵界凶劫 · 螟虫之母王眷', title: '吞噬界面的大乘虫尊', act: 6, tier: 'elite', maxHp: 2420, artStyle: 'beast',
    trait: { id: 'swarm-brood', name: '虫海繁衍', description: '每回合结束时，虫母吞吸界面元气恢复 50 点气血，并披上 40 点下回合不消散的新生虫甲！', value: 50 },
    intents: [
      { kind: 'multi-attack', label: '亿万螟虫噬天', damage: 38, hits: 3 },
      { kind: 'debuff', label: '虫母噬罡神识', damage: 84, shredBlockPct: 45, vulnerable: 2, addCurse: 'curse-whisper' },
      { kind: 'buff', label: '吞界甲壳反扑', damage: 72, block: 120, strengthGain: 9 },
    ],
  },
  'e6-fury-kunpeng': {
    id: 'e6-fury-kunpeng', name: '雷海狂眼 · 太古吞雷鲲鹏', title: '扶摇九万里的真灵霸主', act: 6, tier: 'fury', maxHp: 3100, artStyle: 'thunder',
    trait: { id: 'gale-inversion', name: '扶摇掀阵', description: '每逢第 3、6… 回合初掀起九霄飓风：震毁你场上 1 座【阵盘】（若无阵盘则吹散一半【剑意】层数）！', value: 3 },
    intents: [
      { kind: 'multi-attack', label: '金翅裂海三连击', damage: 39, hits: 3 },
      { kind: 'attack', label: '吞天紫雷柱', damage: 98, shredBlockPct: 45, vulnerable: 2 },
      { kind: 'buff', label: '鲲鹏北冥吞灵', damage: 76, block: 135, strengthGain: 9 },
    ],
  },
  'e6-boss-immortal-tribulation': {
    id: 'e6-boss-immortal-tribulation', name: '飞升仙界 · 九九紫霄灭仙雷劫', title: '灵界飞升大劫（撑过 7 劫或一剑劈开仙门）',
    act: 6, tier: 'tribulation', maxHp: 4150, tribulationWaves: 7, artStyle: 'thunder',
    trait: { id: 'celestial-pressure', name: '九霄递进天威', description: '飞升仙劫一重强过一重：每渡过 1 波劫雷，后续劫雷每段伤害永久递增 +7 点！', value: 7 },
    phase2: {
      title: '仙界之门洞开 · 混沌仙罡神雷',
      announcement: '☀️ 飞升台仙门洞开，北寒仙域法则锁血护道，降下混沌仙罡雷！',
      shieldGain: 350,
      strengthGain: 10,
      intents: [
        { kind: 'tribulation-bolt', label: '仙劫 · 阴阳混沌雷', damage: 50, hits: 2 },
        { kind: 'tribulation-bolt', label: '仙劫 · 诛仙碎罡雷', damage: 96, shredBlockPct: 45, vulnerable: 2 },
        { kind: 'tribulation-bolt', label: '终劫 · 接引开天仙光', damage: 120 },
      ],
    },
    intents: [
      { kind: 'tribulation-bolt', label: '一重 · 紫霄玄雷', damage: 66 },
      { kind: 'tribulation-bolt', label: '二重 · 蚀仙心魔雷', damage: 72, addCurse: 'curse-whisper' },
      { kind: 'tribulation-bolt', label: '三重 · 五行灭绝神雷', damage: 41, hits: 2 },
      { kind: 'tribulation-bolt', label: '四重 · 九天破罡雷', damage: 82, shredBlockPct: 40, vulnerable: 2 },
      { kind: 'tribulation-bolt', label: '五重 · 太乙真雷雨', damage: 34, hits: 3 },
      { kind: 'tribulation-bolt', label: '六重 · 万古寂灭雷', damage: 96, weak: 2 },
      { kind: 'tribulation-bolt', label: '终劫 · 飞升北寒仙劫', damage: 114 },
    ],
  },

  // ==================== 第七卷：仙界篇 · 北寒初仙（真仙 ➔ 金仙 · 5位独有强敌） ====================
  'e7-court-envoy': {
    id: 'e7-court-envoy', name: '北寒监察 · 天庭金阙巡察使', title: '监察飞升修士的真仙后期战将', act: 7, tier: 'normal', maxHp: 2920, artStyle: 'celestial',
    trait: { id: 'heavenly-edict', name: '天庭律令', description: '同一回合内若你连续打出两张相同类型的牌（如连打两张攻伐），巡察使凝结 38 点仙罡（交替出牌即可破解）！', value: 38 },
    intents: [
      { kind: 'attack', label: '金阙仙剑斩', damage: 118, shredBlockPct: 40 },
      { kind: 'multi-attack', label: '天庭诛逆三击', damage: 47, hits: 3 },
      { kind: 'defend', label: '仙窍护体金光', damage: 92, block: 170, strengthGain: 10 },
    ],
  },
  'e7-corpse-immortal': {
    id: 'e7-corpse-immortal', name: '冥寒仙府 · 万载不灭尸仙', title: '古仙遗骸吸收太阴煞气通灵', act: 7, tier: 'normal', maxHp: 3050, artStyle: 'demon',
    trait: { id: 'undying-marrow', name: '不灭仙髓', description: '每回合首次被扣减气血时，仙髓激发立即回补 65 点气血并凝结 45 点寒玉护盾。', value: 65 },
    intents: [
      { kind: 'debuff', label: '太阴仙煞侵体', damage: 106, poison: 13, vulnerable: 2 },
      { kind: 'attack', label: '碎窍破罡拳', damage: 130, shredBlockPct: 45 },
      { kind: 'defend', label: '万载寒玉冲', damage: 96, block: 180 },
    ],
  },
  'e7-elite-zhulong': {
    id: 'e7-elite-zhulong', name: '烛龙叛宗 · 灵目金仙奇摩子', title: '勾结天庭的金仙中期副道主', act: 7, tier: 'elite', maxHp: 4400, artStyle: 'cultivator',
    trait: { id: 'spirit-eye-pierce', name: '灵目破防', description: '奇摩子灵目专破守势：你每打出 1 张【守御】牌，奇摩子获得 +5 杀意并当场震碎你 12 点护盾！', value: 5 },
    intents: [
      { kind: 'multi-attack', label: '岁月毒火双斩', damage: 68, hits: 2, poison: 12 },
      { kind: 'attack', label: '金仙碎罡灭魂击', damage: 140, shredBlockPct: 45, addCurse: 'curse-whisper' },
      { kind: 'buff', label: '点亮百枚仙窍', damage: 104, block: 200, strengthGain: 11 },
    ],
  },
  'e7-fury-ouyang': {
    id: 'e7-fury-ouyang', name: '冥寒道台 · 紫霄金仙欧阳奎山', title: '执掌紫霄神雷的北寒金仙霸主', act: 7, tier: 'fury', maxHp: 5400, artStyle: 'thunder',
    trait: { id: 'purple-thunder-chain', name: '紫霄锁神链', description: '每当你单回合打出第 5 张牌时，降下紫霄雷链轰击你 22 点伤害，并封锁本回合后续一切额外抽牌！', value: 22 },
    intents: [
      { kind: 'multi-attack', label: '紫霄狂雷三连戟', damage: 52, hits: 3 },
      { kind: 'debuff', label: '锁仙雷狱破罡', damage: 132, shredBlockPct: 45, vulnerable: 2 },
      { kind: 'attack', label: '金仙九天灭神雷', damage: 162, block: 210, strengthGain: 11 },
    ],
  },
  'e7-boss-xiaojinhan': {
    id: 'e7-boss-xiaojinhan', name: '冥寒夺道 · 北寒宫主萧晋寒', title: '金仙巅峰 · 空间晶丝法则主', act: 7, tier: 'boss', maxHp: 6850, artStyle: 'celestial',
    trait: { id: 'frost-crystal-domain', name: '玄冰冻元仙域', description: '首击减伤 50%（空间法则无视）；且每回合初玄冰冻结你 1 点仙灵力，需先打出 2 张牌破冰后方返还该 1 点仙灵力！', value: 50 },
    phase2: {
      title: '萧晋寒 · 玄冰法则仙域全开',
      announcement: '❄️ 萧晋寒锁血引爆冥寒本源，展开百里玄冰仙域！护盾 +580，杀意暴涨！',
      shieldGain: 580,
      strengthGain: 14,
      intents: [
        { kind: 'multi-attack', label: '空间冰晶千刃斩', damage: 62, hits: 3 },
        { kind: 'debuff', label: '仙域破罡冰封', damage: 138, shredBlockPct: 45, weak: 2, vulnerable: 2, addCurse: 'curse-whisper' },
        { kind: 'attack', label: '北寒绝仙一击', damage: 182 },
      ],
    },
    intents: [
      { kind: 'multi-attack', label: '空间晶丝三绝', damage: 50, hits: 3 },
      { kind: 'buff', label: '玄冰仙域镇压', damage: 108, block: 220, strengthGain: 10 },
      { kind: 'debuff', label: '冥寒碎罡封脉', damage: 124, shredBlockPct: 45, weak: 2 },
      { kind: 'attack', label: '金仙镇世印', damage: 158 },
    ],
  },

  // ==================== 第八卷：仙界篇 · 灰界太乙（太乙 ➔ 大罗 · 5位独有强敌） ====================
  'e8-grey-lord': {
    id: 'e8-grey-lord', name: '灰界阴括 · 三目太乙煞主', title: '阴括城煞气霸主', act: 8, tier: 'normal', maxHp: 3800, artStyle: 'demon',
    trait: { id: 'sha-erosion', name: '死气灌窍', description: '每次出击都会往你体内灌入 +6% 天地煞气；若你体内煞气 ≥50%，煞主造成的伤害额外提高 20%！', value: 6 },
    intents: [
      { kind: 'attack', label: '灰界灭仙光', damage: 138, shredBlockPct: 45, addCurse: 'curse-whisper' },
      { kind: 'multi-attack', label: '三目煞雷连轰', damage: 54, hits: 3 },
      { kind: 'defend', label: '九幽洗煞震击', damage: 112, block: 225, strengthGain: 11 },
    ],
  },
  'e8-jilin-beast': {
    id: 'e8-jilin-beast', name: '积鳞空境 · 太古雷夔厄兽', title: '玄天魔器空间孕育的太乙荒兽', act: 8, tier: 'normal', maxHp: 3920, artStyle: 'beast',
    trait: { id: 'scale-reflect', name: '折空镜鳞', description: '免疫仙力穿透：受到带【穿甲】词条的攻击时减伤 45% 并折射 10 点伤害；正面非穿甲硬击则承受全额伤害！', value: 45 },
    intents: [
      { kind: 'multi-attack', label: '雷夔踏虚双撞', damage: 72, hits: 2 },
      { kind: 'attack', label: '空境裂神吼', damage: 145, weak: 2 },
      { kind: 'defend', label: '玄鳞聚甲反扑', damage: 116, block: 235, strengthGain: 11 },
    ],
  },
  'e8-time-soldier': {
    id: 'e8-time-soldier', name: '真言遗迹 · 护宗岁月道兵', title: '弥罗老祖留下的太乙时间傀儡', act: 8, tier: 'elite', maxHp: 5750, artStyle: 'celestial',
    trait: { id: 'time-stasis', name: '光阴六限', description: '时间流速被法则锁死：每个回合你最多只能打出 6 张神通牌（第 6 张结算后本回合无法继续出牌）！', value: 6 },
    intents: [
      { kind: 'debuff', label: '真实之眼迟滞', damage: 130, weak: 2, vulnerable: 2 },
      { kind: 'multi-attack', label: '光阴飞梭三连', damage: 58, hits: 3 },
      { kind: 'buff', label: '倒流岁月碎罡戟', damage: 146, shredBlockPct: 45, block: 250, strengthGain: 13 },
    ],
  },
  'e8-fury-jiuyou': {
    id: 'e8-fury-jiuyou', name: '灰界煞源 · 九幽冥帝阴丞全', title: '统御灰界亿万阴魂的大罗鬼帝化身', act: 8, tier: 'fury', maxHp: 7100, artStyle: 'demon',
    trait: { id: 'nether-siphon', name: '九幽夺魄引', description: '每回合初，冥帝吸摄你残留护盾与剑罡反击的 50%，并双倍转化为冥帝自身气血恢复！', value: 50 },
    intents: [
      { kind: 'multi-attack', label: '九幽帝印三连镇', damage: 62, hits: 3 },
      { kind: 'debuff', label: '黄泉剥魂敕令', damage: 148, shredBlockPct: 50, vulnerable: 2, addCurse: 'curse-flaw' },
      { kind: 'attack', label: '灰界轮回灭仙击', damage: 185, block: 260, strengthGain: 14 },
    ],
  },
  'e8-boss-corpse-self': {
    id: 'e8-boss-corpse-self', name: '斩三尸劫 · 大罗恶尸斩道魔君', title: '晋升大罗必渡三尸心魔劫', act: 8, tier: 'boss', maxHp: 8750, artStyle: 'demon',
    trait: { id: 'mirror-karma', name: '三尸同命因果', description: '恶尸与你本源相连：战中你每次主动恢复气血，恶尸魔君同步恢复双倍气血并获得 +4 杀意！', value: 2 },
    phase2: {
      title: '恶尸暴走 · 大罗无量真魔仙域',
      announcement: '👹 大罗恶尸锁血展开无量血海仙域！护盾 +740，本回合护道减伤！',
      shieldGain: 740,
      strengthGain: 16,
      intents: [
        { kind: 'multi-attack', label: '斩尸灭道三连击', damage: 70, hits: 3 },
        { kind: 'debuff', label: '大罗破罡剥夺', damage: 152, shredBlockPct: 50, weak: 2, vulnerable: 2, addCurse: 'curse-flaw' },
        { kind: 'attack', label: '毁天灭地斩仙剑', damage: 208 },
      ],
    },
    intents: [
      { kind: 'multi-attack', label: '三尸魔剑狂袭', damage: 58, hits: 3 },
      { kind: 'buff', label: '复刻本尊魔威', damage: 124, block: 265, strengthGain: 12 },
      { kind: 'debuff', label: '心魔碎罡蚀窍', damage: 138, shredBlockPct: 45, vulnerable: 2, addCurse: 'curse-whisper' },
      { kind: 'attack', label: '大罗碎虚掌', damage: 180 },
    ],
  },

  // ==================== 第九卷（仙界平行卷·丙）：金源百造（真仙 ➔ 大罗 · 5位独有强敌） ====================
  'e9-gold-guard': {
    id: 'e9-gold-guard', name: '金源仙宫 · 庚金法则仙卫', title: '镇守金源仙宫宝库的金仙统领', act: 9, tier: 'normal', maxHp: 3100, artStyle: 'celestial',
    trait: { id: 'gold-puppet-armor', name: '庚金同调', description: '每当你获得护体罡气时，庚金仙卫借仙宫金脉同步凝结 28 点庚金护甲！', value: 28 },
    intents: [
      { kind: 'attack', label: '庚金破甲仙戈', damage: 122, shredBlockPct: 40 },
      { kind: 'multi-attack', label: '万剑金芒双斩', damage: 64, hits: 2 },
      { kind: 'defend', label: '金仙壁垒震击', damage: 98, block: 195, strengthGain: 9 },
    ],
  },
  'e9-baizao-golem': {
    id: 'e9-baizao-golem', name: '百造山 · 天工熔火仙傀', title: '百造山主以仙火精金祭炼的战傀', act: 9, tier: 'normal', maxHp: 3220, artStyle: 'beast',
    trait: { id: 'forge-heat-wave', name: '天工炉火', description: '仙傀炉心过热：每回合结束时向全场喷发天工火浪，灼烧你 8 点气血并为自身 +4 杀意！', value: 8 },
    intents: [
      { kind: 'attack', label: '熔仙巨锤轰击', damage: 132, vulnerable: 2 },
      { kind: 'defend', label: '精金重炉护体', damage: 102, block: 210 },
      { kind: 'multi-attack', label: '百炼火流星', damage: 48, hits: 3 },
    ],
  },
  'e9-elite-dongfang': {
    id: 'e9-elite-dongfang', name: '金源监察司 · 太乙仙使东方白', title: '天庭派驻金源仙域的太乙剑仙', act: 9, tier: 'elite', maxHp: 4950, artStyle: 'cultivator',
    trait: { id: 'star-chain-lock', name: '周天星锁', description: '太乙星链压制：每回合你打出的第 1 张攻击牌伤害降低 40%，且令东方白凝结 60 点星辰剑盾！', value: 60 },
    intents: [
      { kind: 'multi-attack', label: '太乙周天三剑', damage: 52, hits: 3 },
      { kind: 'debuff', label: '监察仙敕封魂', damage: 118, shredBlockPct: 45, weak: 2, vulnerable: 2 },
      { kind: 'buff', label: '白虹贯日斩仙剑', damage: 158, block: 220, strengthGain: 11 },
    ],
  },
  'e9-fury-kuangshi': {
    id: 'e9-fury-kuangshi', name: '太岁仙府 · 万刃黑风古魔主', title: '太岁仙尊遗迹中复苏的大罗魔枭', act: 9, tier: 'fury', maxHp: 6200, artStyle: 'demon',
    trait: { id: 'myriad-blade-wheel', name: '万刃魔轮', description: '每次承受你的直接攻击后，万刃魔轮高速旋转获得 +2 杀意并反削你 6 点护体罡气！', value: 6 },
    intents: [
      { kind: 'multi-attack', label: '万刃黑风四连绞', damage: 42, hits: 4, shredBlockPct: 35 },
      { kind: 'debuff', label: '太岁夺元魔咒', damage: 136, poison: 10, addCurse: 'curse-flaw' },
      { kind: 'attack', label: '碎界魔神斩', damage: 174, block: 240, strengthGain: 12 },
    ],
  },
  'e9-boss-jiaosan': {
    id: 'e9-boss-jiaosan', name: '轮回暗主 · 六道蛟三法则身', title: '轮回殿核心统领 · 大罗轮回法则化身', act: 9, tier: 'boss', maxHp: 7800, artStyle: 'demon',
    trait: { id: 'reincarnation-gaze', name: '六道因果镜', description: '轮回倒影：你每回合首次使用【回血】或【抽牌】效果时，蛟三同步抽取你 10 点气血并为自身叠 85 点轮回盾！', value: 85 },
    phase2: {
      title: '蛟三 · 六道轮回血色仙域全开',
      announcement: '🌀 蛟三催动六道轮回盘，血色仙域笼罩天穹！护盾 +680，轮回道威暴涨！',
      shieldGain: 680,
      strengthGain: 15,
      intents: [
        { kind: 'multi-attack', label: '六道轮回三灭击', damage: 64, hits: 3 },
        { kind: 'debuff', label: '修罗道碎罡敕令', damage: 144, shredBlockPct: 50, weak: 2, vulnerable: 2, addCurse: 'curse-flaw' },
        { kind: 'attack', label: '大罗轮回归墟光', damage: 194 },
      ],
    },
    intents: [
      { kind: 'multi-attack', label: '轮回暗戟双杀', damage: 76, hits: 2 },
      { kind: 'buff', label: '血海轮回盘护身', damage: 118, block: 245, strengthGain: 11 },
      { kind: 'debuff', label: '饿鬼道剥灵印', damage: 132, shredBlockPct: 45, vulnerable: 2, addCurse: 'curse-whisper' },
      { kind: 'attack', label: '天道崩灭斩', damage: 172 },
    ],
  },

  // ==================== 隐藏第四幕（act=10）：凌霄菩提宴 · 决战时间道祖（3位天庭至尊强敌） ====================
  'e9-elite-jiuyuan': {
    id: 'e9-elite-jiuyuan', name: '中土天庭 · 镇狱大罗天尊', title: '镇守凌霄南天门的七君之首', act: 10, tier: 'elite', maxHp: 6400, artStyle: 'celestial',
    trait: { id: 'celestial-shackle', name: '镇狱禁宝律', description: '首击减伤 50%（空间法则无视）；且每回合你首次动用【法宝】或【丹符】会引来 18 点镇狱雷罚！', value: 18 },
    intents: [
      { kind: 'multi-attack', label: '镇狱神戟三连', damage: 60, hits: 3 },
      { kind: 'defend', label: '诸天星斗镇压', damage: 125, block: 270, strengthGain: 12 },
      { kind: 'attack', label: '大罗敕令破罡抹杀', damage: 162, shredBlockPct: 50, vulnerable: 2 },
    ],
  },
  'e9-fury-chirong': {
    id: 'e9-fury-chirong', name: '凌霄菩提宴 · 九阳道祖赤融', title: '统御大罗火道法则的天庭道祖', act: 10, tier: 'fury', maxHp: 8200, artStyle: 'celestial',
    trait: { id: 'nine-suns-scorch', name: '九阳焚仙域', description: '火道法则炙烤：你每打出 1 张实耗 ≥2 点仙灵力的重招，或回合末残留未用完的仙灵力，都会被九阳真火灼伤 12 点！', value: 12 },
    intents: [
      { kind: 'multi-attack', label: '九阳金乌三连坠', damage: 64, hits: 3 },
      { kind: 'debuff', label: '焚天道火破罡印', damage: 154, shredBlockPct: 50, poison: 14, vulnerable: 2 },
      { kind: 'attack', label: '大日如来灭世炎', damage: 196, block: 300, strengthGain: 15 },
    ],
  },
  'e9-boss-guhuojin': {
    id: 'e9-boss-guhuojin', name: '天庭之主 · 时间道祖古或今', title: '三千大道至尊 · 混沌时间之主', act: 10, tier: 'boss', maxHp: 10400, artStyle: 'celestial',
    trait: { id: 'time-river-lord', name: '万古光阴逆流', description: '你每打 1 张【运转】牌令道祖 +6 杀意；且每逢第 3、6… 回合初，道祖倒流自身光阴，回溯恢复 260 点气血并洗去负面！', value: 6 },
    phase2: {
      title: '古或今 · 混沌万古时间长河真身',
      announcement: '⏳ 古或今锁血融身混沌时间长河，万古纪元重演！护盾 +880，道威震慑诸天！',
      shieldGain: 880,
      strengthGain: 18,
      intents: [
        { kind: 'multi-attack', label: '万古光阴湮灭三斩', damage: 70, hits: 3 },
        { kind: 'debuff', label: '诸天纪元归零敕令', damage: 156, shredBlockPct: 50, weak: 2, vulnerable: 2, addCurse: 'curse-flaw' },
        { kind: 'attack', label: '混沌道祖 · 终极抹杀', damage: 215, shredBlockPct: 45 },
      ],
    },
    intents: [
      { kind: 'multi-attack', label: '时间金色法则神链', damage: 56, hits: 3 },
      { kind: 'buff', label: '光阴长河镇世', damage: 122, block: 300, strengthGain: 12, addCurse: 'curse-whisper' },
      { kind: 'debuff', label: '剥夺万载岁月', damage: 138, shredBlockPct: 45, weak: 2, vulnerable: 2 },
      { kind: 'attack', label: '大罗混沌归墟印', damage: 180 },
    ],
  },

  // ==================== v22.0.0 STS2 三大高记忆点机制怪（半血分裂 / 顺手偷牌 / 三息自爆） ====================
  'e1-split-slime': {
    id: 'e1-split-slime', name: '血禁秘境 · 血煞分身傀', title: '受创即一分为二的诡异血傀', act: 1, tier: 'normal', maxHp: 76, artStyle: 'demon',
    trait: { id: 'slime-split', name: '血煞分裂', description: '气血首次降至 ≤50% 时轰然一分为二，立即在场上分裂出 1 名同等气血的【分裂分身】协同进攻！', value: 50 },
    intents: [
      { kind: 'attack', label: '血浆扑击', damage: 11 },
      { kind: 'debuff', label: '粘液缠身', damage: 7, weak: 1, block: 8 },
      { kind: 'attack', label: '煞影重压', damage: 14 },
    ],
  },
  'e2-thief-monkey': {
    id: 'e2-thief-monkey', name: '虚天秘市 · 夺宝六耳魔猴', title: '专窃修士玉简的狡黠妖猴', act: 2, tier: 'normal', maxHp: 148, artStyle: 'beast',
    trait: { id: 'steal-card', name: '顺手牵羊', description: '出手命中时会偷走你牌库中 1 张神通藏于怀中；击破其护盾或斩杀它时立即 0 费夺回手中！', value: 1 },
    intents: [
      { kind: 'attack', label: '猴爪窃宝', damage: 16, block: 16 },
      { kind: 'multi-attack', label: '乱棍疾打', damage: 9, hits: 2 },
      { kind: 'defend', label: '缩身护赃', damage: 12, block: 26 },
    ],
  },
  'e3-bomb-spirit': {
    id: 'e3-bomb-spirit', name: '坠魔谷 · 焚天自爆火灵', title: '三息后引爆焚毁一切的劫火残灵', act: 3, tier: 'normal', maxHp: 245, artStyle: 'thunder',
    trait: { id: 'countdown-bomb', name: '三息自爆', description: '头顶倒计时 3→2→1，第 3 回合末引爆真火造成 46 点穿甲巨伤并自我毁灭，务必抢杀或叠高盾！', value: 46 },
    intents: [
      { kind: 'buff', label: '劫火蓄能（3）', block: 22, strengthGain: 2 },
      { kind: 'attack', label: '烈焰溅射（2）', damage: 18 },
      { kind: 'attack', label: '焚天引爆（1）', damage: 24 },
    ],
  },
};

export function pickEnemyForNode(
  act: ActNumber,
  tier: 'normal' | 'elite' | 'fury' | 'boss',
  rngNext: () => number,
): EnemyDef {
  const pool = Object.values(ENEMIES).filter(
    (e) => e.act === act && (tier === 'boss' ? e.tier === 'boss' || e.tier === 'tribulation' : e.tier === tier),
  );
  if (pool.length === 0) {
    const fallback = Object.values(ENEMIES).filter((e) => e.act === act);
    return fallback[0] ?? ENEMIES['e1-wolf'];
  }
  return pool[Math.floor(rngNext() * pool.length)];
}
