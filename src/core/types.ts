export type ElementTag = 'metal' | 'wood' | 'water' | 'fire' | 'earth' | 'thunder' | 'sha' | 'none';
export type SealType = Exclude<ElementTag, 'none'>;

/** 1~3 人界三平行卷 | 4~6 灵界三平行卷 | 7~9 仙界三平行卷 | 10 隐藏第四幕·凌霄天庭 */
export type ActNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type StageNumber = 1 | 2 | 3 | 4;
export type WorldId = 'mortal' | 'spirit' | 'immortal';
export type RunMode = 'standard' | 'wild' | 'daily' | 'boss-rush' | 'custom';
export type HeavenKeyId = 'crimson' | 'verdant' | 'golden';
export type KarmaSeedId = 'egg-tihun' | 'egg-beetle' | 'seed-yinyue' | 'seed-palm-vial' | 'seed-quhun' | 'seed-xiedao';
export type NodeAnomalyId = 'spirit-gorge' | 'ancient-fiend' | 'hermit-trove';
export type MetaTalentId = 'gold' | 'hp' | 'abode' | 'shop' | 'pouch' | 'luck';

export type TrueSpiritId =
  | 'spirit-phoenix'
  | 'spirit-peacock'
  | 'spirit-roc'
  | 'spirit-dragon'
  | 'spirit-luohou'
  | 'spirit-giant-ape'
  | 'spirit-xuanwu'
  | 'spirit-sky-fox';

export type SupremeLawId =
  | 'supreme-time'
  | 'supreme-space'
  | 'supreme-samsara'
  | 'supreme-thunder'
  | 'supreme-creation'
  | 'supreme-devour'
  | 'supreme-sword';

export interface TrueSpiritDef {
  id: TrueSpiritId;
  name: string;
  badge: string;
  description: string;
}

export interface SupremeLawDef {
  id: SupremeLawId;
  name: string;
  badge: string;
  description: string;
}

export type LineageId = 'sword' | 'demon' | 'alchemy' | 'array' | 'body';
export type CardType = 'attack' | 'defense' | 'skill' | 'array' | 'forbidden' | 'curse';
export type CardRarity = 'starter' | 'common' | 'rare' | 'mythic' | 'supreme' | 'curse';

export type EnchantId =
  | 'swift'
  | 'double-cast'
  | 'leech-life'
  | 'toxic-edge'
  | 'innate'
  | 'spirit-surge'
  | 'shield-echo'
  | 'thunder-mark';

export interface EnchantDef {
  id: EnchantId;
  name: string;
  materialName: string;
  description: string;
  badge: string;
}

export interface CardEffect {
  damage?: number;
  hits?: number;
  pierce?: boolean;
  aoe?: boolean;
  block?: number;
  draw?: number;
  gainQi?: number;
  heal?: number;
  selfHpCost?: number;
  maxHpCost?: number;
  gainMaxHp?: number;
  poison?: number;
  detonatePoison?: number;
  multiplyPoison?: number;          // 丹毒倍增子流派
  vulnerable?: number;
  weak?: number;
  swordIntent?: number;
  doubleSwordIntent?: boolean;      // 蓄剑一击核爆流：当前剑意直接翻倍
  consumeSwordIntent?: boolean;
  damagePerSwordIntent?: number;
  damagePerBlock?: number;
  doubleBlock?: boolean;            // 镇岳叠盾流：当前护体罡气翻倍
  damagePerCardPlayed?: number;     // 搓丸/飞剑连击流：按本回合已出牌数追加伤害
  lowHpBonusMult?: number;          // 魔修压血狂战流：气血≤50%时伤害倍率
  addCurseToHand?: string;          // 养魔吞咒流：往手牌塞入心魔换超模收益
  arrayPower?: {
    id: string;
    name: string;
    damagePerTurn?: number;
    blockPerTurn?: number;
    poisonPerTurn?: number;
  };
  retainBlock?: boolean;
  addCardsToHand?: string[];
  addCurseToDiscard?: string;
  exhaustCursesInHand?: boolean;
  damagePerExhaustedCurse?: number;
  extraSeal?: SealType;
  xCost?: boolean;
  xHitsBase?: number;
  xPoisonDetonate?: boolean;
  counterAura?: number;
  exhaustRandomHand?: number;
  damagePerExhausted?: number;
  detonateAllArrays?: number;
  scry?: number;
  upgradeHandPick?: number;
  copyHandPick?: number;
  retainGrowthDmg?: number;
  exhaustHandPick?: { gainQi?: number; draw?: number; block?: number };
}

