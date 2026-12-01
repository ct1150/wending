import type {
  ActNumber,
  LineageDef,
  LineageId,
  RealmId,
  RootDef,
  StageNumber,
  SupremeLawDef,
  SupremeLawId,
  TrueSpiritDef,
  TrueSpiritId,
  WorldId,
} from '../core/types';

export const REALM_NAMES: Record<RealmId, string> = {
  qi: '炼气期',
  foundation: '筑基期',
  core: '结丹期',
  nascent: '元婴期',
  deity: '化神期',
  void: '炼虚期',
  integration: '合体期',
  mahayana: '大乘期',
  'true-immortal': '真仙境',
  'golden-immortal': '金仙境',
  taiyi: '太乙境',
  daluo: '大罗境',
  'dao-ancestor': '混沌道祖',
  ascended: '混沌道祖',
};

export const WORLD_INFO: Record<
  WorldId,
  {
    id: WorldId;
    name: string;
    shortName: string;
    badge: string;
    energyName: string;
    powerMult: number;
    scrollActs: [ActNumber, ActNumber, ActNumber];
    unlockDesc: string;
  }
> = {
  mortal: {
    id: 'mortal',
    name: '第一幕 · 人界篇（平行三卷随机抽一）',
    shortName: '人界篇',
    badge: '🌏 人界',
    energyName: '真元',
    powerMult: 1,
    scrollActs: [1, 2, 3],
    unlockDesc: '从天南血禁、乱星虚天、坠魔昆吾三张平行人界长卷中随机抽取一张踏入仙途。',
  },
  spirit: {
    id: 'spirit',
    name: '第二幕 · 灵界篇（平行三卷随机抽一）',
    shortName: '灵界篇',
    badge: '🌌 灵界',
    energyName: '元气',
    powerMult: 1.38,
    scrollActs: [4, 5, 6],
    unlockDesc: '觉醒八大真灵血脉之一，随机闯入风元地渊、魔劫圣岛或摩诃雷海征战灵界。',
  },
  immortal: {
    id: 'immortal',
    name: '第三幕 · 仙界篇（平行三卷随机抽一）',
    shortName: '仙界篇',
    badge: '☀️ 仙界',
    energyName: '仙灵力',
    powerMult: 1.78,
    scrollActs: [7, 8, 9],
    unlockDesc: '参悟七大仙界法则之一，随机踏足北寒冥寒、灰界斩尸或金源百造，集齐三钥可杀上第四幕凌霄天庭！',
  },
};

export function getWorldByAct(act: ActNumber): WorldId {
  if (act <= 3) return 'mortal';
  if (act <= 6) return 'spirit';
  return 'immortal';
}

export function getStageByAct(act: ActNumber): StageNumber {
  if (act <= 3) return 1;
  if (act <= 6) return 2;
  if (act <= 9) return 3;
  return 4;
}

export function getWorldPowerMultiplier(act: ActNumber): number {
  if (act === 10) return 1.92;
  return WORLD_INFO[getWorldByAct(act)].powerMult;
}

export const STAGE_REALM_MAP: Record<StageNumber, RealmId> = {
  1: 'qi',
  2: 'void',
  3: 'true-immortal',
  4: 'daluo',
};

export const ACT_REALM_MAP: Record<ActNumber, RealmId> = {
  1: 'qi',
  2: 'core',
  3: 'deity',
  4: 'void',
  5: 'integration',
  6: 'mahayana',
  7: 'true-immortal',
  8: 'taiyi',
  9: 'golden-immortal',
  10: 'daluo',
};

export interface RegionalScrollInfo {
  world: WorldId;
  stage: StageNumber;
  partName: string;
  name: string;
  subtitle: string;
  lawName: string;
  lawDesc: string;
  bossName: string;
  originGate: string;
}

