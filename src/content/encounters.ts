import type { EncounterDef, RunState } from '../core/types';
import { getRootById, getWorldByAct } from './lineages';

export const MYSTERY_RELIC_CHEST_EVENT: EncounterDef = {
  id: 'enc-mystery-chest',
  title: '迷雾散尽 · 上古遗宝秘匣',
  prose: '拨开重重天机迷雾，断崖古松下静置着一口布满岁月禁制的青铜秘匣。匣内灵光冲霄，匣盖正中央更嵌着一枚散发混沌气息的金色秘钥残片！',
  choices: [
    {
      id: 'take-relic',
      label: '开启秘匣 · 收取上古遗宝',
      detail: '无代价',
      rewardText: '立即获得 1 件随机【随身古宝遗物】与 35 灵石',
      effect: { addRelic: true, gold: 35 },
    },
    {
      id: 'take-golden-key',
      label: '撬取匣顶 · 夺取【玄金秘钥】',
      detail: '放弃匣中古宝（集齐赤血·青木·玄金三钥可开启隐藏第四幕！）',
      rewardText: '获得【✨ 掌天玄金秘钥】×1，并调息恢复 16 点气血',
      effect: { grantHeavenKey: 'golden', hp: 16 },
    },
    {
      id: 'melt-chest',
      label: '熔炼青铜宝匣化为灵材丹药',
      detail: '无代价',
      rewardText: '获得随机【附魔灵材】与 1 枚战中【乾坤丹符】',
      effect: { addMaterial: 'swift', addConsumable: true },
    },
  ],
};