export interface CardDef {
  id: string;
  name: string;
  lineage: LineageId | 'neutral' | 'curse';
  type: CardType;
  rarity: CardRarity;
  element: ElementTag;
  cost: number;
  exhaust?: boolean;
  ethereal?: boolean;
  innate?: boolean;
  retain?: boolean;
  tokenOnly?: boolean;
  unlockAchievement?: string;
  description: string;
  effect: CardEffect;
  upgradeName?: string;
  upgradeCost?: number;
  upgradeDescription?: string;
  upgradeEffect?: Partial<CardEffect>;
}

export interface CardInstance {
  uid: string;
  defId: string;
  upgraded: boolean;
  enchant?: EnchantId;
  chaosCost?: number; // 大衍幻世瞳（混乱随机费用 0~2）
  retainedBonusDmg?: number; // 单卡【保留】蓄势增伤累计
  freeThisTurn?: boolean; // 夺回被窃牌本回合 0 费
}

export interface RootDef {
  id: string;
  name: string;
  grade: '天灵根' | '异灵根' | '真灵根' | '伪灵根' | '魔胎';
  elements: SealType[];
  initialSeal: SealType;
  description: string;
  passiveText: string;
  bonusMaxHp?: number;
  bonusQi?: number;
  mixedFiveBonus?: boolean;
}

export interface LineageDef {
  id: LineageId;
  name: string;
  sect: string;
  title: string;
  description: string;
  primaryElements: SealType[];
  baseHp: number;
  starterMethodName: string;
  starterMethodDesc: string;
  starterTreasureId: string;
  starterDeck: string[];
  unlockCost: number;
}

export type SecondaryMethodId =
  | 'method-venom-sword'
  | 'method-blood-blade'
  | 'method-thunder-array'
  | 'method-thorns-poison'
  | 'method-demon-furnace'
  | 'method-pill-sword'
  | 'method-array-sword'
  | 'method-plague-demon'
  | 'method-fortress-alchemy'
  | 'method-blood-pill'
  | 'method-iron-body';

export interface SecondaryMethodDef {
  id: SecondaryMethodId;
  name: string;
  unlockLineage: LineageId;
  badge: string;
  description: string;
}

export interface ConsumableDef {
  id: string;
  name: string;
  kind: 'pill' | 'talisman';
  rarity: 'common' | 'rare';
  icon: string;
  price: number;
  passiveRevive?: boolean;
  description: string;
}

export interface TreasureDef {
  id: string;
  name: string;
  rarity: 'common' | 'rare' | 'mythic';
  lineage?: LineageId | 'neutral';
  maxCharge: number;
  description: string;
  effect: CardEffect;
}