export const ACT_TITLES: Record<ActNumber, RegionalScrollInfo> = {
  // ==================== 第一幕：人界三大平行地域长卷 ====================
  1: {
    world: 'mortal',
    stage: 1,
    partName: '第一幕 · 天南卷',
    name: '第一幕 · 天南血禁卷（人界平行卷·甲）',
    subtitle: '七玄门初入仙途，闯血色禁地采灵药，迎战筑基九霄天劫',
    lawName: '地域天道 · 血禁百草',
    lawDesc: '每场战斗胜利自动恢复 5 点气血；在洞府开炉炼丹额外多回 12 点气血。',
    bossName: '筑基天劫 · 血禁九霄雷',
    originGate: '七玄山门 · 天南仙途起点',
  },
  2: {
    world: 'mortal',
    stage: 1,
    partName: '第一幕 · 乱星卷',
    name: '第一幕 · 乱星虚天卷（人界平行卷·乙）',
    subtitle: '远渡乱星海猎妖取丹，入虚天内殿夺宝鼎，智斗极阴玄骨老魔',
    lawName: '地域天道 · 猎妖悬赏',
    lawDesc: '所有战斗掉落灵石赏金提高 35%，且仙城坊市刷新货架费用减半！',
    bossName: '虚天夺鼎 · 极阴玄骨老魔',
    originGate: '天星海港 · 乱星仙途起点',
  },
  3: {
    world: 'mortal',
    stage: 1,
    partName: '第一幕 · 坠魔卷',
    name: '第一幕 · 坠魔昆吾卷（人界平行卷·丙）',
    subtitle: '探坠魔古谷与大晋昆吾镇魔塔，硬闯空间节点九重破界罡风',
    lawName: '地域天道 · 空间裂隙',
    lawDesc: '每战第 1 回合额外多抽 1 张牌，且每回合打出的首张【消耗】牌返还 1 点真元！',
    bossName: '空间节点 · 破界飞升罡风劫',
    originGate: '晋京仙门 · 坠魔仙途起点',
  },

  // ==================== 第二幕：灵界三大平行地域长卷 ====================
  4: {
    world: 'spirit',
    stage: 2,
    partName: '第二幕 · 天渊卷',
    name: '第二幕 · 风元地渊卷（灵界平行卷·甲）',
    subtitle: '戍守天渊仙城抗击异族，深入地渊血河斩灭血光圣祖化身',
    lawName: '地域天道 · 天渊军功',
    lawDesc: '本幕每击败 1 名精英或秘境凶煞，额外永久提升 +9 点最大气血上限！',
    bossName: '地渊血祭 · 血光圣祖化身',
    originGate: '飞仙台 · 天渊卫戍起点',
  },
  5: {
    world: 'spirit',
    stage: 2,
    partName: '第二幕 · 魔劫卷',
    name: '第二幕 · 魔劫圣岛卷（灵界平行卷·乙）',
    subtitle: '魔界大军入侵风元大陆，驰援圣岛力斩真魔始祖涅槃真身',
    lawName: '地域天道 · 真魔侵染',
    lawDesc: '煞气激荡：我方所有直接攻击伤害提高 18%，且每次主动燃血额外获得 6 点护体罡气！',
    bossName: '圣岛魔灾 · 涅槃圣祖真身',
    originGate: '倚天仙城 · 抗魔前线起点',
  },
  6: {
    world: 'spirit',
    stage: 2,
    partName: '第二幕 · 雷海卷',
    name: '第二幕 · 摩诃雷海卷（灵界平行卷·丙）',
    subtitle: '横渡摩诃狂雷海与螟虫母巢，登飞升仙台硬撼九九紫霄灭仙雷劫',
    lawName: '地域天道 · 狂雷淬道',
    lawDesc: '战斗中你每打出第 4 张牌，自动引落 18 点九霄狂雷轰击敌方并为你凝结 6 点护体罡气！',
    bossName: '飞升仙界 · 九九紫霄灭仙雷劫',
    originGate: '摩诃渡口 · 雷海问鼎起点',
  },

  // ==================== 第三幕：仙界三大平行地域长卷 ====================
  7: {
    world: 'immortal',
    stage: 3,
    partName: '第三幕 · 北寒卷',
    name: '第三幕 · 北寒冥寒卷（仙界平行卷·甲）',
    subtitle: '初临北寒仙域闯冥寒仙府，夺太乙道果剑斩北寒宫主萧晋寒',
    lawName: '地域天道 · 玄冰仙窍',
    lawDesc: '回合结束时每留存 1 点未消耗的仙灵力，下回合开始自动凝结 14 点护体罡气！',
    bossName: '冥寒夺道 · 北寒宫主萧晋寒',
    originGate: '北寒仙域 · 烛龙山门起点',
  },
  8: {
    world: 'immortal',
    stage: 3,
    partName: '第三幕 · 灰界卷',
    name: '第三幕 · 灰界斩尸卷（仙界平行卷·乙）',
    subtitle: '陷落灰界与真言门遗迹，涤荡九幽死气，渡大罗斩三尸心魔劫',
    lawName: '地域天道 · 灰煞洗锋',
    lawDesc: '战斗中每次消耗卡牌，本场战斗你的直接攻击伤害永久累加 +6%！',
    bossName: '斩三尸劫 · 大罗恶尸斩道魔君',
    originGate: '阴括仙城 · 灰界破劫起点',
  },
  9: {
    world: 'immortal',
    stage: 3,
    partName: '第三幕 · 金源卷',
    name: '第三幕 · 金源百造卷（仙界平行卷·丙）',
    subtitle: '纵横金源仙域与百造山秘境，对决轮回殿法则暗主证道大罗',
    lawName: '地域天道 · 仙器共鸣',
    lawDesc: '所有本命法宝充能需求减少 1 点（最低 3），且每次祭出法宝额外抽 1 张牌！',
    bossName: '轮回暗主 · 六道蛟三法则身',
    originGate: '金源仙城 · 百造寻仙起点',
  },

  // ==================== 隐藏第四幕：三钥齐聚 · 凌霄天庭决战 ====================
  10: {
    world: 'immortal',
    stage: 4,
    partName: '终幕 · 凌霄天庭',
    name: '隐藏终幕 · 凌霄菩提宴（决战时间道祖）',
    subtitle: '赤血·青木·玄金三枚掌天秘钥合一！轰开中土南天门，决战混沌时间道祖【古或今】！',
    lawName: '混沌天道 · 掌天破界',
    lawDesc: '三钥共鸣护主：每回合基础仙灵力额外 +1，且每回合初恢复 8 点气血！',
    bossName: '天庭之主 · 时间道祖古或今',
    originGate: '中土南天门 · 终极问鼎仙台',
  },
};

