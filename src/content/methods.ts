import type { AchievementDef, DailyMutatorDef, SecondaryMethodDef, SecondaryMethodId } from '../core/types';

export const SECONDARY_METHODS: Record<SecondaryMethodId, SecondaryMethodDef> = {
  'method-venom-sword': {
    id: 'method-venom-sword',
    name: '《万毒淬剑录》',
    unlockLineage: 'alchemy',
    badge: '毒剑',
    description: '你的所有金/雷系攻击每命中 1 段额外附加 2 层【丹毒】；解锁丹谷牌池掉落。',
  },
  'method-blood-blade': {
    id: 'method-blood-blade',
    name: '《血神经·拔剑篇》',
    unlockLineage: 'demon',
    badge: '魔剑',
    description: '战中每次主动燃血或献祭上限，立即获得 2 层【剑意】并置入 1 张 0 费【御剑术】；解锁魔渊牌池掉落。',
  },
  'method-thunder-array': {
    id: 'method-thunder-array',
    name: '《九宫引雷诀》',
    unlockLineage: 'sword',
    badge: '雷阵',
    description: '场上每座【阵盘】回合末触发时，额外降下 7 点穿甲落雷并注入【雷印】；解锁剑宗牌池掉落。',
  },
  'method-thorns-poison': {
    id: 'method-thorns-poison',
    name: '《玄冥反毒甲》',
    unlockLineage: 'alchemy',
    badge: '毒甲',
    description: '敌方每次攻击被你的【护体罡气】抵挡时，反染 5 层【丹毒】；解锁丹谷牌池掉落。',
  },
  'method-demon-furnace': {
    id: 'method-demon-furnace',
    name: '《焚心炼阵功》',
    unlockLineage: 'array',
    badge: '魔阵',
    description: '每消耗 1 张牌，获得 8 点【护体罡气】并令场上所有阵盘伤害 +2；解锁阵山牌池掉落。',
  },
  'method-pill-sword': {
    id: 'method-pill-sword',
    name: '《百草御剑真解》',
    unlockLineage: 'sword',
    badge: '丹剑',
    description: '每次恢复气血或打出 0 费牌时，获得 1 层【剑意】并对敌射出 5 点飞剑穿刺；解锁剑宗牌池掉落。',
  },
  'method-array-sword': {
    id: 'method-array-sword',
    name: '《天星剑壁录》',
    unlockLineage: 'array',
    badge: '阵剑',
    description: '每层【剑意】额外使你获得的护体罡气 +1；每布下 1 座阵盘立即获得 3 层【剑意】；解锁阵山牌池掉落。',
  },
  'method-plague-demon': {
    id: 'method-plague-demon',
    name: '《九幽腐骨魔功》',
    unlockLineage: 'demon',
    badge: '瘟魔',
    description: '每次主动燃血或消耗卡牌，给敌方施加 5 层【丹毒】并引爆 1 次 50% 毒伤；解锁魔渊牌池掉落。',
  },
  'method-fortress-alchemy': {
    id: 'method-fortress-alchemy',
    name: '《玄黄药王阵经》',
    unlockLineage: 'array',
    badge: '丹阵',
    description: '场上每座【阵盘】回合末额外为你恢复 3 点气血并给敌方附加 3 层【丹毒】；解锁阵山牌池掉落。',
  },
  'method-blood-pill': {
    id: 'method-blood-pill',
    name: '《血灵芝生肌术》',
    unlockLineage: 'alchemy',
    badge: '血丹',
    description: '你的所有直接攻击附带 20% 吸血（单次上限 6 点），且敌方每有 10 层丹毒受击伤害 +10%；解锁丹谷牌池掉落。',
  },
  'method-iron-body': {
    id: 'method-iron-body',
    name: '《金刚不坏玄体》',
    unlockLineage: 'body',
    badge: '炼体',
    description: '解锁体修牌池！每次打出【守御】神通额外获得 3 层【反震金身】与 3 点护体罡气！',
  },
};