export type RelicHook =
  | 'start-qi'
  | 'start-block'
  | 'start-draw'
  | 'sword-cascade'
  | 'poison-boost'
  | 'maxhp-leech-kill'
  | 'abode-heal'
  | 'resonance-amp'
  | 'block-retain-half'
  | 'curse-power'
  | 'gold-magnet'
  | 'tribulation-ward'
  | 'heal-after-battle'
  | 'maxhp-pickup'
  | 'array-echo'
  | 'counter-start'
  | 'exhaust-qi'
  | 'pill-master'
  | 'dying-fury'
  | 'turn-start-block'
  | 'first-atk-bonus'
  | 'even-turn-qi'
  // === v12.0.0 改写底层规则型邪道奇物 (Build-Warping Relics) ===
  | 'corrupt-skills'     // 《腐化血魔典》：所有运转牌 0 费，但打出后消耗
  | 'dead-branch'        // 【枯木逢春枝】：每消耗 1 张牌，随机生成 1 张神通入手牌
  | 'chaos-eye'          // 【大衍幻世瞳】：每回合多抽 2 牌，抽到的牌本回合费用随机变为 0~2
  | 'lone-sword-13'      // 【孤鸿剑心佩】：总牌库 ≤14 张时，所有攻防数值 +50%
  | 'fifth-card-echo'    // 【万宝乾坤囊】：每回合第 5 张牌双倍结算并回 1 真元（无法在洞府删牌）
  | 'curse-incinerator'  // 【玄阴尸火珠】：抽到心魔/道伤牌自动焚毁，造成 18 点穿甲伤并补抽 1 牌
  | 'overheal-shield'    // 【长生青木鼎】：战斗中溢出的回血量双倍转化为护体罡气与丹毒
  | 'conserve-qi'        // 【太乙聚元珠】：回合结束未用完的真元保留至下一回合（最多保留 3 点）
  | 'opening-tempest'    // 【惊雷破阵鼓】：每战第 1 回合所有神通费用 -1，但第 1 回合后少抽 1 牌（被抵消或爆发速杀）
  | 'blood-wealth'       // 【散修夺金令】：每持有 60 灵石，直接攻击伤害 +6%
  | 'array-overclock'    // 【天星超载盘】：场上阵盘每回合结算 2 次，但阵盘上限锁为 2 座
  | 'venom-siphon'       // 【百足噬髓蛊】：敌方丹毒结算时，恢复等同毒伤 20% 的气血（上限 14）
  // === v26.0.0 STS2 幕间 Boss 高风险 +1 常驻真元奇物 ===
  | 'boss-energy-no-brew' // 【不灭真火盏】：每回合真元上限 +1，但洞府无法再开炉炼丹回血
  | 'boss-energy-no-gold' // 【断尘问道印】：每回合真元上限 +1，但此后战斗不再掉落灵石
  | 'boss-energy-six-cap' // 【天道玄枷】：每回合真元上限 +1，但每回合至多打出 6 张神通牌
  // === v27.0.0 商业精品扩充：6 件改写规则型古宝钩子 ===
  | 'first-exhaust-echo'  // 【玄光回响玉】：每回合首次消耗卡牌时，真元 +1、护体罡气 +6
  | 'block-carry-draw'    // 【青莲护心灯】：回合末持有 ≥15 点护体罡气，下回合多抽 1 牌
  | 'fourth-card-thunder' // 【九霄引雷鼓】：每回合打出第 4 张牌时，对全体敌人降下 12 点穿甲雷伤
  | 'start-poison'        // 【万毒噬灵戒】：开战自动给敌方施加 6 层丹毒
  | 'start-sword-intent'  // 【太阿养剑匣】：开战自带 3 层剑意
  | 'crisis-revive-burst'; // 【不死涅槃羽】：每战首次气血跌破 35% 时，回 22 气血并获 16 护体罡气

export interface RelicDef {
  id: string;
  name: string;
  rarity: 'common' | 'rare' | 'mythic' | 'law';
  minAct?: number;
  unlockAchievement?: string;
  description: string;
  hook: RelicHook;
  value: number;
}

export type EnemyIntentKind = 'attack' | 'multi-attack' | 'defend' | 'buff' | 'debuff' | 'tribulation-bolt';

export interface EnemyIntent {
  kind: EnemyIntentKind;
  label: string;
  damage?: number;
  hits?: number;
  shredBlockPct?: number;
  block?: number;
  poison?: number;
  vulnerable?: number;
  weak?: number;
  strengthGain?: number;
  addCurse?: string;
}