export const TRUE_SPIRITS: Record<TrueSpiritId, TrueSpiritDef> = {
  'spirit-phoenix': {
    id: 'spirit-phoenix',
    name: '真灵血脉 · 天凤真血',
    badge: '天凤',
    description: '每回合首次燃血或受击损血时，立即恢复 10 点气血并对敌方施加 5 层【丹毒】；每战胜利额外回 6 血。',
  },
  'spirit-peacock': {
    id: 'spirit-peacock',
    name: '真灵血脉 · 五色孔雀法相',
    badge: '孔雀',
    description: '五行灵印槽上限突破至 4 格！每次触发灵印共鸣轰出 15 点五色神光穿甲真伤，每回合首次共鸣额外回 1 元气！',
  },
  'spirit-roc': {
    id: 'spirit-roc',
    name: '真灵血脉 · 惊蛰雷鹏金身',
    badge: '雷鹏',
    description: '每场战斗开局自带 3 层【剑意】与 14 点【护体罡气】，且你的所有直接攻击伤害永久提高 20%！',
  },
  'spirit-dragon': {
    id: 'spirit-dragon',
    name: '真灵血脉 · 五爪金龙皇血',
    badge: '真龙',
    description: '觉醒时永久 +22 最大气血！每场战斗第 1、3、5 回合额外获得 1 点元气与 12 点【护体罡气】！',
  },
  'spirit-luohou': {
    id: 'spirit-luohou',
    name: '真灵血脉 · 太古罗睺噬魂相',
    badge: '罗睺',
    description: '战斗中每次【消耗】卡牌，立即对敌轰出 13 点穿甲噬魂伤并为你恢复 4 点气血！',
  },
  'spirit-giant-ape': {
    id: 'spirit-giant-ape',
    name: '真灵血脉 · 山岳巨猿战体',
    badge: '巨猿',
    description: '每当你单次获得 ≥10 点护体罡气时，巨猿踏地反震敌方 12 点伤害并叠加 1 层【剑意】！',
  },
  'spirit-xuanwu': {
    id: 'spirit-xuanwu',
    name: '真灵血脉 · 北冥玄武圣甲',
    badge: '玄武',
    description: '回合结束保留 50% 未消耗护体罡气；且每回合开始时按当前护体罡气的 30% 对敌造成玄冰震击！',
  },
  'spirit-sky-fox': {
    id: 'spirit-sky-fox',
    name: '真灵血脉 · 九尾天狐幻相',
    badge: '天狐',
    description: '每战首次遭受直接攻击伤血时幻影闪避完全免伤，反手令敌方陷入 2 层【虚弱】与【破绽】并抽 2 张牌！',
  },
};