export const ENCOUNTERS: EncounterDef[] = [
  // ==================== 第一幕：人界篇奇遇池 (8 个 + 跨界种因) ====================
  {
    id: 'enc-old-cauldron',
    title: '神手谷残瓶 · 参天绿液',
    worlds: ['mortal'],
    prose: '七玄门后山草丛中半掩着一只毫无灵气波动的墨绿小瓶，瓶中已凝出一滴夺天地造化的参天绿液。',
    choices: [
      {
        id: 'alchemy-mastery',
        label: '【丹修专属】以百草控火术完美提纯绿液',
        detail: '需主修【丹修】· 无伤完美吸收',
        reqLineage: 'alchemy',
        rewardText: '直接获得 1 枚【掌天道果】+ 1 张稀有神通 + 最大气血 +10！',
        effect: { gainDaoToken: true, addRandomCard: 'rare', maxHp: 10 },
      },
      {
        id: 'absorb',
        label: '滴液催熟灵药强行炼体',
        detail: '损耗 8 点气血承受狂暴药力',
        hpCost: 8,
        rewardText: '随机获得 1 张稀有神通 + 最大气血 +10',
        effect: { maxHp: 10, addRandomCard: 'rare' },
      },
      {
        id: 'pry',
        label: '催熟年份灵草换取灵材',
        detail: '无代价',
        rewardText: '获得附魔材料【千年血灵芝】与 45 灵石',
        effect: { addMaterial: 'leech-life', gold: 45 },
      },
    ],
  },
  {
    id: 'enc-xutian-cauldron',
    title: '虚天内殿 · 乾蓝冰焰',
    worlds: ['mortal'],
    prose: '虚天殿高台之上，一缕极寒幽蓝冰焰环绕着古宝残片跳动，远处元婴老怪正在混战无暇他顾。',
    choices: [
      {
        id: 'body-temper-ice',
        label: '【体修专属】以梵圣肉身硬吞乾蓝冰煞锻骨！',
        detail: '体修专属宿命秘选 · 无心魔反噬',
        reqLineage: 'body',
        rewardText: '永久 +14 最大气血上限、恢复 18 气血并随机升阶 2 张牌！',
        effect: { maxHp: 14, hp: 18, upgradeRandomCards: 2 },
      },
      {
        id: 'water-tame',
        label: '【水灵根专属】引本源寒水无伤收服冰焰',
        detail: '需先天具备【水灵根】',
        reqRootElement: 'water',
        rewardText: '无伤获得 1 件【古宝遗物】+ 60 灵石，且升级 2 张手牌！',
        effect: { addRelic: true, gold: 60, upgradeRandomCards: 2 },
      },
      {
        id: 'kill',
        label: '强行收取虚天古宝（富贵险中求）',
        detail: '损耗 12 点气血，沾染冰煞心魔',
        hpCost: 12,
        rewardText: '获得 1 件【古宝遗物】+ 70 灵石，牌库塞入【心魔低语】',
        effect: { addRelic: true, gold: 70, addCurse: 'curse-whisper' },
      },
      {
        id: 'pass',
        label: '趁乱捡取殿角灵丹遁走',
        detail: '无代价',
        rewardText: '获得 1 枚战中【乾坤丹符】+ 恢复 14 点气血',
        effect: { addConsumable: true, hp: 14 },
      },
    ],
  },
  {
    id: 'enc-sutra-pavilion',
    title: '大衍神君坐化洞 · 兼修旁门',
    worlds: ['mortal'],
    prose: '竹海秘洞中端坐着一具面带笑意的古修遗骸，石案上留有《大衍决》与数卷跨流派邪道合修秘术。',
    choices: [
      {
        id: 'array-inherit',
        label: '【阵修专属】叩拜祖师真传，尽得大衍禁制',
        detail: '需主修【阵修】',
        reqLineage: 'array',
        rewardText: '获得附魔材【通天灵犀角】+ 随机升阶 2 张牌 + 最大气血 +10！',
        effect: { addMaterial: 'innate', upgradeRandomCards: 2, maxHp: 10 },
      },
      {
        id: 'study-method',
        label: '分神兼修异派心法（解锁双修化学反应）',
        detail: '损耗 8 点气血',
        hpCost: 8,
        rewardText: '立即进入【辅修心法】三选一并开放跨系神通掉落！',
        effect: { offerSecondaryMethod: true },
      },
      {
        id: 'bathe',
        label: '以大衍神识斩却凡俗芜杂',
        detail: '无代价',
        rewardText: '精简删去 1 张基础牌，最大气血 +8',
        effect: { removeRandomCard: true, maxHp: 8 },
      },
    ],
  },
  {
    id: 'enc-ghost-gamble-stone',
    title: '太南鬼市 · 赌仙石原矿',
    worlds: ['mortal'],
    prose: '蒙面黑市老叟摊前摆着三块封有神识禁制的太古原石，声称其中或藏上古邪道奇物，亦可能封印着嗜血尸煞。',
    choices: [
      {
        id: 'gamble-cut',
        label: '豪掷 50 灵石当场解石！（60% 暴富 / 40% 凶险）',
        detail: '花费 50 灵石 · 概率博弈',
        goldCost: 50,
        gambleChance: 0.6,
        rewardText: '60% 切出【改写规则邪道奇物】；40% 切出毒瘴伤血 10 点但获 90 灵石补偿',
        gambleFailText: '咔嚓一声黑烟喷涌！原石内封存的尸毒震伤你 10 点气血，但从碎石中摸出 90 灵石！',
        effect: { addWarpingRelic: true },
        failEffect: { gold: 90, addCurse: 'curse-whisper' },
      },
      {
        id: 'recast-two',
        label: '请鬼市奇匠重铸凡俗招式',
        detail: '损耗 6 点气血',
        hpCost: 6,
        rewardText: '将牌库中 2 张初始基础牌随机重铸为高阶神通！',
        effect: { transformStarterCards: 2 },
      },
      {
        id: 'rob-peddler',
        label: '暗取摊边散碎灵石离去',
        detail: '无代价',
        rewardText: '获得 38 灵石',
        effect: { gold: 38 },
      },
    ],
  },
  {
    id: 'enc-beetle-egg-seed',
    title: '奇渊古窟 · 未孵化的三色虫卵',
    worlds: ['mortal'],
    prose: '古修遗骸腰间的灵兽袋中残留着一枚金银碧三色交织的奇虫卵，生机微弱，需以自身本源精血温养至飞升灵界方可破壳。',
    choices: [
      {
        id: 'plant-beetle',
        label: '【跨幕种因】割腕滴入本源精血孵化奇虫卵',
        detail: '扣除 9 点最大气血上限喂养虫卵',
        maxHpCost: 9,
        rewardText: '种下因果【噬金虫卵】：飞升第二幕灵界时自动破壳化为永续护主虫群并赠暗金卡！',
        effect: { plantKarmaSeed: 'egg-beetle' },
      },
      {
        id: 'sell-egg',
        label: '将虫卵卖给路过虫修换取灵石',
        detail: '无代价',
        rewardText: '获得 68 灵石与 1 枚丹符',
        effect: { gold: 68, addConsumable: true },
      },
    ],
  },
  {
    id: 'enc-tihun-seed',
    title: '阴冥兽坛 · 幼年双鼻冥兽',
    worlds: ['mortal'],
    prose: '血色祭坛铁笼中困着一头通体漆黑、生有双鼻的古怪幼兽，对阴魂鬼物有着天生的克制威压。',
    choices: [
      {
        id: 'tame-tihun',
        label: '【跨幕种因】耗费灵石与气血缔结血契收养啼魂',
        detail: '花费 40 灵石，损耗 8 点气血',
        goldCost: 40,
        hpCost: 8,
        rewardText: '种下因果【啼魂冥兽】：飞升灵界后觉醒，每战开场直接震慑敌方 2 层破绽与虚弱！',
        effect: { plantKarmaSeed: 'egg-tihun' },
      },
      {
        id: 'demon-absorb',
        label: '【魔修专属】抽取祭坛血煞真元灌体',
        detail: '需主修【魔修】',
        reqLineage: 'demon',
        rewardText: '永久提升 +14 最大气血，并获得 1 张稀有魔功！',
        effect: { maxHp: 14, addRandomCard: 'rare' },
      },
      {
        id: 'break-cage',
        label: '击碎铁笼放归山林结个善缘',
        detail: '无代价',
        rewardText: '心境通明，恢复 18 点气血并删去 1 张基础牌',
        effect: { hp: 18, removeRandomCard: true },
      },
    ],
  },
  {
    id: 'enc-yinyue-seed',
    title: '古宝残片 · 银月器灵苏醒',
    worlds: ['mortal'],
    prose: '坠魔谷外捡到的一枚残破狼首玉玦中飘出一缕娇俏银发女修残魂，自称来自灵界天奎狼族，恳请你携她同赴灵界。',
    choices: [
      {
        id: 'host-yinyue',
        label: '【跨幕种因】分出神识温养银月残魂',
        detail: '损耗 10 点气血',
        hpCost: 10,
        rewardText: '种下因果【银月器灵】：飞升灵界后触发重逢大礼（法宝直升 +1 阶并获传世神通）！',
        effect: { plantKarmaSeed: 'seed-yinyue', upgradeRandomCards: 1 },
      },
      {
        id: 'sword-temper',
        label: '【剑修专属】借玉玦古庚金之气砥砺飞剑',
        detail: '需主修【剑修】',
        reqLineage: 'sword',
        rewardText: '获得【太白剑魄】连击附魔材 + 随机升阶 2 张神通！',
        effect: { addMaterial: 'double-cast', upgradeRandomCards: 2 },
      },
      {
        id: 'decline-polite',
        label: '赠予养魂丹送其自行轮回',
        detail: '无代价',
        rewardText: '获得 55 灵石与 8 点最大气血',
        effect: { gold: 55, maxHp: 8 },
      },
    ],
  },
  {
    id: 'enc-doctor-mo',
    title: '嘉元暗室 · 墨居仁七鬼噬魂',
    worlds: ['mortal'],
    prose: '昏暗密室中残存着夺舍邪阵与《眨眼剑法》秘笈，案头一盏引魂灯忽明忽暗，似有残魂觊觎你的肉身！',
    choices: [
      {
        id: 'counter-devour',
        label: '运转神识反吞残魂！（68% 大获全胜 / 32% 神识受创）',
        detail: '概率反杀博弈',
        gambleChance: 0.68,
        rewardText: '68% 夺取遗泽（古宝 + 65 灵石）；32% 遭反噬塞入【道伤淤血】但得 45 灵石',
        gambleFailText: '残魂临死反扑震伤经脉！塞入 1 张【道伤淤血】，搜刮密室得 45 灵石。',
        effect: { addRelic: true, gold: 65 },
        failEffect: { addCurse: 'curse-flaw', gold: 45 },
      },
      {
        id: 'burn-room',
        label: '一把火烧毁邪阵搜刮金银细软',
        detail: '无代价',
        rewardText: '获得 48 灵石并恢复 12 点气血',
        effect: { gold: 48, hp: 12 },
      },
    ],
  },

  // ==================== 第二幕：灵界篇奇遇池 (9 个 + 跨界结果回收) ====================
  {
    id: 'enc-karma-yinyue-payoff',
    title: '天奎圣山 · 银月雪玲珑觉醒（跨界因果开花）',
    worlds: ['spirit'],
    reqKarmaSeed: 'seed-yinyue',
    prose: '踏入灵界天奎狼族领地，你温养多时的银月残魂终于寻回七星月体本尊！她含泪叩谢一路护持之恩，倾族库重宝相赠！',
    choices: [
      {
        id: 'accept-yinyue',
        label: '收下银月倾情馈赠的灵界至宝',
        detail: '人界善因结出仙果！',
        rewardText: '获得 1 件【邪道质变奇物】+ 1 枚【掌天道果】+ 气血回满 40 点！',
        effect: { addWarpingRelic: true, gainDaoToken: true, hp: 40 },
      },
    ],
  },
  {
    id: 'enc-guanghan-pool',
    title: '广寒界遗迹 · 仙灵洗髓池',
    worlds: ['spirit'],
    prose: '云海古殿中央残留着半池乳白色「化仙池水」，浸泡其中可脱胎换骨、涤尽废招，亦可以本源精血祭炼真仙绝学。',
    choices: [
      {
        id: 'body-guanghan-marrow',
        label: '【体修专属】潜入池底镇压太古灵压淬炼玄仙骨！',
        detail: '体修专属宿命秘选',
        reqLineage: 'body',
        rewardText: '最大气血永久 +22、获 1 件【古宝遗物】并升阶 2 张牌！',
        effect: { maxHp: 22, hp: 30, addRelic: true, upgradeRandomCards: 2 },
      },
      {
        id: 'play',
        label: '献祭精血参悟广寒仙碑',
        detail: '扣除 10 点最大气血上限',
        maxHpCost: 10,
        rewardText: '直接领悟 1 张【传世暗金神通】并升阶 2 张牌！',
        effect: { addRandomCard: 'mythic', upgradeRandomCards: 2 },
      },
      {
        id: 'bathe-pool',
        label: '入化仙池洗髓伐毛',
        detail: '无代价',
        rewardText: '删去 1 张基础牌，最大气血 +16 并恢复 28 点气血',
        effect: { removeRandomCard: true, maxHp: 16, hp: 28 },
      },
      {
        id: 'swipe',
        label: '刮取池畔星辰聚灵砂',
        detail: '无代价',
        rewardText: '获得回费附魔材【星辰聚灵砂】与 85 灵石',
        effect: { addMaterial: 'spirit-surge', gold: 85 },
      },
    ],
  },
  {
    id: 'enc-qingyuan-master',
    title: '冥河青元宫 · 青元子托孤',
    worlds: ['spirit'],
    prose: '一代大乘剑尊青元子正在闭死关对抗天人五衰，愿以毕生剑道真传换取精血与灵石护法。',
    choices: [
      {
        id: 'sword-disciple',
        label: '【剑修专属】执弟子礼承接《青元剑诀》大成真传',
        detail: '需主修【剑修】',
        reqLineage: 'sword',
        rewardText: '直接获赠暗金神通《青元·大庚剑阵》+【掌天道果】×1！',
        effect: { addSpecificCard: 'sw-dageng-sword-array', gainDaoToken: true },
      },
      {
        id: 'guard',
        label: '分出精血全力为青元子护法',
        detail: '损耗 20 点气血',
        hpCost: 20,
        rewardText: '获赠随机【古宝遗物】+【掌天道果】×1 + 最大气血 +12！',
        effect: { addRelic: true, gainDaoToken: true, maxHp: 12 },
      },
      {
        id: 'salute',
        label: '论道拜别并领取丹药盘缠',
        detail: '无代价',
        rewardText: '恢复 26 点气血，获得 65 灵石',
        effect: { hp: 26, gold: 65 },
      },
    ],
  },
  {
    id: 'enc-spirit-recast-altar',
    title: '蛮荒古祭坛 · 血脉换骨炉',
    worlds: ['spirit'],
    prose: '角蚩族遗弃的血色铜炉中翻滚着狂暴法则之力，将旧法投入炉中可瞬间蜕变为高阶神通。',
    choices: [
      {
        id: 'recast-three',
        label: '投入旧招重铸为灵界新法',
        detail: '损耗 12 点气血',
        hpCost: 12,
        rewardText: '将牌库中最多 3 张初始基础牌随机重铸为高阶神通！',
        effect: { transformStarterCards: 3 },
      },
      {
        id: 'warping-bargain',
        label: '与炉中上古邪灵缔结狂野契约',
        detail: '牌库塞入 1 张【道伤淤血】',
        rewardText: '直接获得 1 件【改写规则邪道奇物】！',
        effect: { addWarpingRelic: true, addCurse: 'curse-flaw' },
      },
      {
        id: 'smash-altar',
        label: '轰碎铜炉收取灵金碎片',
        detail: '无代价',
        rewardText: '获得 80 灵石与【戊土神泥】护盾附魔材',
        effect: { gold: 80, addMaterial: 'shield-echo' },
      },
    ],
  },
  {
    id: 'enc-wood-tribe-tree',
    title: '木族圣地 · 通天建木赐福',
    worlds: ['spirit'],
    prose: '遮天蔽日的太古建木垂下万千碧绿气根，每一缕木灵之气都能洗涤暗疾、滋养本源。',
    choices: [
      {
        id: 'wood-affinity',
        label: '【木灵根专属】与建木本源共鸣凝结造化果',
        detail: '需先天具备【木灵根】',
        reqRootElement: 'wood',
        rewardText: '最大气血永久 +22，恢复 35 点气血并获 1 枚【掌天道果】！',
        effect: { maxHp: 22, hp: 35, gainDaoToken: true },
      },
      {
        id: 'purify-deck',
        label: '借建木清气斩灭心魔芜杂',
        detail: '无代价',
        rewardText: '删去 1 张牌，恢复 24 点气血',
        effect: { removeRandomCard: true, hp: 24 },
      },
      {
        id: 'collect-dew',
        label: '收集建木灵露炼制奇丹',
        detail: '无代价',
        rewardText: '获得 2 枚丹符（装满丹符袋）并升阶 1 张牌',
        effect: { addConsumable: true, upgradeRandomCards: 1, gold: 45 },
      },
    ],
  },
  {
    id: 'enc-pill-gamble-contest',
    title: '风元斗丹会 · 九火凝丹赌局',
    worlds: ['spirit'],
    prose: '风元大陆群修正在举行百年斗丹盛会，赌注是一枚传世古宝与满炉仙丹，只需能扛住九龙真火控炉三息！',
    choices: [
      {
        id: 'fire-control',
        label: '【火灵根专属】引九龙真火入掌，弹指成丹！',
        detail: '需先天具备【火灵根】· 100% 夺魁',
        reqRootElement: 'fire',
        rewardText: '稳夺魁首：获得 1 件【古宝遗物】+ 随机升阶 3 张牌 + 90 灵石！',
        effect: { addRelic: true, upgradeRandomCards: 3, gold: 90 },
      },
      {
        id: 'gamble-furnace',
        label: '强催元气硬闯九火赌局！（65% 夺魁 / 35% 炸炉）',
        detail: '概率博弈',
        gambleChance: 0.65,
        rewardText: '65% 夺魁获【古宝遗物】+ 升阶 2 张牌；35% 炸炉损血 16 点得安慰金 60 灵石',
        gambleFailText: '九火失控轰然炸炉！热浪灼伤 16 点气血，执事赔付 60 灵石抚恤。',
        effect: { addRelic: true, upgradeRandomCards: 2 },
        failEffect: { hp: -16, gold: 60 },
      },
      {
        id: 'watch-learn',
        label: '旁观群修控火心得',
        detail: '无代价',
        rewardText: '随机升阶 2 张神通牌',
        effect: { upgradeRandomCards: 2 },
      },
    ],
  },
  {
    id: 'enc-helian-escort',
    title: '赫连商盟 · 跨界灵船遇袭',
    worlds: ['spirit'],
    prose: '赫连商盟的巨型跨界灵船正遭异族劫掠，大掌柜重金悬赏路过修士出手解围！',
    choices: [
      {
        id: 'ambush-rescue',
        label: '拔刀相助迎战劫船异族精锐！',
        detail: '立即进入一场精英战斗（击败双倍赏金）',
        rewardText: '先获赠 95 灵石定金与 1 枚丹符，随即迎战本幕精英强敌！',
        effect: { gold: 95, addConsumable: true, triggerAmbushTier: 'elite' },
      },
      {
        id: 'sell-pills',
        label: '趁战乱高价兜售随身疗伤灵气',
        detail: '损耗 12 点气血',
        hpCost: 12,
        rewardText: '换取 115 灵石',
        effect: { gold: 115 },
      },
    ],
  },
  {
    id: 'enc-thunder-bamboo-forest',
    title: '雷鸣大陆 · 金雷竹海洗剑',
    worlds: ['spirit'],
    prose: '整片山谷尽是沐浴辟邪神雷生长的万年雷鸣金竹，电弧如银蛇在竹梢跳跃。',
    choices: [
      {
        id: 'thunder-baptism',
        label: '【雷灵根专属】引万道辟邪神雷入体洗练',
        detail: '需先天具备【雷灵根】',
        reqRootElement: 'thunder',
        rewardText: '获得【天劫雷精】附魔材 + 1 张暗金神通 + 最大气血 +14！',
        effect: { addMaterial: 'thunder-mark', addRandomCard: 'mythic', maxHp: 14 },
      },
      {
        id: 'harvest-bamboo',
        label: '顶着落雷砍伐金雷竹炼宝',
        detail: '损耗 16 点气血',
        hpCost: 16,
        rewardText: '获得【天劫雷精】附魔材 + 随机升阶 2 张牌',
        effect: { addMaterial: 'thunder-mark', upgradeRandomCards: 2 },
      },
      {
        id: 'meditate-edge',
        label: '在竹海边缘吐纳雷灵之气',
        detail: '无代价',
        rewardText: '恢复 22 点气血并获 55 灵石',
        effect: { hp: 22, gold: 55 },
      },
    ],
  },

  // ==================== 第三幕 & 第四幕：仙界篇奇遇池 (8 个) ====================
  {
    id: 'enc-zhenyan-pagoda',
    title: '真言门废墟 · 弥罗仙尊残影',
    worlds: ['immortal'],
    prose: '破碎的岁月宝塔中浮现出时间道祖昔日大敌「弥罗老祖」的一缕讲道残影，光阴晶砂在四周缓缓倒流。',
    choices: [
      {
        id: 'comprehend-time',
        label: '燃仙躯硬承岁月讲道真言',
        detail: '损耗 26 点气血',
        hpCost: 26,
        rewardText: '直接领悟《岁月神灯·光阴斩》+【掌天道果】×1！',
        effect: { addSpecificCard: 'nu-time-lantern', gainDaoToken: true },
      },
      {
        id: 'gather-sand',
        label: '收取风灵玉髓与仙石',
        detail: '无代价',
        rewardText: '获得减费附魔材【风灵玉髓】+ 125 灵石',
        effect: { addMaterial: 'swift', gold: 125 },
      },
      {
        id: 'heal-time',
        label: '沐浴倒流光阴抚平道伤',
        detail: '无代价',
        rewardText: '最大气血永久 +22，并恢复 48 点气血',
        effect: { maxHp: 22, hp: 48 },
      },
    ],
  },
  {
    id: 'enc-jilin-void',
    title: '积鳞空境 · 蟹道人重逢',
    worlds: ['immortal'],
    prose: '玄天魔器深处，已修至大罗境的「蟹道人」认出了你身上的掌天瓶气息，愿以伪仙雷源助你备战天庭！',
    choices: [
      {
        id: 'temper',
        label: '引大罗雷源入体淬炼仙宝',
        detail: '损耗 22 点气血',
        hpCost: 22,
        rewardText: '获得 1 件【古宝遗物】+ 附魔材【天劫雷精】+ 最大气血 +18',
        effect: { addRelic: true, addMaterial: 'thunder-mark', maxHp: 18 },
      },
      {
        id: 'refine',
        label: '请蟹道人斩灭牌库杂质',
        detail: '无代价',
        rewardText: '精简删去 1 张牌，恢复 38 点气血并获 1 枚丹符',
        effect: { removeRandomCard: true, hp: 38, addConsumable: true },
      },
    ],
  },
  {
    id: 'enc-samsara-palace-pact',
    title: '轮回殿密使 · 逆天换命契',
    worlds: ['immortal'],
    prose: '头戴六道面具的轮回殿暗使拦在云路之前，愿为你洗去凡尘旧法、赐下逆乱天庭法则的禁忌奇物。',
    choices: [
      {
        id: 'take-warping',
        label: '签订轮回密约 · 换取逆天奇物',
        detail: '扣除 14 点最大气血上限',
        maxHpCost: 14,
        rewardText: '立即获得 1 件【改写规则邪道奇物】并随机升阶 2 张牌！',
        effect: { addWarpingRelic: true, upgradeRandomCards: 2 },
      },
      {
        id: 'buy-key-clue',
        label: '以 110 仙石向轮回殿收购【玄金秘钥】',
        detail: '花费 110 灵石',
        goldCost: 110,
        rewardText: '获得【✨ 掌天玄金秘钥】×1 + 恢复 30 点气血',
        effect: { grantHeavenKey: 'golden', hp: 30 },
      },
      {
        id: 'exchange-info',
        label: '互通天庭监察司情报',
        detail: '无代价',
        rewardText: '获得 110 灵石并删去 1 张牌',
        effect: { gold: 110, removeRandomCard: true },
      },
    ],
  },
  {
    id: 'enc-baizao-divine-forge',
    title: '百造山巅 · 混沌炼仙炉',
    worlds: ['immortal'],
    prose: '百造山禁地中央仙火冲霄，炉中剩余的一团太乙精金足以将整套残招彻底升华！',
    choices: [
      {
        id: 'upgrade-four',
        label: '引仙火一口气淬炼四道神通！',
        detail: '损耗 20 点气血控火',
        hpCost: 20,
        rewardText: '随机将牌库中 4 张未升级神通直接升至满阶（+）！',
        effect: { upgradeRandomCards: 4 },
      },
      {
        id: 'forge-double',
        label: '提炼连击剑魄与毒晶',
        detail: '无代价',
        rewardText: '获得【太白剑魄】附魔材 + 95 灵石',
        effect: { addMaterial: 'double-cast', gold: 95 },
      },
    ],
  },
  {
    id: 'enc-immortal-stone-gamble',
    title: '金源仙赌坊 · 太古仙胎原石',
    worlds: ['immortal'],
    prose: '金源仙城最大的赌石坊内，一块布满岁月裂纹的太古混沌石无人敢切——据传内藏真仙法则结晶，亦可能封印着太古凶煞！',
    choices: [
      {
        id: 'cut-chaos-stone',
        label: '豪掷 90 仙石一剑切石！（62% 仙缘暴富 / 38% 凶煞破封）',
        detail: '花费 90 灵石 · 高赔率豪赌',
        goldCost: 90,
        gambleChance: 0.62,
        rewardText: '62% 切出【暗金神通 + 古宝遗物 + 掌天道果】；38% 惊醒凶煞当场开战！',
        gambleFailText: '轰隆巨响！原石炸裂冲出一尊太古凶煞，击败它即可夺回全部秘宝！',
        effect: { addRandomCard: 'mythic', addRelic: true, gainDaoToken: true },
        failEffect: { triggerAmbushTier: 'fury' },
      },
      {
        id: 'resell-quota',
        label: '转手倒卖切石号牌稳赚差价',
        detail: '无代价',
        rewardText: '稳拿 105 灵石与 25 点回血',
        effect: { gold: 105, hp: 25 },
      },
    ],
  },
  {
    id: 'enc-black-wind-pirate',
    title: '黑风海域 · 陨落金仙储物镯',
    worlds: ['immortal'],
    prose: '黑风海眼漩涡边缘漂浮着一枚染血的金仙储物玉镯，四周空间裂缝纵横切割。',
    choices: [
      {
        id: 'snatch-bracelet',
        label: '硬抗空间风刃探手抓镯',
        detail: '损耗 24 点气血',
        hpCost: 24,
        rewardText: '获得 155 灵石 + 1 件【古宝遗物】！',
        effect: { gold: 155, addRelic: true },
      },
      {
        id: 'fish-safe',
        label: '以法力远远摄取外围散落仙丹',
        detail: '无代价',
        rewardText: '恢复 36 点气血，最大气血 +14',
        effect: { hp: 36, maxHp: 14 },
      },
    ],
  },
  {
    id: 'enc-karma-quhun',
    title: '嘉元城外 · 煞丹曲魂',
    worlds: ['mortal'],
    prose: '破庙阴风阵阵，当年墨大夫炼制的铁奴曲魂正静立暗影之中，额间隐隐透出一丝金丹煞纹。若以神念温养带至灵界，必能炼成镇场煞傀！',
    choices: [
      {
        id: 'tame-quhun',
        label: '【跨幕人物线】以神念收服曲魂并温养煞丹',
        detail: '损耗 8 点气血 · 种下【曲魂因果】',
        hpCost: 8,
        rewardText: '获 35 灵石并种下【曲魂金丹傀儡】因果（飞升第二幕灵界时觉醒，赠仙品神通+并永久+14气血上限！）',
        effect: { hp: -8, gold: 35, plantKarmaSeed: 'seed-quhun' },
      },
      {
        id: 'extract-sha',
        label: '抽离其体内残余煞气淬炼本命神通',
        detail: '无代价',
        rewardText: '随机升阶 2 张神通牌',
        effect: { upgradeRandomCards: 2 },
      },
    ],
  },
  {
    id: 'enc-karma-xiedao',
    title: '雷鸣大陆 · 沉睡蟹道人',
    worlds: ['spirit'],
    prose: '古魔遗迹深处盘坐着一尊通体暗金、双目紧闭的神秘傀儡——正是来历通天的【蟹道人】！只需以灵石注满其胸口雷核，便可带往真仙界苏醒道祖残威。',
    choices: [
      {
        id: 'awaken-xiedao',
        label: '【跨幕人物线】耗 65 灵石为蟹道人注满雷核',
        detail: '花费 65 灵石 · 种下【蟹道人因果】',
        goldCost: 65,
        rewardText: '获 1 份雷纹附魔材并种下【蟹道人】因果（飞升第三幕仙界时苏醒：永久+20气血上限，并赠【玄天钻晶】神通！）',
        effect: { gold: -65, addMaterial: 'thunder-mark', plantKarmaSeed: 'seed-xiedao' },
      },
      {
        id: 'study-puppet',
        label: '临摹其躯壳上的太古雷阵铭文',
        detail: '无代价',
        rewardText: '随机获得 1 张宝品神通并恢复 22 点气血',
        effect: { addRandomCard: 'rare', hp: 22 },
      },
    ],
  },
  {
    id: 'enc-huazhi-garden',
    title: '花枝洞天 · 万年灵药大丰收',
    worlds: ['immortal'],
    prose: '洞天药园内早年栽下的仙草在绿液滋养下尽数成熟，异香扑鼻，霞光凝成龙虎之形。',
    choices: [
      {
        id: 'body-swallow-orchard',
        label: '【体修专属】连根鲸吞万年龙血果，冲开十二玄仙窍！',
        detail: '体修专属宿命秘选',
        reqLineage: 'body',
        rewardText: '最大气血永久 +36、满额回血 60 点并随机获得 1 张【玄天钻晶】神通！',
        effect: { maxHp: 36, hp: 60, addRandomCard: 'supreme' },
      },
      {
        id: 'swallow-raw',
        label: '鲸吞整株万年血杏改造仙躯',
        detail: '无代价',
        rewardText: '永久提升 +26 最大气血上限，并恢复 50 点气血！',
        effect: { maxHp: 26, hp: 50 },
      },
      {
        id: 'refine-methods',
        label: '借药力顿悟异派仙术（开放辅修三选一）',
        detail: '无代价',
        rewardText: '进入【辅修心法/高阶神通】领悟界面并获 80 灵石',
        effect: { offerSecondaryMethod: true, gold: 80 },
      },
    ],
  },
];