export type EnemyTraitId =
  | 'pack-howl'
  | 'blood-leech'
  | 'thorns'
  | 'anti-skill'
  | 'stone-shell'
  | 'molt-scales'
  | 'thunder-temper'
  | 'corpse-miasma'
  | 'sword-guard'
  | 'seal-lock'
  | 'totian-rage'
  | 'soul-parasite'
  | 'twin-heads'
  | 'qi-tax'
  | 'phoenix-rebirth'
  | 'black-wind-seal'
  | 'void-turbulence'
  | 'armor-spikes'
  | 'static-overload'
  | 'golden-aegis'
  | 'seven-eyes-gaze'
  | 'blood-sacrifice-aura'
  | 'sunder-fang'
  | 'devour-ward'
  | 'lotus-charm'
  | 'abyss-vortex'
  | 'nirvana-body'
  | 'thunder-scales'
  | 'styx-rot'
  | 'swarm-brood'
  | 'gale-inversion'
  | 'celestial-pressure'
  | 'heavenly-edict'
  | 'undying-marrow'
  | 'spirit-eye-pierce'
  | 'purple-thunder-chain'
  | 'frost-crystal-domain'
  | 'sha-erosion'
  | 'scale-reflect'
  | 'time-stasis'
  | 'nether-siphon'
  | 'mirror-karma'
  | 'celestial-shackle'
  | 'nine-suns-scorch'
  | 'time-river-lord'
  // 第九平行卷（金源百造仙域）新增 5 项独立法则，使全游 50 强敌 50 独立法则！
  | 'gold-puppet-armor'
  | 'forge-heat-wave'
  | 'star-chain-lock'
  | 'myriad-blade-wheel'
  | 'reincarnation-gaze'
  // v22.0.0 STS2 三大高记忆点机制怪法则：半血分裂 / 偷牌大盗 / 蓄力自爆
  | 'slime-split'
  | 'steal-card'
  | 'countdown-bomb';

export interface EnemyTrait {
  id: EnemyTraitId;
  name: string;
  description: string;
  value: number;
}

export interface EnemyPhase2 {
  title: string;
  announcement: string;
  shieldGain: number;
  strengthGain: number;
  intents: EnemyIntent[];
}

export interface EnemyDef {
  id: string;
  name: string;
  title: string;
  act: ActNumber;
  tier: 'normal' | 'elite' | 'fury' | 'boss' | 'tribulation';
  maxHp: number;
  tribulationWaves?: number;
  trait?: EnemyTrait;
  phase2?: EnemyPhase2;
  intents: EnemyIntent[];
  artStyle: 'beast' | 'cultivator' | 'demon' | 'thunder' | 'celestial';
}

export interface EnemyInstance {
  uid: string;
  defId: string;
  name: string;
  title: string;
  tier: EnemyDef['tier'];
  artStyle: EnemyDef['artStyle'];
  hp: number;
  maxHp: number;
  block: number;
  poison: number;
  vulnerable: number;
  weak: number;
  strength: number;
  intentIdx: number;
  trait?: EnemyTrait;
  phase2Triggered?: boolean;
  phase2WardThisTurn?: boolean;
  rebirthUsed?: boolean;
  moltUsed?: boolean;
  splitUsed?: boolean;
  stolenCard?: CardInstance | null;
  bombCountdown?: number;
  firstHitTakenThisTurn?: boolean;
  directHitsTakenThisTurn?: number;
  hpLostThisTurn?: boolean;
  tribulationWave?: number;
  tribulationMaxWaves?: number;
}

export type MapNodeType =
  | 'battle'
  | 'elite'
  | 'fury-elite'
  | 'mystery'
  | 'event'
  | 'abode'
  | 'shop'
  | 'auction'
  | 'remnant'
  | 'boss';

export interface MapNode {
  id: string;
  act: ActNumber;
  row: number;
  col: number;
  type: MapNodeType;
  revealedType?: Exclude<MapNodeType, 'mystery' | 'boss'>;
  anomaly?: NodeAnomalyId;
  label: string;
  nextIds: string[];
  visited: boolean;
}

export interface ActiveArray {
  id: string;
  name: string;
  damagePerTurn: number;
  blockPerTurn: number;
  poisonPerTurn: number;
}

export interface ResonanceEvent {
  name: string;
  detail: string;
  seals: SealType[];
}

export interface MinionState {
  id: string;
  name: string;
  title: string;
  hp: number;
  maxHp: number;
  block: number;
  damage: number;
  healBoss?: number;
  shieldBoss?: number;
  buffBossStr?: number;
  applyVuln?: number;
}

export type CombatTargetId = 'boss' | 'minion' | 'minion2';