export const TRUE_SPIRIT_LIST = Object.values(TRUE_SPIRITS);

export const SUPREME_LAWS: Record<SupremeLawId, SupremeLawDef> = {
  'supreme-time': {
    id: 'supreme-time',
    name: '至尊法则 · 时间法则（大五行幻世诀）',
    badge: '时间法则',
    description: '每逢单数回合（第1/3/5…）你打出的首张非消耗牌凝聚【光阴幻影】0 费再结算 1 次！第 3 回合令敌陷入 2 层破绽与虚弱。',
  },
  'supreme-space': {
    id: 'supreme-space',
    name: '至尊法则 · 空间法则（洞天镇界）',
    badge: '空间法则',
    description: '空间撕裂无视敌方首击减伤玄甲！每回合额外多抽 1 张牌，且每次直接攻击额外附带 28% 穿甲空间真伤！',
  },
  'supreme-samsara': {
    id: 'supreme-samsara',
    name: '至尊法则 · 轮回法则（六道轮回盘）',
    badge: '轮回法则',
    description: '每次消耗卡牌或主动燃血获 8 点罡气与 5 点气血（每回合前 2 次回 1 仙灵力）；每战首次致命伤逆转轮回回 45% 血！',
  },
  'supreme-thunder': {
    id: 'supreme-thunder',
    name: '仙界大道 · 九天都篆雷道',
    badge: '毁灭雷道',
    description: '你每打出 1 张攻击或阵盘神通，额外引落 20 点穿甲仙雷轰击敌方，每回合前 2 次落雷额外施加 1 层【破绽】！',
  },
  'supreme-creation': {
    id: 'supreme-creation',
    name: '仙界大道 · 掌天造化生机道',
    badge: '造化大道',
    description: '你的所有【丹毒】层数与【回血】效果提高 45%；每回合开始时自动对敌施加 9 层丹毒并为你恢复 8 点气血！',
  },
  'supreme-devour': {
    id: 'supreme-devour',
    name: '仙界大道 · 混洞吞噬魔道',
    badge: '吞噬大道',
    description: '每回合你打出的首张 ≥2 费神通立即返还 2 点仙灵力，并吞噬敌方 18 点气血等量化为你的护体罡气！',
  },
  'supreme-sword': {
    id: 'supreme-sword',
    name: '仙界大道 · 青元无量剑域',
    badge: '极剑大道',
    description: '每战开局自动展开永续【青元仙剑域】（每回合末 26 伤 + 14 盾），且每层【剑意】提供的增伤翻倍！',
  },
};