export const SECONDARY_METHOD_LIST = Object.values(SECONDARY_METHODS);

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach-one-strike-80',
    name: '一剑开天门',
    conditionText: '单张神通在一次出手内造成 ≥ 75 点总伤害',
    unlockText: '解锁暗金禁术《太古诛仙四剑阵》进入掉落池',
  },
  {
    id: 'ach-dying-boss',
    name: '向死而生',
    conditionText: '剩余气血 ≤ 18 点时极限击败任意幕守关 Boss',
    unlockText: '解锁暗金古宝【逆命天珠】（气血≤45%时伤害+40%）',
  },
  {
    id: 'ach-poison-50',
    name: '万毒仙尊',
    conditionText: '令单个敌人同时承受 ≥ 40 层【丹毒】',
    unlockText: '解锁暗金古宝【神农百草鞭】（丹药效果提升50%）',
  },
  {
    id: 'ach-eight-cards',
    name: '八步成诗',
    conditionText: '在单个回合内连续打出 ≥ 7 张神通牌',
    unlockText: '解锁暗金古宝【无影剑穗】（消耗牌回1真元，首回合多抽1牌）',
  },
  {
    id: 'ach-tribulation-slayer',
    name: '逆斩天威',
    conditionText: '不靠硬撑波次，直接将【破境雷劫】气血打空劈碎劫眼',
    unlockText: '解锁暗金古宝【雷帝镇劫印】（开战自带8层剑罡反击）',
  },
  {
    id: 'ach-true-ending',
    name: '凡人问鼎',
    conditionText: '集齐赤血·青木·玄金 3 枚【掌天秘钥】闯入隐藏第四幕，斩破时间道祖【古或今】达成完美真结局',
    unlockText: '永久铭刻生平碑 + 额外赐予 150 轮回道果',
  },
  {
    id: 'ach-iron-wall',
    name: '肉身成圣',
    conditionText: '单场战斗中累计【护体罡气】达到 ≥ 80 点，硬撼天劫不动如山',
    unlockText: '解锁体修传世古宝【梵圣玄仙心】（开战自带 10 层反震金身与 14 点罡气）',
  },
];

export const DAILY_MUTATORS: DailyMutatorDef[] = [
  {
    id: 'mut-all-schools',
    name: '万法皆通',
    description: '打破门户之见，战利品与坊市从第 1 幕起直接混入全部四大道统神通！',
  },
  {
    id: 'mut-chaos-snecko',
    name: '大衍幻世局',
    description: '开局自带奇物【大衍幻世瞳】：每回合多抽 2 张牌，但抽上手的牌费用在 0~2 之间随机变化！',
  },
  {
    id: 'mut-corrupt-branch',
    name: '腐化狂飙',
    description: '开局自带《腐化血魔典》与【枯木逢春枝】：所有运转牌 0 费消耗，且每次消耗随机生成新神通！',
  },
  {
    id: 'mut-spirit-tide',
    name: '灵潮澎湃',
    description: '每回合基础真元上限 +1，但所有敌方强敌最大气血提高 25%。',
  },
  {
    id: 'mut-short-candle',
    name: '残躯逆命',
    description: '初始最大气血减少 18 点，但开局自带 2 件随机古宝遗物与 100 灵石。',
  },
  {
    id: 'mut-glass-sword',
    name: '杀伐证道',
    description: '我方每战自带 3 层【剑意】与【雷印】，敌方初始杀意 +2。',
  },
  {
    id: 'mut-alchemy-boom',
    name: '丹符盛世',
    description: '开局乾坤丹符袋装满 3 件随机丹符，且坊市全场 7 折。',
  },
  {
    id: 'mut-bounty-fiend',
    name: '天煞悬赏',
    description: '所有战斗灵石与古宝掉率翻倍，但所有精英与 Boss 初始护甲与杀意提升！',
  },
  {
    id: 'mut-pioneer-keys',
    name: '掌天先驱',
    description: '开局自带 1 枚【掌天道果】与随机 1 枚【掌天秘钥】，但第 1 幕关底强敌提前进入狂化！',
  },
  // v34.0.0 自定义天道试炼扩展词条（共 15 项可自由组合）
  {
    id: 'mut-four-seals',
    name: '四象灵台',
    description: '每场战斗初始灵印槽上限 +1（4 格灵台，轻松连环相生共鸣）！',
  },
  {
    id: 'mut-rich-start',
    name: '万宝世家',
    description: '开局灵石 +220 且额外获赠 2 件随机传世古宝，开局即豪门！',
  },
  {
    id: 'mut-fast-draw',
    name: '神念如电',
    description: '每回合固定额外多抽 1 张神通牌，但初始最大气血减少 10 点。',
  },
  {
    id: 'mut-dual-cultivation',
    name: '天生双修',
    description: '开局直接随机觉醒 1 门异派辅修心法，第 1 幕即享双道统牌池！',
  },
  {
    id: 'mut-hoarder',
    name: '藏经巨富',
    description: '每次选牌战利品时额外获赠 1 张同名副本，且初始最大气血 +16。',
  },
  {
    id: 'mut-cursed-wealth',
    name: '劫富心魔',
    description: '开局牌库混入 2 张【心魔低语】，但所有战斗灵石收益提高 40%！',
  },
];