export interface CombatPendingChoice {
  kind: 'scry' | 'upgrade-hand' | 'exhaust-hand' | 'copy-hand';
  title: string;
  subtitle: string;
  minSelect: number;
  maxSelect: number;
  cards: CardInstance[];
  sourceCardName: string;
  exhaustBonus?: { gainQi?: number; draw?: number; block?: number };
}

export interface CombatState {
  enemy: EnemyInstance;
  minion?: MinionState | null;
  minion2?: MinionState | null;
  targetMode?: CombatTargetId;
  pendingChoice?: CombatPendingChoice | null;
  turnDamageDealt?: number;
  bestTurnDamage?: number;
  isSandbox?: boolean;
  nodeType: MapNodeType;
  nodeAnomaly?: NodeAnomalyId;
  turn: number;
  qi: number;
  maxQi: number;
  block: number;
  retainBlockThisTurn: boolean;
  swordIntent: number;
  counterAura: number;
  damageBoostPct: number;
  nextResonanceDouble: boolean;
  enemyDmgWeakenPct: number;
  maxSealSlots: number;
  vulnerable: number;
  weak: number;
  seals: SealType[];
  arrays: ActiveArray[];
  drawPile: CardInstance[];
  hand: CardInstance[];
  discardPile: CardInstance[];
  exhaustPile: CardInstance[];
  treasureCharges: Record<string, number>;
  cardsPlayedThisTurn: number;
  attacksPlayedThisTurn?: number;
  swordCardsPlayedThisTurn: number;
  hpSacrificedInCombat: number;
  phoenixTriggeredThisTurn?: boolean;
  peacockQiTriggerCount?: number;
  samsaraQiTriggerCount?: number;
  deadBranchCountThisTurn?: number;
  qiSpentThisTurn?: number;
  staticOverloadTriggeredThisTurn?: boolean;
  lastPlayedCardType?: CardType | null;
  drawLockedThisTurn?: boolean;
  frostQiFrozen?: boolean;
  turnLocked?: boolean;
  shackleTriggeredThisTurn?: boolean;
  firstNonExhaustEchoDone?: boolean;
  firstExhaustEchoDone?: boolean;
  phoenixBurstUsed?: boolean;
  samsaraReviveUsed?: boolean;
  foxDodgeUsed?: boolean;
  lastResonance: ResonanceEvent | null;
  phase2Banner: string | null;
  combatLog: string[];
  outcome: 'ongoing' | 'victory' | 'tribulation-survived' | 'defeat';
}

export interface EncounterEffect {
  gold?: number;
  hp?: number;
  maxHp?: number;
  addRandomCard?: CardRarity;
  addSpecificCard?: string;
  upgradeRandomCards?: number;
  transformStarterCards?: number;
  addCurse?: string;
  addRelic?: boolean;
  addWarpingRelic?: boolean;
  addMaterial?: EnchantId;
  addConsumable?: boolean;
  offerSecondaryMethod?: boolean;
  removeRandomCard?: boolean;
  gainDaoToken?: boolean;
  grantHeavenKey?: HeavenKeyId;
  plantKarmaSeed?: KarmaSeedId;
  triggerAmbushTier?: 'elite' | 'fury';
}

export interface EncounterChoice {
  id: string;
  label: string;
  detail: string;
  reqLineage?: LineageId;
  reqRootElement?: SealType;
  goldCost?: number;
  hpCost?: number;
  maxHpCost?: number;
  rewardText: string;
  effect: EncounterEffect;
  gambleChance?: number;
  gambleFailText?: string;
  failEffect?: EncounterEffect;
}

export interface EncounterDef {
  id: string;
  title: string;
  worlds?: WorldId[];
  acts?: number[];
  reqKarmaSeed?: KarmaSeedId;
  prose: string;
  choices: EncounterChoice[];
}

export type RealmId =
  | 'qi'
  | 'foundation'
  | 'core'
  | 'nascent'
  | 'deity'
  | 'void'
  | 'integration'
  | 'mahayana'
  | 'true-immortal'
  | 'golden-immortal'
  | 'taiyi'
  | 'daluo'
  | 'dao-ancestor'
  | 'ascended';

export type BreakthroughGrade = 'earth' | 'heaven';