export function pickEncounter(run: RunState, rngNext: () => number): EncounterDef {
  const world = getWorldByAct(run.act);
  const root = getRootById(run.rootId);

  // 若携带人界种下的银月因果且初入灵界尚未触发重逢，优先触发跨界因果回收奇遇！
  const yinyueSeed = run.karmaSeeds?.find((s) => s.id === 'seed-yinyue' && !s.hatched);
  if (world === 'spirit' && yinyueSeed) {
    const payoff = ENCOUNTERS.find((e) => e.id === 'enc-karma-yinyue-payoff');
    if (payoff) return payoff;
  }

  const pool = ENCOUNTERS.filter((e) => {
    if (e.reqKarmaSeed) return false;
    if (e.worlds && !e.worlds.includes(world)) return false;
    if (e.acts && !e.acts.includes(run.act)) return false;
    return true;
  });

  const list = pool.length ? pool : ENCOUNTERS.filter((e) => !e.reqKarmaSeed);
  const chosen = list[Math.floor(rngNext() * list.length)];

  // 过滤出当前角色满足隐藏条件（道统/灵根）的可见选项，让专属隐藏选项真正成为惊喜特权！
  return {
    ...chosen,
    choices: chosen.choices.filter((ch) => {
      if (ch.reqLineage && ch.reqLineage !== run.lineage) return false;
      if (ch.reqRootElement && !root.elements.includes(ch.reqRootElement)) return false;
      return true;
    }),
  };
}