/** v34.0.0 自定义试炼编码/解码：将种子 + 勾选词条打包为短分享码 WD34-... */
export function encodeCustomRunCode(seed: number, mutators: string[]): string {
  const mask = DAILY_MUTATORS.reduce((acc, m, idx) => (mutators.includes(m.id) ? acc | (1 << idx) : acc), 0);
  return `WD34-${(seed >>> 0).toString(36).toUpperCase()}-${mask.toString(36).toUpperCase()}`;
}

export function decodeCustomRunCode(code: string): { seed: number; mutators: string[] } | null {
  const m = code.trim().toUpperCase().match(/^WD34-([0-9A-Z]+)-([0-9A-Z]+)$/);
  if (!m) return null;
  const seed = parseInt(m[1], 36);
  const mask = parseInt(m[2], 36);
  if (!Number.isFinite(seed) || !Number.isFinite(mask)) return null;
  const mutators = DAILY_MUTATORS.filter((_, idx) => (mask & (1 << idx)) !== 0).map((d) => d.id);
  return { seed, mutators };
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface AscensionTierDef {
  level: number;
  title: string;
  desc: string;
}

export const MAX_ASCENSION_LEVEL = 20;

/** 天道劫数 1~20 重显式阶梯压制词条（对标 STS A1~A20，叠加生效） */
export const ASCENSION_TIERS: AscensionTierDef[] = [
  { level: 1, title: '一重 · 灵压初显', desc: '全敌气血 +14%，敌方攻击威能随重数提升' },
  { level: 2, title: '二重 · 妖风骤起', desc: '全敌气血累计 +28%，精英与首领攻势更凌厉' },
  { level: 3, title: '三重 · 破境涩滞', desc: 'Boss 破境回血效率降低 18%（更考验续航）' },
  { level: 4, title: '四重 · 煞云压境', desc: '全敌气血累计 +56%，普通与精英攻防全面拔高' },
  { level: 5, title: '五重 · 天魔缠身', desc: '开局初始携带 15% 仙窍煞气（更易触发心魔压迫）' },
  { level: 6, title: '六重 · 坊市紧俏', desc: '全敌气血累计 +84%，坊市商品整体涨价 10%' },
  { level: 7, title: '七重 · 精英金身', desc: '精英与秘境凶煞首回合自带护体灵障（12% 最大气血）' },
  { level: 8, title: '八重 · 劫雷噬心', desc: '镇幕首领首回合额外获得 2 层杀意攻击力' },
  { level: 9, title: '九重 · 仙路绝险', desc: '全敌气血累计 +126%，非 Boss 战掉落灵石 -12%' },
  { level: 10, title: '十重 · 混沌天威', desc: '镇幕首领首回合额外自带 12% 护盾与 +2 杀意！' },
  { level: 11, title: '十一重 · 丹囊受限', desc: '初始丹囊容量 -1（仅可携 2 枚丹药，致敬 STS A11）' },
  { level: 12, title: '十二重 · 秘境重压', desc: '精英与天怒大能首回合再 +2 杀意攻击力' },
  { level: 13, title: '十三重 · 灵脉枯竭', desc: '镇幕首领战灵石赏金 -20%' },
  { level: 14, title: '十四重 · 道躯损蚀', desc: '开局初始气血上限额外 -6，容错更紧凑' },
  { level: 15, title: '十五重 · 洞府涩息', desc: '洞府调息回血效率降低 15%' },
  { level: 16, title: '十六重 · 奇货居奇', desc: '坊市与灵珍阁全商品价格再涨 12%' },
  { level: 17, title: '十七重 · 凶妖护体', desc: '普通妖修首回合自带 8 点护盾与 +2 杀意' },
  { level: 18, title: '十八重 · 大能绝杀', desc: '精英与天怒大能护体灵障再 +10% 且杀意 +2' },
  { level: 19, title: '十九重 · 仙尊临凡', desc: '镇幕首领护体灵障再 +10% 且杀意 +3' },
  { level: 20, title: '二十重 · 双尊车轮', desc: '终极天劫：每幕斩杀镇幕首领后，无缝迎战第二尊隐藏守关大能（双 Boss 车轮战）！' },
];