export interface RewardState {
  gold: number;
  cardChoices: CardDef[];
  relicReward?: RelicDef;
  treasureReward?: TreasureDef;
  materialReward?: EnchantDef;
  consumableReward?: ConsumableDef;
  methodChoices?: SecondaryMethodDef[];
  trueSpiritChoices?: TrueSpiritDef[];
  supremeLawChoices?: SupremeLawDef[];
  worldAscensionTitle?: string;
  worldAscensionDesc?: string;
  pickedCard: boolean;
  pickedRelic: boolean;
  pickedTreasure: boolean;
  pickedMaterial: boolean;
  pickedConsumable?: boolean;
  pickedMethod?: boolean;
  pickedTrueSpirit?: boolean;
  pickedSupremeLaw?: boolean;
  isBossReward?: boolean;
  breakthroughGrade?: BreakthroughGrade;
  lawChoices?: RelicDef[];
  pickedLaw?: boolean;
  maxHpGained?: number;
  daoTokenGained?: boolean;
  heavenKeyGained?: HeavenKeyId;
}

export interface ShopStock {
  cards: { def: CardDef; price: number; origPrice?: number; onSale?: boolean; sold: boolean }[];
  relics: { def: RelicDef; price: number; sold: boolean }[];
  materials: { def: EnchantDef; price: number; sold: boolean }[];
  consumables: { def: ConsumableDef; price: number; sold: boolean }[];
  isBlackMarket?: boolean;
  heavenKeyShardPrice?: number;
  heavenKeyBought?: boolean;
  purgePrice: number;
  purgeCount: number;
  purged: boolean;
  elixirPrice: number;
  elixirBought: boolean;
  restockPrice: number;
  restockCount: number;
  treasureForgePrice: number;
  treasureForged: boolean;
  pouchExpandPrice: number;
}

export interface AuctionLot {
  id: string;
  name: string;
  description: string;
  price: number;
  kind: 'card' | 'relic' | 'consumable' | 'maxhp' | 'mystery-box' | 'dao-token';
  refId: string;
  claimed: boolean;
}

export type BlessingId =
  | 'gold'
  | 'purge-two'
  | 'gamble-relic'
  | 'mythic-treasure'
  | 'pandora-recast'
  | 'dual-school-start'
  | 'chaos-warping-relic'
  | 'palm-vial-ripen'
  | 'blood-pact-wealth'
  | 'hermit-pouch'
  | 'spirit-egg-companion'
  | 'ancient-mythic-scroll'
  | 'longevity-jade'
  | 'minimalist-blade'
  | 'enchant-master'
  | 'heaven-key-pioneer';

export interface BlessingOption {
  id: BlessingId;
  title: string;
  costText: string;
  rewardText: string;
  category: 'steady' | 'bold' | 'wild';
}

export interface DailyMutatorDef {
  id: string;
  name: string;
  description: string;
}

export interface AchievementDef {
  id: string;
  name: string;
  conditionText: string;
  unlockText: string;
}

export interface PastLifeRemnant {
  generation: number;
  name: string;
  lineage: LineageId;
  stage?: StageNumber;
  act: ActNumber;
  deathCause: string;
  leftCard?: CardInstance;
  leftTreasureId?: string;
}

export interface KarmaSeedState {
  id: KarmaSeedId;
  plantedStage: StageNumber;
  hatched?: boolean;
}

export interface ChallengeTarget {
  challengerName: string;
  seed: number;
  lineage: LineageId;
  runMode: RunMode;
  ascension: number;
  targetWins: number;
  targetMaxHit: number;
  targetStage: StageNumber;
}