export const SUPREME_LAW_LIST = Object.values(SUPREME_LAWS);

export const LINEAGES: Record<LineageId, LineageDef> = {
  sword: {
    id: 'sword',
    name: '青元剑道 · 剑修',
    sect: '青元剑宗',
    title: '一剑破万法',
    description: '分化三条剑途：① 零费御剑连击流、② 藏锋翻倍剑意一剑核爆流、③ 止水剑阵反伤流。',
    primaryElements: ['metal', 'thunder'],
    baseHp: 78,
    starterMethodName: '《青元剑诀》',
    starterMethodDesc: '每回合第 3 张金/雷系神通额外获得 1 层剑意、5 点护体罡气并抽 1 牌。',
    starterTreasureId: 'tr-sword-box',
    starterDeck: [
      'sw-slash', 'sw-slash', 'sw-slash', 'sw-slash',
      'sw-ward', 'sw-ward', 'sw-ward',
      'sw-focus', 'sw-flying', 'sw-thunder-pierce',
    ],
    unlockCost: 0,
  },
  demon: {
    id: 'demon',
    name: '玄阴煞道 · 魔修',
    sect: '六道魔宗',
    title: '燃血逆天命',
    description: '分化三条魔途：① 半血狂战斩杀流、② 焚牌献祭万魔墓地流、③ 主动养心魔吞咒核爆流。',
    primaryElements: ['sha', 'fire'],
    baseHp: 84,
    starterMethodName: '《梵圣真魔功》',
    starterMethodDesc: '战中每次主动燃血，立即获得 4 点护体罡气；斩杀敌人回 5 血并永久 +1 最大气血。',
    starterTreasureId: 'tr-soul-banner',
    starterDeck: [
      'dm-claw', 'dm-claw', 'dm-claw', 'dm-claw',
      'dm-blood-shield', 'dm-blood-shield', 'dm-blood-shield',
      'dm-burn-life', 'dm-devour-heart', 'dm-soul-reap',
    ],
    unlockCost: 0,
  },
  alchemy: {
    id: 'alchemy',
    name: '药园虫谷 · 丹修',
    sect: '黄枫百草谷',
    title: '掌天催百草',
    description: '分化三条丹途：① 万毒翻倍引爆流、② 零费搓丸机关枪连发流、③ 奇虫回春溢血转盾毒流。',
    primaryElements: ['wood', 'fire'],
    baseHp: 78,
    starterMethodName: '《百毒噬金真经》',
    starterMethodDesc: '触发【木火相生】时，额外给敌方施加 3 层丹毒并恢复 3 点气血；丹符药效提升 50%。',
    starterTreasureId: 'tr-pill-furnace',
    starterDeck: [
      'al-thorn', 'al-thorn', 'al-thorn',
      'al-mist-guard', 'al-mist-guard', 'al-mist-guard',
      'al-brew-toxin', 'al-brew-toxin', 'al-flame-spark', 'al-detonate',
    ],
    unlockCost: 40,
  },
  array: {
    id: 'array',
    name: '大衍天星 · 阵修',
    sect: '天星阵山',
    title: '阵镇三千界',
    description: '分化三条阵途：① 多阵盘永动炮台流、② 护盾翻倍一击盾反流、③ 速铺拆阵泄能核弹流。',
    primaryElements: ['earth', 'water'],
    baseHp: 80,
    starterMethodName: '《大衍九宫镇岳录》',
    starterMethodDesc: '每回合结束时保留至多 9 点未消耗的护体罡气；场上每座阵盘令获盾量 +1。',
    starterTreasureId: 'tr-xuanhuang-tower',
    starterDeck: [
      'ar-stone-strike', 'ar-stone-strike', 'ar-stone-strike',
      'ar-earth-wall', 'ar-earth-wall', 'ar-earth-wall', 'ar-earth-wall',
      'ar-turret-setup', 'ar-water-mirror', 'ar-shield-slam',
    ],
    unlockCost: 60,
  },
  body: {
    id: 'body',
    name: '梵圣玄仙 · 体修',
    sect: '明王炼体殿',
    title: '肉身证玄仙',
    description: '分化三条体途：① 金身反震荆棘流、② 护体罡气蓄力崩山重拳流、③ 仙窍锻体以血换盾越战越勇流。',
    primaryElements: ['earth', 'metal'],
    baseHp: 84,
    starterMethodName: '《梵圣真魔锻体诀》',
    starterMethodDesc: '每战开场自带 4 层金身反震，每次靠卡牌获得护体罡气额外叠加 1 层金身反震！',
    starterTreasureId: 'tr-vansheng-armor',
    starterDeck: [
      'bd-iron-fist', 'bd-iron-fist', 'bd-iron-fist', 'bd-iron-fist',
      'bd-golden-skin', 'bd-golden-skin', 'bd-golden-skin', 'bd-golden-skin',
      'bd-thorns-stance', 'bd-mountain-breaker',
    ],
    unlockCost: 80,
  },
};

export const ROOTS: RootDef[] = [
  {
    id: 'root-heaven-sword',
    name: '庚金剑骨天灵根',
    grade: '天灵根',
    elements: ['metal', 'thunder'],
    initialSeal: 'metal',
    description: '庚金锐气天成，开战自带一枚【金印】，极易触发金雷惊蛰。',
    passiveText: '每战自带【金印】；战利品更易出现金/雷神通，最大气血 +4。',
    bonusMaxHp: 4,
  },
  {
    id: 'root-wood-fire',
    name: '青木离火真灵根',
    grade: '真灵根',
    elements: ['wood', 'fire'],
    initialSeal: 'wood',
    description: '木火相生，生机绵长，开战自带一枚【木印】。',
    passiveText: '每战自带【木印】；最大气血 +10。',
    bonusMaxHp: 10,
  },
  {
    id: 'root-xuanwu',
    name: '玄水厚土真灵根',
    grade: '真灵根',
    elements: ['earth', 'water'],
    initialSeal: 'earth',
    description: '山泽通气，根基浑厚，开战自带一枚【土印】。',
    passiveText: '每战自带【土印】；最大气血 +12。',
    bonusMaxHp: 12,
  },
  {
    id: 'root-thunder',
    name: '辟邪神雷异灵根',
    grade: '异灵根',
    elements: ['thunder', 'metal'],
    initialSeal: 'thunder',
    description: '辟邪神雷亲和之体，开战自带一枚【雷印】，首回合灵气充盈。',
    passiveText: '每战自带【雷印】；每场战斗第 1 回合额外获得 1 点真元。',
    bonusQi: 1,
  },
  {
    id: 'root-demon-fetus',
    name: '玄阴天煞魔胎',
    grade: '魔胎',
    elements: ['sha', 'fire'],
    initialSeal: 'sha',
    description: '天生亲近幽冥真魔气，开战自带一枚【煞印】，肉身强横。',
    passiveText: '每战自带【煞印】；最大气血 +10。',
    bonusMaxHp: 10,
  },
  {
    id: 'root-mixed-five',
    name: '凡人四属性伪灵根',
    grade: '伪灵根',
    elements: ['metal', 'wood', 'water', 'fire', 'earth'],
    initialSeal: 'water',
    description: '韩老魔同款驳杂伪灵根，实则暗合大五行幻世之机，集齐三色五行印即可逆天改命！',
    passiveText: '触发任意灵印共鸣时额外抽 1 张牌；集齐 3 种不同五行印即爆【五行混元】！',
    mixedFiveBonus: true,
  },
];

export const LINEAGE_LIST = Object.values(LINEAGES);

export function getRootById(id: string): RootDef {
  return ROOTS.find((r) => r.id === id) ?? ROOTS[0];
}