export interface RunState {
  version: number;
  seed: number;
  rngState: number;
  combatRngState?: number;
  lootRngState?: number;
  generation: number;
  ascension: number;
  runMode?: RunMode;
  name: string;
  lineage: LineageId;
  secondaryMethod: SecondaryMethodId | null;
  secondSecondaryMethod?: SecondaryMethodId | null;
  trueSpirit?: TrueSpiritId | null;
  supremeLaw?: SupremeLawId | null;
  startWorld?: WorldId;
  treasureTier?: number;
  /** v33.0.0 A20 双 Boss 车轮战：记录当前幕是否已触发过第二尊首领 */
  a20SecondBossAct?: number;
  maxConsumables?: number;
  shaCorruption?: number;
  rootId: string;
  /** 当前所处大幕：1=人界幕, 2=灵界幕, 3=仙界幕, 4=凌霄天庭终幕 */
  stage: StageNumber;
  /** 当前大幕随机抽中的平行地域卷轴编号 (1~3 / 4~6 / 7~9 / 10) */
  act: ActNumber;
  /** 本局已抽中并经历的地域卷轴轨迹 */
  routeActs: ActNumber[];
  /** 掌天三秘钥（赤血·青木·玄金），集齐 3 枚击败第 3 幕后开启第 4 幕决战古或今 */
  heavenKeys: HeavenKeyId[];
  /** 跨幕因果孵化种子 */
  karmaSeeds: KarmaSeedState[];
  realm: RealmId;
  hp: number;
  maxHp: number;
  baseQi: number;
  gold: number;
  daoTokens: number;
  deck: CardInstance[];
  treasures: string[];
  relics: string[];
  materials: EnchantId[];
  consumables: string[];
  blessingOptions?: BlessingOption[];
  isDailyChallenge?: boolean;
  dailyDate?: string;
  mutators?: string[];
  pureMode?: boolean;
  talentLevels?: Partial<Record<MetaTalentId, number>>;
  rewindsLeft?: number;
  turnSnapshot?: string | null;
  bossRushStep?: number;
  bossRushQueue?: string[];
  challengeTarget?: ChallengeTarget | null;
  map: MapNode[];
  currentNodeId: string | null;
  phase:
    | 'blessing'
    | 'map'
    | 'combat'
    | 'reward'
    | 'event'
    | 'abode'
    | 'shop'
    | 'auction'
    | 'remnant'
    | 'breakthrough'
    | 'gameover'
    | 'victory';
  combat: CombatState | null;
  reward: RewardState | null;
  activeEvent: EncounterDef | null;
  eventResultText: string | null;
  shop: ShopStock | null;
  auction: { lots: AuctionLot[]; settled: boolean } | null;
  abodeUsed: boolean;
  stats: {
    battlesWon: number;
    elitesWon: number;
    bossesWon: number;
    cardsPlayed: number;
    maxCardsInSingleTurn: number;
    maxSingleHit: number;
    maxPoisonApplied: number;
    maxBlockReached?: number;
    resonancesTriggered: number;
    hpSacrificed: number;
    tribulationsSlain: number;
  };
  deathCause?: string;
  endingTitle?: string;
  uidCounter: number;
}

export interface RunHistoryEntry {
  id: string;
  timestamp: number;
  generation: number;
  name: string;
  lineage: LineageId;
  realm: RealmId;
  runMode: RunMode;
  ascension: number;
  outcome: 'victory' | 'true-victory' | 'death';
  stage: number;
  act: ActNumber;
  cause: string;
  seed: number;
  maxSingleHit: number;
  battlesWon: number;
  elitesWon: number;
  bossesWon: number;
  cardsPlayed: number;
  relics: string[];
  deckDefIds: string[];
}

export interface MetaSave {
  version: number;
  totalLives: number;
  karmaPoints: number;
  unlockedLineages: LineageId[];
  unlockedStartWorlds?: WorldId[];
  unlockedRelics: string[];
  achievements: string[];
  discoveredCards: string[];
  discoveredRelics: string[];
  discoveredEnemies: string[];
  dailyBestScores: Record<string, number>;
  maxAscensionUnlocked: number;
  bestActReached: number;
  bestStageReached?: number;
  victories: number;
  trueVictories: number;
  rerollCharges: number;
  talents?: Partial<Record<MetaTalentId, number>>;
  pastLifeRemnant: PastLifeRemnant | null;
  runHistory?: RunHistoryEntry[];
  hallOfFame: {
    generation: number;
    name: string;
    lineage: LineageId;
    realm: RealmId;
    maxHp: number;
    outcome: 'victory' | 'true-victory' | 'death';
    cause: string;
    karmaEarned: number;
    chronicle?: string[];
    routeActs?: ActNumber[];
    maxSingleHit?: number;
    ascension?: number;
  }[];
}
