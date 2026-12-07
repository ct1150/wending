import { CARDS, getUnlockedRewardCardPool } from '../content/cards';
import { CONSUMABLE_LIST, CONSUMABLES } from '../content/consumables';
import { MYSTERY_RELIC_CHEST_EVENT, pickEncounter } from '../content/encounters';
import { ENEMIES, pickEnemyForNode } from '../content/enemies';
import {
  ACT_REALM_MAP,
  ACT_TITLES,
  getRootById,
  getStageByAct,
  getWorldByAct,
  LINEAGES,
  ROOTS,
  SUPREME_LAW_LIST,
  TRUE_SPIRIT_LIST,
} from '../content/lineages';
import { DAILY_MUTATORS, getTodayDateKey, SECONDARY_METHOD_LIST, SECONDARY_METHODS } from '../content/methods';
import {
  ENCHANT_LIST,
  ENCHANTS,
  getMythicTreasures,
  getUnlockedRelicList,
  LAW_RELIC_LIST,
  RELICS,
  TREASURE_LIST,
  WARPING_RELIC_LIST,
} from '../content/treasures';
import { initCombat } from './combat-engine';
import { generateActMap, generateBossRushMap, getReachableNodeIds } from './map-generator';
import { recordActMilestoneInMeta, saveActiveRun } from './meta-save';
import { hashSeed, SeededRng } from './rng';
import type {
  ActNumber,
  AuctionLot,
  BlessingOption,
  BreakthroughGrade,
  CardDef,
  CardInstance,
  CardRarity,
  ChallengeTarget,
  EnchantId,
  EncounterEffect,
  HeavenKeyId,
  LineageId,
  MetaSave,
  RelicDef,
  RewardState,
  RunMode,
  RunState,
  SecondaryMethodId,
  ShopStock,
  StageNumber,
  SupremeLawId,
  TrueSpiritId,
  WorldId,
} from './types';

export const HEAVEN_KEY_LABELS: Record<HeavenKeyId, { name: string; icon: string; hint: string }> = {
  crimson: { name: '赤血秘钥', icon: '🩸', hint: '击败任意【秘境凶煞】或拍卖会【杀人夺宝】获得' },
  verdant: { name: '青木秘钥', icon: '🌿', hint: '在任意【洞府丹庐】选择「凝练青木秘钥」获得' },
  golden: { name: '玄金秘钥', icon: '✨', hint: '在【天机迷雾·古宝秘匣】、【仙城坊市】或仙界奇遇获得' },
};

function hasRelicHook(run: RunState, hook: string): number {
  let total = 0;
  for (const id of run.relics) {
    const def = RELICS[id];
    if (def && def.hook === hook) total += def.value;
  }
  return total;
}

function grantHeavenKey(run: RunState, key: HeavenKeyId): boolean {
  if (!run.heavenKeys) run.heavenKeys = [];
  if (run.heavenKeys.includes(key)) return false;
  run.heavenKeys.push(key);
  return true;
}

function grantRelicWithPickupEffect(run: RunState, relicId: string): void {
  if (run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  const def = RELICS[relicId];
  if (def?.hook === 'maxhp-pickup') {
    run.maxHp += def.value;
    run.hp += def.value;
  }
}

export function rollRandomRoot(seed: number): string {
  const rng = new SeededRng(seed);
  return rng.pick(ROOTS).id;
}

export function getDailyChallengeConfig(dateKey = getTodayDateKey()) {
  const seed = hashSeed(`daily-${dateKey}`);
  const rng = new SeededRng(seed);
  const muts = rng.shuffle(DAILY_MUTATORS).slice(0, 2);
  const root = rng.pick(ROOTS);
  return { dateKey, seed, mutators: muts, rootId: root.id };
}

export const ALL_STARTING_BLESSINGS: BlessingOption[] = [
  // 稳健筑基类 (steady)
  {
    id: 'gold',
    category: 'steady',
    title: '掌天遗泽 · 灵石充盈',
    costText: '无代价',
    rewardText: '立即获得 +95 灵石与 1 枚随机【乾坤丹符】',
  },
  {
    id: 'purge-two',
    category: 'steady',
    title: '大衍涤心 · 剑心纯粹',
    costText: '无代价',
    rewardText: '立即精简删去牌库中 2 张基础牌，永久提升 +10 最大气血',
  },
  {
    id: 'longevity-jade',
    category: 'steady',
    title: '长生仙肌 · 道基浑厚',
    costText: '无代价',
    rewardText: '永久提升 +18 点最大气血上限，并随机升阶 2 张神通牌',
  },
  {
    id: 'hermit-pouch',
    category: 'steady',
    title: '百宝丹囊 · 散修奇备',
    costText: '无代价',
    rewardText: '丹符袋上限直接扩至 4 格，并装满 3 枚随机奇丹灵符！',
  },
  {
    id: 'palm-vial-ripen',
    category: 'steady',
    title: '绿液灌顶 · 先天催熟',
    costText: '无代价',
    rewardText: '随机将牌库 3 张牌升至满阶（+），并获 1 份随机【附魔灵材】',
  },

  // 进取博弈类 (bold)
  {
    id: 'gamble-relic',
    category: 'bold',
    title: '逆天豪赌 · 献祭本源',
    costText: '代价：扣除 12 点最大气血上限',
    rewardText: '立即获得 1 件随机【古宝遗物】+ 1 份【附魔灵材】',
  },
  {
    id: 'mythic-treasure',
    category: 'bold',
    title: '重铸本命 · 先天玄天仙器',
    costText: '代价：交出初始本命法宝',
    rewardText: '直接换取 1 件【绝世神话本命法宝】（定义整局打法！）',
  },
  {
    id: 'blood-pact-wealth',
    category: 'bold',
    title: '劫修横财 · 喋血万金',
    costText: '代价：损耗当前 18 点气血，塞入 1 张【心魔低语】',
    rewardText: '暴富获得 +185 灵石，且获得古宝【赫连黄金商令】（按存款增伤）！',
  },
  {
    id: 'ancient-mythic-scroll',
    category: 'bold',
    title: '仙人残卷 · 偷学禁术',
    costText: '代价：扣除 10 点最大气血上限',
    rewardText: '开局直接领悟 1 张本道统【传世暗金神通】（已升阶+）！',
  },
  {
    id: 'spirit-egg-companion',
    category: 'bold',
    title: '灵兽携行 · 饲虫养道',
    costText: '代价：扣除 8 点最大气血上限喂养灵卵',
    rewardText: '开局携带【噬金虫卵】与【啼魂冥兽】双因果种，飞升灵界瞬间双双破壳助战！',
  },
  {
    id: 'enchant-master',
    category: 'bold',
    title: '百造真传 · 灵材满袖',
    costText: '代价：初始灵石归零',
    rewardText: '立即获得 3 份不同【附魔灵材】，并随机给 2 张牌打上永久附魔！',
  },
  {
    id: 'heaven-key-pioneer',
    category: 'bold',
    title: '问鼎先驱 · 天门觅踪',
    costText: '代价：损耗 10 点当前气血',
    rewardText: '开局直接持有【✨ 掌天玄金秘钥】与 1 枚【掌天道果信物】！',
  },

  // 颠覆规则天胡类 (wild)
  {
    id: 'pandora-recast',
    category: 'wild',
    title: '大衍天变 · 脱胎换骨（潘多拉重铸）',
    costText: '狂野变数：彻底告别平庸基础牌！',
    rewardText: '将牌库中【全部初始基础攻防牌】随机重铸为本道统正式高阶神通！',
  },
  {
    id: 'dual-school-start',
    category: 'wild',
    title: '绝代双修 · 兼通异派',
    costText: '代价：扣除 8 点最大气血上限',
    rewardText: '第 1 幕开局立即自选 1 门异派【辅修心法】并赠 1 张跨系稀有牌！',
  },
  {
    id: 'chaos-warping-relic',
    category: 'wild',
    title: '混沌魔胎 · 邪道奇物降世',
    costText: '代价：扣除 14 点最大气血上限',
    rewardText: '开局直接赐予 1 件【改写底层规则型邪道奇物】（腐化/枯枝/幻世瞳等）！',
  },
  {
    id: 'minimalist-blade',
    category: 'wild',
    title: '孤鸿一剑 · 极简证道',
    costText: '代价：初始灵石归零',
    rewardText: '直接删去 3 张基础牌，并获赠奇物【孤鸿无尘剑佩】（牌库≤14张攻防+50%）！',
  },
];

export function rollStartingBlessings(rng: SeededRng): BlessingOption[] {
  const steadies = rng.shuffle(ALL_STARTING_BLESSINGS.filter((b) => b.category === 'steady'));
  const bolds = rng.shuffle(ALL_STARTING_BLESSINGS.filter((b) => b.category === 'bold'));
  const wilds = rng.shuffle(ALL_STARTING_BLESSINGS.filter((b) => b.category === 'wild'));
  return [steadies[0], bolds[0], bolds[1], wilds[0]];
}

export function createNewRun(params: {
  name: string;
  lineage: LineageId;
  rootId: string;
  seed: number;
  ascension: number;
  meta: MetaSave;
  runMode?: RunMode;
  pureMode?: boolean;
  startWorld?: WorldId;
  skipBlessing?: boolean;
  isDailyChallenge?: boolean;
  dailyDate?: string;
  mutators?: string[];
  challengeTarget?: ChallengeTarget | null;
}): RunState {
  const rng = new SeededRng(params.seed);
  const lin = LINEAGES[params.lineage];
  const root = getRootById(params.rootId);
  const muts = params.mutators ?? [];
  const runMode: RunMode = params.isDailyChallenge ? 'daily' : (params.runMode ?? 'standard');
  const pureMode = Boolean(params.pureMode);
  const talents = pureMode ? {} : (params.meta.talents ?? {});
  const tLvl = (id: 'gold' | 'hp' | 'abode' | 'shop' | 'pouch' | 'luck') => Math.max(0, Math.min(3, talents[id] ?? 0));

  // 第一幕：从人界三张平行地域卷轴 [1, 2, 3] 中随机抽取一张！
  const firstAct = rng.pick<ActNumber>([1, 2, 3]);

  let uid = 1;
  const deck: CardInstance[] = lin.starterDeck.map((defId) => ({
    uid: `c-${uid++}`,
    defId,
    upgraded: false,
  }));

  const shortCandleLoss = muts.includes('mut-short-candle') ? 18 : 0;
  const fastDrawHpLoss = muts.includes('mut-fast-draw') ? 10 : 0;
  const hoarderHpGain = muts.includes('mut-hoarder') ? 16 : 0;
  const asc14HpLoss = params.ascension >= 14 ? 6 : 0;
  const maxHp = Math.max(
    36,
    lin.baseHp + (root.bonusMaxHp ?? 0) + tLvl('hp') * 4 - params.ascension * 3 - asc14HpLoss - shortCandleLoss - fastDrawHpLoss + hoarderHpGain,
  );
  const baseQi = 3;
  const gold = 60 + tLvl('gold') * 15;
  const map = generateActMap(firstAct, rng, params.meta.pastLifeRemnant);
  const initMaxConsumables = params.ascension >= 11 ? 2 : 3;

  const consumables: string[] = [];
  if (muts.includes('mut-alchemy-boom')) {
    for (let i = 0; i < initMaxConsumables; i++) consumables.push(rng.pick(CONSUMABLE_LIST).id);
  } else {
    consumables.push(rng.pick(['con-heal-pill', 'con-wind-redraw', 'con-frost-talisman']));
    const pouchLv = tLvl('pouch');
    if (pouchLv >= 1 && consumables.length < initMaxConsumables) {
      const highPool = CONSUMABLE_LIST.filter((c) => c.price >= 55);
      consumables.push((pouchLv >= 2 && highPool.length ? rng.pick(highPool) : rng.pick(CONSUMABLE_LIST)).id);
    }
    if (pouchLv >= 3 && consumables.length < initMaxConsumables) {
      consumables.push(rng.pick(CONSUMABLE_LIST).id);
    }
  }

  const blessingOptions = params.skipBlessing ? undefined : rollStartingBlessings(rng);

  const run: RunState = {
    version: 4,
    seed: params.seed,
    rngState: rng.state,
    combatRngState: (params.seed ^ 0x9e3779b9) >>> 0,
    lootRngState: (params.seed ^ 0x85ebca6b) >>> 0,
    generation: params.meta.totalLives + 1,
    ascension: params.ascension,
    runMode,
    name: params.name.trim() || '韩立',
    lineage: params.lineage,
    secondaryMethod: null,
    secondSecondaryMethod: null,
    trueSpirit: null,
    supremeLaw: null,
    startWorld: 'mortal',
    treasureTier: 0,
    maxConsumables: initMaxConsumables,
    shaCorruption: params.ascension >= 5 ? 15 : 0,
    pureMode,
    talentLevels: talents,
    rewindsLeft: pureMode ? 0 : 3,
    turnSnapshot: null,
    challengeTarget: params.challengeTarget ?? null,
    rootId: root.id,
    stage: 1,
    act: firstAct,
    routeActs: [firstAct],
    heavenKeys: [],
    karmaSeeds: [],
    realm: ACT_REALM_MAP[firstAct],
    hp: maxHp,
    maxHp,
    baseQi,
    gold,
    daoTokens: 0,
    deck,
    treasures: [lin.starterTreasureId],
    relics: [],
    materials: [],
    consumables: consumables.slice(0, 3),
    blessingOptions,
    isDailyChallenge: params.isDailyChallenge,
    dailyDate: params.dailyDate,
    mutators: muts,
    map,
    currentNodeId: null,
    phase: params.skipBlessing ? 'map' : 'blessing',
    combat: null,
    reward: null,
    activeEvent: null,
    eventResultText: null,
    shop: null,
    auction: null,
    abodeUsed: false,
    stats: {
      battlesWon: 0,
      elitesWon: 0,
      bossesWon: 0,
      cardsPlayed: 0,
      maxCardsInSingleTurn: 0,
      maxSingleHit: 0,
      maxPoisonApplied: 0,
      resonancesTriggered: 0,
      hpSacrificed: 0,
      tribulationsSlain: 0,
    },
    uidCounter: uid,
  };

  if (runMode === 'boss-rush') {
    run.stage = 2;
    run.act = 4;
    run.routeActs = [2, 5, 7, 10];
    run.realm = 'mahayana';
    run.baseQi = 4;
    run.maxHp += 26;
    run.hp = run.maxHp;
    run.gold = 260 + tLvl('gold') * 15;
    run.heavenKeys = ['crimson', 'verdant', 'golden'];
    run.bossRushStep = 0;
    run.bossRushQueue = ['e2-boss-demon', 'e5-boss-nirvana', 'e7-boss-xiaojinhan', 'e9-fury-chirong', 'e9-boss-guhuojin'];
    for (const c of run.deck) c.upgraded = true;
    const starterBoosts = [
      ...rollCardChoices(run, rng, 1, 'rare', params.meta.achievements),
      ...rollCardChoices(run, rng, 1, 'mythic', params.meta.achievements),
    ];
    for (const cd of starterBoosts) {
      run.uidCounter += 1;
      run.deck.push({ uid: `br-${run.uidCounter}`, defId: cd.id, upgraded: true });
    }
    const startRelic = pickNewRelic(run, rng, params.meta.achievements);
    if (startRelic) grantRelicWithPickupEffect(run, startRelic.id);
    run.map = generateBossRushMap();
    run.blessingOptions = undefined;
    run.phase = 'breakthrough';
    run.reward = {
      gold: 0,
      cardChoices: rollCardChoices(run, rng, 3, 'rare', params.meta.achievements),
      pickedCard: false,
      pickedRelic: false,
      pickedTreasure: false,
      pickedMaterial: false,
      pickedConsumable: false,
      isBossReward: false,
      worldAscensionTitle: '⚔️ 三界大能连战 · 巅峰开局成型！',
      worldAscensionDesc:
        '开局自带 260 灵石与满阶起手卡组！请先觉醒真灵血脉、参悟仙界至尊法则并选定辅修心法，逛完超级坊市即直面五位跨界顶级大能！',
      trueSpiritChoices: rng.shuffle(TRUE_SPIRIT_LIST).slice(0, 3),
      pickedTrueSpirit: false,
      supremeLawChoices: rng.shuffle(SUPREME_LAW_LIST).slice(0, 3),
      pickedSupremeLaw: false,
      methodChoices: rollSecondaryMethodChoices(run, rng),
      pickedMethod: false,
    };
    run.rngState = rng.state;
  }

  if (muts.includes('mut-short-candle')) {
    run.gold += 100;
    const pool = getUnlockedRelicList(params.meta.achievements, firstAct).filter((r) => !run.relics.includes(r.id));
    for (const r of rng.shuffle(pool).slice(0, 2)) grantRelicWithPickupEffect(run, r.id);
  }
  if (muts.includes('mut-chaos-snecko')) {
    grantRelicWithPickupEffect(run, 'rel-chaos-eye');
  }
  if (muts.includes('mut-corrupt-branch')) {
    grantRelicWithPickupEffect(run, 'rel-corrupt-tome');
    grantRelicWithPickupEffect(run, 'rel-dead-branch');
  }
  if (muts.includes('mut-pioneer-keys')) {
    run.daoTokens += 1;
    grantHeavenKey(run, rng.pick<HeavenKeyId>(['crimson', 'verdant', 'golden']));
  }
  if (muts.includes('mut-rich-start')) {
    run.gold += 220;
    const pool = getUnlockedRelicList(params.meta.achievements, firstAct).filter((r) => !run.relics.includes(r.id));
    for (const r of rng.shuffle(pool).slice(0, 2)) grantRelicWithPickupEffect(run, r.id);
  }
  if (muts.includes('mut-dual-cultivation') && !run.secondaryMethod) {
    const candidates = SECONDARY_METHOD_LIST.filter((m) => m.unlockLineage !== run.lineage);
    if (candidates.length > 0) run.secondaryMethod = rng.pick(candidates).id;
  }
  if (muts.includes('mut-cursed-wealth')) {
    for (let i = 0; i < 2; i++) {
      run.uidCounter += 1;
      run.deck.push({ uid: `mut-curse-${run.uidCounter}`, defId: 'curse-whisper', upgraded: false });
    }
  }

  run.rngState = rng.state;
  saveActiveRun(run);
  return run;
}

function transformStarterCardsInDeck(run: RunState, rng: SeededRng, maxCount: number, achievements: string[] = []): number {
  const pool = getUnlockedRewardCardPool(achievements).filter(
    (c) => c.lineage === run.lineage || c.lineage === 'neutral',
  );
  if (pool.length === 0) return 0;
  let transformed = 0;
  for (let i = 0; i < run.deck.length && transformed < maxCount; i++) {
    const inst = run.deck[i];
    if (CARDS[inst.defId]?.rarity === 'starter') {
      const replacement = rng.pick(pool);
      run.uidCounter += 1;
      run.deck[i] = {
        uid: `recast-${run.uidCounter}`,
        defId: replacement.id,
        upgraded: inst.upgraded,
        enchant: inst.enchant,
      };
      transformed += 1;
    }
  }
  return transformed;
}

function upgradeRandomCardsInDeck(run: RunState, rng: SeededRng, count: number): number {
  const candidates = rng.shuffle(
    run.deck.filter((c) => !c.upgraded && CARDS[c.defId]?.type !== 'curse'),
  );
  let upgraded = 0;
  for (const target of candidates.slice(0, count)) {
    const inDeck = run.deck.find((d) => d.uid === target.uid);
    if (inDeck) {
      inDeck.upgraded = true;
      upgraded += 1;
    }
  }
  return upgraded;
}

export function chooseStartingBlessing(run: RunState, optionId: BlessingOption['id'], meta?: MetaSave): RunState {
  if (run.phase !== 'blessing') return run;
  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);
  const achievements = meta?.achievements ?? [];

  switch (optionId) {
    case 'gold': {
      nextRun.gold += 95;
      if (nextRun.consumables.length < (nextRun.maxConsumables ?? 3)) {
        nextRun.consumables.push(rng.pick(CONSUMABLE_LIST).id);
      }
      break;
    }
    case 'purge-two': {
      let removed = 0;
      nextRun.deck = nextRun.deck.filter((c) => {
        if (removed < 2 && CARDS[c.defId]?.rarity === 'starter') {
          removed += 1;
          return false;
        }
        return true;
      });
      nextRun.maxHp += 10;
      nextRun.hp += 10;
      break;
    }
    case 'longevity-jade': {
      nextRun.maxHp += 18;
      nextRun.hp += 18;
      upgradeRandomCardsInDeck(nextRun, rng, 2);
      break;
    }
    case 'hermit-pouch': {
      nextRun.maxConsumables = 4;
      while (nextRun.consumables.length < 3) {
        nextRun.consumables.push(rng.pick(CONSUMABLE_LIST).id);
      }
      break;
    }
    case 'palm-vial-ripen': {
      upgradeRandomCardsInDeck(nextRun, rng, 3);
      nextRun.materials.push(rng.pick(ENCHANT_LIST).id);
      break;
    }
    case 'gamble-relic': {
      nextRun.maxHp = Math.max(30, nextRun.maxHp - 12);
      nextRun.hp = Math.min(nextRun.hp, nextRun.maxHp);
      const rel = pickNewRelic(nextRun, rng, achievements);
      if (rel) grantRelicWithPickupEffect(nextRun, rel.id);
      nextRun.materials.push(rng.pick(ENCHANT_LIST).id);
      break;
    }
    case 'mythic-treasure': {
      const mythics = getMythicTreasures();
      nextRun.treasures = [rng.pick(mythics).id];
      break;
    }
    case 'blood-pact-wealth': {
      nextRun.hp = Math.max(12, nextRun.hp - 18);
      nextRun.gold += 185;
      nextRun.uidCounter += 1;
      nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: 'curse-whisper', upgraded: false });
      grantRelicWithPickupEffect(nextRun, 'rel-wealth-tally');
      break;
    }
    case 'ancient-mythic-scroll': {
      nextRun.maxHp = Math.max(30, nextRun.maxHp - 10);
      nextRun.hp = Math.min(nextRun.hp, nextRun.maxHp);
      const mythCard = rollCardChoices(nextRun, rng, 1, 'mythic', achievements)[0];
      if (mythCard) {
        nextRun.uidCounter += 1;
        nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: mythCard.id, upgraded: true });
      }
      break;
    }
    case 'spirit-egg-companion': {
      nextRun.maxHp = Math.max(30, nextRun.maxHp - 8);
      nextRun.hp = Math.min(nextRun.hp, nextRun.maxHp);
      nextRun.karmaSeeds.push(
        { id: 'egg-beetle', plantedStage: 1 },
        { id: 'egg-tihun', plantedStage: 1 },
      );
      break;
    }
    case 'enchant-master': {
      nextRun.gold = 0;
      const mats = rng.shuffle(ENCHANT_LIST).slice(0, 3);
      for (const m of mats) nextRun.materials.push(m.id);
      const targets = rng.shuffle(nextRun.deck).slice(0, 2);
      targets.forEach((t, i) => {
        const d = nextRun.deck.find((x) => x.uid === t.uid);
        if (d) d.enchant = mats[i % mats.length].id;
      });
      break;
    }
    case 'heaven-key-pioneer': {
      nextRun.hp = Math.max(15, nextRun.hp - 10);
      grantHeavenKey(nextRun, 'golden');
      nextRun.daoTokens += 1;
      break;
    }
    case 'pandora-recast': {
      transformStarterCardsInDeck(nextRun, rng, 99, achievements);
      break;
    }
    case 'dual-school-start': {
      nextRun.maxHp = Math.max(30, nextRun.maxHp - 8);
      nextRun.hp = Math.min(nextRun.hp, nextRun.maxHp);
      nextRun.blessingOptions = undefined;
      nextRun.reward = {
        gold: 0,
        cardChoices: rollCardChoices(nextRun, rng, 3, 'rare', achievements),
        methodChoices: rollSecondaryMethodChoices(nextRun, rng),
        pickedMethod: false,
        pickedCard: false,
        pickedRelic: true,
        pickedTreasure: true,
        pickedMaterial: true,
        worldAscensionTitle: '☯ 绝代双修 · 择一异派辅修心法开局',
        worldAscensionDesc: '先择定辅修心法开启双道统牌池，再从下方高阶神通中择一入库！',
      };
      nextRun.phase = 'reward';
      nextRun.rngState = rng.state;
      saveActiveRun(nextRun);
      return nextRun;
    }
    case 'chaos-warping-relic': {
      nextRun.maxHp = Math.max(30, nextRun.maxHp - 14);
      nextRun.hp = Math.min(nextRun.hp, nextRun.maxHp);
      const availWarp = WARPING_RELIC_LIST.filter((r) => !nextRun.relics.includes(r.id));
      if (availWarp.length > 0) {
        grantRelicWithPickupEffect(nextRun, rng.pick(availWarp).id);
      }
      break;
    }
    case 'minimalist-blade': {
      nextRun.gold = 0;
      let removed = 0;
      nextRun.deck = nextRun.deck.filter((c) => {
        if (removed < 3 && CARDS[c.defId]?.rarity === 'starter') {
          removed += 1;
          return false;
        }
        return true;
      });
      grantRelicWithPickupEffect(nextRun, 'rel-lone-sword');
      break;
    }
  }

  nextRun.blessingOptions = undefined;
  nextRun.rngState = rng.state;
  nextRun.phase = 'map';
  saveActiveRun(nextRun);
  return nextRun;
}

export function rollCardChoices(
  run: RunState,
  rng: SeededRng,
  count = 3,
  forcedRarity?: CardDef['rarity'],
  achievements: string[] = [],
): CardDef[] {
  const root = getRootById(run.rootId);
  const allSchools = run.mutators?.includes('mut-all-schools');
  const unlockedOff1 = run.secondaryMethod ? SECONDARY_METHODS[run.secondaryMethod]?.unlockLineage : null;
  const unlockedOff2 = run.secondSecondaryMethod ? SECONDARY_METHODS[run.secondSecondaryMethod]?.unlockLineage : null;

  const basePool = getUnlockedRewardCardPool(achievements);
  const eligible = basePool.filter((c) => {
    if (forcedRarity && c.rarity !== forcedRarity) return false;
    if (allSchools) return true;
    return (
      c.lineage === run.lineage ||
      c.lineage === 'neutral' ||
      (unlockedOff1 && c.lineage === unlockedOff1) ||
      (unlockedOff2 && c.lineage === unlockedOff2)
    );
  });
  const pool = eligible.length >= count ? eligible : basePool;
  const picked: CardDef[] = [];
  const used = new Set<string>();

  for (let i = 0; i < count && used.size < pool.length; i++) {
    const candidates = pool.filter((c) => !used.has(c.id));
    const card = rng.weightedPick(candidates, (c) => {
      let w =
        c.lineage === run.lineage
          ? 32
          : c.lineage === unlockedOff1 || c.lineage === unlockedOff2
            ? 24
            : 12;
      if (c.element !== 'none' && root.elements.includes(c.element)) w += 12;
      const luckLv = run.pureMode ? 0 : (run.talentLevels?.luck ?? 0);
      const luckBoost = luckLv === 3 ? 1.25 : luckLv === 2 ? 1.16 : luckLv === 1 ? 1.08 : 1;
      if (c.rarity === 'supreme') w *= (run.stage >= 3 ? 0.55 : run.stage === 2 ? 0.26 : 0.08) * luckBoost;
      if (c.rarity === 'mythic') w *= (run.stage >= 3 ? 0.95 : run.stage === 2 ? 0.65 : 0.3) * luckBoost;
      if (c.rarity === 'rare') w *= (run.stage >= 2 ? 1.0 : 0.72) * luckBoost;
      return w;
    });
    picked.push(card);
    used.add(card.id);
  }
  return picked;
}

function pickNewRelic(run: RunState, rng: SeededRng, achievements: string[] = []): RelicDef | undefined {
  const avail = getUnlockedRelicList(achievements, run.act).filter((r) => !run.relics.includes(r.id));
  if (avail.length === 0) return undefined;
  return rng.weightedPick(avail, (r) => {
    const isWarping = WARPING_RELIC_LIST.some((w) => w.id === r.id);
    if (isWarping) return run.stage >= 2 ? 4 : 2.5;
    return (r.minAct ?? 1) >= 7 ? 4 : (r.minAct ?? 1) >= 4 ? 2.5 : 1.2;
  });
}

function rollSecondaryMethodChoices(run: RunState, rng: SeededRng): typeof SECONDARY_METHOD_LIST {
  const candidates = SECONDARY_METHOD_LIST.filter(
    (m) => m.unlockLineage !== run.lineage && m.id !== run.secondaryMethod && m.id !== run.secondSecondaryMethod,
  );
  return rng.shuffle(candidates).slice(0, 3);
}

function buildShopStock(
  run: RunState,
  rng: SeededRng,
  achievements: string[] = [],
  restockCount = 0,
  isBlackMarket = false,
): ShopStock {
  const mutDiscount = run.mutators?.includes('mut-alchemy-boom') ? 0.7 : 1;
  const blackDiscount = isBlackMarket ? 0.75 : 1;
  const worldTier = run.stage >= 3 ? 1.65 : run.stage === 2 ? 1.32 : 1;
  const ascShopTax = (run.ascension >= 6 ? 1.1 : 1) * (run.ascension >= 16 ? 1.12 : 1);
  const priceOf = (p: number) => Math.max(12, Math.round(p * mutDiscount * blackDiscount * worldTier * ascShopTax));
  const shopTalentLv = run.pureMode ? 0 : (run.talentLevels?.shop ?? 0);
  const firstRestockMult = restockCount === 0 ? (shopTalentLv >= 3 ? 0 : shopTalentLv === 2 ? 0.3 : shopTalentLv === 1 ? 0.65 : 1) : 1;
  const restockMult = (run.act === 2 ? 0.5 : 1) * firstRestockMult;

  const rolledCards = rollCardChoices(run, rng, 5, undefined, achievements);
  const saleIdx = rolledCards.length > 0 ? Math.floor(rng.next() * rolledCards.length) : -1;
  const cards = rolledCards.map((def, idx) => {
    const origPrice = priceOf(def.rarity === 'supreme' ? 168 : def.rarity === 'mythic' ? 125 : def.rarity === 'rare' ? 82 : 48);
    const onSale = idx === saleIdx;
    return {
      def,
      origPrice,
      onSale,
      price: onSale ? Math.max(10, Math.round(origPrice * 0.5)) : origPrice,
      sold: false,
    };
  });
  const availRelics = getUnlockedRelicList(achievements, run.act).filter((r) => !run.relics.includes(r.id));
  const relics = rng.shuffle(availRelics).slice(0, 2).map((def) => ({
    def,
    price: priceOf(def.rarity === 'mythic' ? 180 : def.rarity === 'rare' ? 132 : 92),
    sold: false,
  }));
  const materials = rng.shuffle(ENCHANT_LIST).slice(0, 2).map((def) => ({
    def,
    price: priceOf(70),
    sold: false,
  }));
  const consumables = rng.shuffle(CONSUMABLE_LIST).slice(0, 2).map((def) => ({
    def,
    price: priceOf(def.price),
    sold: false,
  }));
  const needsGoldenKey = !run.heavenKeys?.includes('golden');

  return {
    cards,
    relics,
    materials,
    consumables,
    isBlackMarket,
    heavenKeyShardPrice: needsGoldenKey ? priceOf(88) : undefined,
    heavenKeyBought: !needsGoldenKey,
    purgePrice: priceOf(58),
    purgeCount: 0,
    purged: false,
    elixirPrice: priceOf(70),
    elixirBought: false,
    restockPrice: restockMult === 0 ? 0 : Math.max(18, Math.round(priceOf(56 + restockCount * 50) * restockMult)),
    restockCount,
    treasureForgePrice: priceOf(185 + (run.treasureTier ?? 0) * 80),
    treasureForged: false,
    pouchExpandPrice: priceOf(220),
  };
}

function buildAuctionLots(run: RunState, rng: SeededRng, achievements: string[] = []): AuctionLot[] {
  const mythicCard = rollCardChoices(run, rng, 1, 'mythic', achievements)[0] ?? rollCardChoices(run, rng, 1)[0];
  const worldPriceMult = run.stage >= 3 ? 1.9 : run.stage === 2 ? 1.45 : 1;
  const hpGain = run.stage >= 3 ? 28 : run.stage === 2 ? 20 : 14;

  const elixirThemes = [
    { name: '压轴仙酿 · 万年紫猴花圣酒', desc: `永久提升 ${hpGain} 点最大气血上限，并恢复 50% 最大气血！` },
    { name: '真灵宝药 · 天凤涅槃造化丹', desc: `永久提升 ${hpGain} 点最大气血上限，并恢复 50% 最大气血！` },
    { name: '上古奇珍 · 九曲灵参元胎果', desc: `永久提升 ${hpGain} 点最大气血上限，并恢复 50% 最大气血！` },
    { name: '太古圣髓 · 玄武真血洗髓膏', desc: `永久提升 ${hpGain} 点最大气血上限，并恢复 50% 最大气血！` },
  ];
  const pickedElixir = rng.pick(elixirThemes);

  const lots: AuctionLot[] = [
    {
      id: 'lot-card',
      name: `孤本真传 · 《${mythicCard.name}》`,
      description: `${mythicCard.description}（拍得自动升阶+）`,
      price: Math.round(90 * worldPriceMult),
      kind: 'card',
      refId: mythicCard.id,
      claimed: false,
    },
  ];

  // 随机在「压轴宝药 / 邪道奇物 / 蒙尘古宝盲匣 / 掌天道果」中抽选其余 2 件拍品，彻底告别固定货架！
  const warpingPool = WARPING_RELIC_LIST.filter((r) => !run.relics.includes(r.id));
  const rareRelic = warpingPool.length > 0 && rng.next() < 0.55
    ? rng.pick(warpingPool)
    : pickNewRelic(run, rng, achievements);

  if (rareRelic) {
    lots.push({
      id: 'lot-relic',
      name: `古仙奇物 · 【${rareRelic.name}】`,
      description: rareRelic.description,
      price: Math.round(106 * worldPriceMult),
      kind: 'relic',
      refId: rareRelic.id,
      claimed: false,
    });
  }

  if (rng.next() < 0.58) {
    lots.push({
      id: 'lot-mystery-box',
      name: '压轴盲拍 · 禁制蒙尘紫金匣',
      description: '低价盲拍未知古匣：开启必得【神话本命法宝 / 邪道质变奇物 / 掌天道果+升阶2牌】其一！',
      price: Math.round(74 * worldPriceMult),
      kind: 'mystery-box',
      refId: 'blind-box',
      claimed: false,
    });
  } else {
    lots.push({
      id: 'lot-maxhp',
      name: pickedElixir.name,
      description: pickedElixir.desc,
      price: Math.round(94 * worldPriceMult),
      kind: 'maxhp',
      refId: String(hpGain),
      claimed: false,
    });
  }

  return lots;
}

export function enterMapNode(run: RunState, nodeId: string, achievements: string[] = []): RunState {
  if (run.phase !== 'map') return run;
  const reachable = getReachableNodeIds(run.map, run.currentNodeId);
  if (!reachable.includes(nodeId)) return run;

  const nextRun: RunState = structuredClone(run);
  const node = nextRun.map.find((n) => n.id === nodeId);
  if (!node) return run;

  node.visited = true;
  nextRun.currentNodeId = node.id;

  const rng = new SeededRng(nextRun.rngState);

  // 踏入【❓ 天机迷雾】盲盒节点：动态揭晓奇遇 / 古宝秘匣 / 鬼市黑铺 / 夺宝伏击！
  if (node.type === 'mystery') {
    const roll = rng.next();
    if (roll < 0.46) {
      node.revealedType = 'event';
      nextRun.activeEvent = pickEncounter(nextRun, () => rng.next());
      node.label = `迷雾奇遇 · ${nextRun.activeEvent.title.split(' · ')[0]}`;
      nextRun.eventResultText = null;
      nextRun.phase = 'event';
    } else if (roll < 0.64) {
      node.revealedType = 'event';
      nextRun.activeEvent = MYSTERY_RELIC_CHEST_EVENT;
      node.label = '迷雾秘藏 · 上古遗宝匣';
      nextRun.eventResultText = null;
      nextRun.phase = 'event';
    } else if (roll < 0.8) {
      node.revealedType = 'shop';
      node.label = '迷雾鬼市 · 七五折黑铺';
      nextRun.shop = buildShopStock(nextRun, rng, achievements, 0, true);
      nextRun.phase = 'shop';
    } else {
      const ambushTier = node.row >= 3 && rng.next() < 0.45 ? 'elite' : 'normal';
      const resolvedNodeType = ambushTier === 'elite' ? 'elite' : 'battle';
      node.revealedType = resolvedNodeType;
      node.anomaly = node.anomaly ?? 'hermit-trove';
      node.label = '迷雾截杀 · 夺宝邪修';
      const enemy = pickEnemyForNode(nextRun.act, ambushTier, () => rng.next());
      nextRun.rngState = rng.state;
      const inCombat = initCombat(nextRun, enemy, resolvedNodeType, {
        nodeRow: node.row,
        anomaly: node.anomaly,
      });
      saveActiveRun(inCombat);
      return inCombat;
    }
    nextRun.rngState = rng.state;
    saveActiveRun(nextRun);
    return nextRun;
  }

  if (node.type === 'battle' || node.type === 'elite' || node.type === 'fury-elite' || node.type === 'boss') {
    if (nextRun.runMode === 'boss-rush' && nextRun.bossRushQueue && node.row >= 1) {
      const foeId = nextRun.bossRushQueue[node.row - 1];
      const foe = (foeId && ENEMIES[foeId]) || pickEnemyForNode(node.act, 'boss', () => rng.next());
      nextRun.act = node.act;
      nextRun.stage = getStageByAct(node.act);
      if (node.row >= 3 && nextRun.baseQi < 5) nextRun.baseQi = 5;
      nextRun.bossRushStep = node.row;
      nextRun.rngState = rng.state;
      const inCombat = initCombat(nextRun, foe, node.type, { nodeRow: 7 });
      saveActiveRun(inCombat);
      return inCombat;
    }
    const tier = node.type === 'battle' ? 'normal' : node.type === 'fury-elite' ? 'fury' : node.type;
    const enemy = pickEnemyForNode(nextRun.act, tier, () => rng.next());
    nextRun.rngState = rng.state;
    const inCombat = initCombat(nextRun, enemy, node.type, {
      nodeRow: node.row,
      anomaly: node.anomaly,
    });
    saveActiveRun(inCombat);
    return inCombat;
  }

  if (node.type === 'event') {
    nextRun.activeEvent = pickEncounter(nextRun, () => rng.next());
    nextRun.eventResultText = null;
    nextRun.phase = 'event';
  } else if (node.type === 'abode') {
    nextRun.abodeUsed = false;
    const abodeHeal = hasRelicHook(nextRun, 'abode-heal');
    if (abodeHeal > 0) nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + abodeHeal);
    nextRun.phase = 'abode';
  } else if (node.type === 'shop') {
    nextRun.shop = buildShopStock(nextRun, rng, achievements);
    nextRun.phase = 'shop';
  } else if (node.type === 'auction') {
    nextRun.auction = { lots: buildAuctionLots(nextRun, rng, achievements), settled: false };
    nextRun.phase = 'auction';
  } else if (node.type === 'remnant') {
    nextRun.phase = 'remnant';
  }

  nextRun.rngState = rng.state;
  saveActiveRun(nextRun);
  return nextRun;
}

export function resolveCombatVictory(run: RunState, achievements: string[] = []): RunState {
  if (!run.combat || (run.combat.outcome !== 'victory' && run.combat.outcome !== 'tribulation-survived')) {
    return run;
  }
  const nextRun: RunState = structuredClone(run);
  const combat = nextRun.combat!;
  const rng = new SeededRng(nextRun.lootRngState ?? nextRun.rngState);

  const isEliteLike = combat.nodeType === 'elite' || combat.nodeType === 'fury-elite';
  nextRun.stats.battlesWon += 1;
  if (isEliteLike) nextRun.stats.elitesWon += 1;
  if (combat.nodeType === 'boss') nextRun.stats.bossesWon += 1;

  // 地域天道战后回血与军功加成
  const act1Heal = nextRun.act === 1 ? 5 : 0;
  const phoenixHeal = nextRun.trueSpirit === 'spirit-phoenix' ? 6 : 0;
  const postHeal = hasRelicHook(nextRun, 'heal-after-battle') + phoenixHeal + act1Heal;
  if (postHeal > 0) nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + postHeal);

  if (nextRun.act === 4 && isEliteLike) {
    nextRun.maxHp += 9;
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + 9);
  }

  const bountyMult =
    (nextRun.mutators?.includes('mut-bounty-fiend') ? 1.8 : 1) *
    (nextRun.mutators?.includes('mut-cursed-wealth') ? 1.4 : 1);
  const act2GoldMult = nextRun.act === 2 ? 1.35 : 1;
  const troveMult = combat.nodeAnomaly === 'hermit-trove' ? 2 : 1;
  const ascGoldMult =
    combat.nodeType === 'boss'
      ? nextRun.ascension >= 13
        ? 0.8
        : 1
      : nextRun.ascension >= 9
        ? 0.88
        : 1;
  const goldMult =
    (1 + hasRelicHook(nextRun, 'gold-magnet') / 100) *
    (nextRun.stage >= 3 ? 1.4 : nextRun.stage === 2 ? 1.2 : 1) *
    bountyMult *
    act2GoldMult *
    troveMult *
    ascGoldMult;
  const baseGold =
    combat.nodeType === 'boss' ? 84 : combat.nodeType === 'fury-elite' ? 68 : isEliteLike ? 48 : 26;
  const gold = Math.round((baseGold + rng.int(0, 10)) * goldMult);
  nextRun.gold += gold;

  if (nextRun.stage >= 3) {
    nextRun.shaCorruption = Math.min(100, (nextRun.shaCorruption ?? 0) + 18);
  }

  // 终局【三界大能连战 Boss Rush】专属结算：第 5 战斩古或今凯旋，前 4 战大回血+必掉古宝与仙品/玄天卡！
  if (nextRun.runMode === 'boss-rush') {
    if (combat.enemy.defId === 'e9-boss-guhuojin' || (nextRun.bossRushStep ?? 0) >= 5) {
      nextRun.combat = null;
      nextRun.stage = 4;
      nextRun.act = 10;
      nextRun.realm = 'dao-ancestor';
      nextRun.phase = 'victory';
      nextRun.endingTitle = '三界大能连战 · 五战连捷斩灭古或今（巅峰凯旋）';
      saveActiveRun(nextRun);
      return nextRun;
    }
    const hpBoost = 18;
    nextRun.maxHp += hpBoost;
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + Math.round(nextRun.maxHp * 0.65));
    const highCards = [
      ...rollCardChoices(nextRun, rng, 1, 'supreme', achievements),
      ...rollCardChoices(nextRun, rng, 2, 'mythic', achievements),
    ];
    const brReward: RewardState = {
      gold: gold + 60,
      maxHpGained: hpBoost,
      cardChoices: highCards.length >= 3 ? highCards : rollCardChoices(nextRun, rng, 3, undefined, achievements),
      relicReward: pickNewRelic(nextRun, rng, achievements),
      consumableReward: rng.pick(CONSUMABLE_LIST),
      materialReward: rng.pick(ENCHANT_LIST),
      pickedCard: false,
      pickedRelic: false,
      pickedTreasure: false,
      pickedMaterial: false,
      pickedConsumable: false,
      isBossReward: false,
      worldAscensionTitle: `⚔️ 大能连战 · 第 ${nextRun.bossRushStep ?? 1}/5 战告捷！`,
      worldAscensionDesc: '道躯大幅调养，已奉上仙品/玄天钻晶绝学与传世古宝，整备迎战下一位三界大能！',
    };
    nextRun.combat = null;
    nextRun.reward = brReward;
    nextRun.phase = 'reward';
    nextRun.rngState = rng.state;
    saveActiveRun(nextRun);
    return nextRun;
  }

  // 隐藏第四幕终极决战胜利：击败时间道祖【古或今】达成完美真结局！
  if (combat.nodeType === 'boss' && (nextRun.act === 10 || nextRun.stage === 4)) {
    nextRun.combat = null;
    nextRun.realm = 'dao-ancestor';
    nextRun.phase = 'victory';
    nextRun.endingTitle = '凡人问鼎 · 斩灭古或今超脱混沌道祖（完美真结局）';
    saveActiveRun(nextRun);
    return nextRun;
  }

  // 第三幕（仙界篇）关底 Boss 胜利：若未集齐 3 枚掌天秘钥，完成常规飞升通关；若已集齐 3 枚秘钥，轰开天门进入第四幕！
  if (combat.nodeType === 'boss' && nextRun.stage === 3 && (nextRun.heavenKeys?.length ?? 0) < 3) {
    nextRun.combat = null;
    nextRun.realm = 'daluo';
    nextRun.phase = 'victory';
    nextRun.endingTitle = `证道大罗 · 威震仙界（已集 ${nextRun.heavenKeys?.length ?? 0}/3 枚掌天秘钥）`;
    saveActiveRun(nextRun);
    return nextRun;
  }

  const finalGold = nextRun.relics.includes('rel-boss-ectoplasm') ? 0 : gold;
  const reward: RewardState = {
    gold: finalGold,
    cardChoices: rollCardChoices(nextRun, rng, 3, undefined, achievements),
    pickedCard: false,
    pickedRelic: false,
    pickedTreasure: false,
    pickedMaterial: false,
    pickedConsumable: false,
  };

  if (combat.nodeAnomaly === 'hermit-trove' || (isEliteLike ? rng.next() < 0.75 : rng.next() < 0.38)) {
    reward.consumableReward = rng.pick(CONSUMABLE_LIST);
  }
  if (combat.nodeAnomaly === 'spirit-gorge') {
    reward.materialReward = rng.pick(ENCHANT_LIST);
  }
  if (combat.nodeAnomaly === 'ancient-fiend') {
    reward.relicReward = pickNewRelic(nextRun, rng, achievements);
  }

  if (isEliteLike) {
    const relicChance = nextRun.mutators?.includes('mut-bounty-fiend') ? 0.95 : 0.65;
    if (combat.nodeType === 'fury-elite' || !reward.relicReward && rng.next() < relicChance) {
      reward.relicReward = reward.relicReward ?? pickNewRelic(nextRun, rng, achievements);
    }
    if (combat.nodeType === 'fury-elite' || (!reward.materialReward && rng.next() < 0.68)) {
      reward.materialReward = reward.materialReward ?? rng.pick(ENCHANT_LIST);
    }
    if (combat.nodeType === 'fury-elite') {
      nextRun.daoTokens += 1;
      reward.daoTokenGained = true;
      if (grantHeavenKey(nextRun, 'crimson')) {
        reward.heavenKeyGained = 'crimson';
      }
    }
    const unownedTreasures = Object.values(TREASURE_LIST).filter((t) => !nextRun.treasures.includes(t.id));
    if (nextRun.treasures.length < 2 && unownedTreasures.length > 0 && rng.next() < 0.52) {
      reward.treasureReward = rng.pick(unownedTreasures);
    }
  }

  if (combat.nodeType === 'boss') {
    // v33.0.0 A20 终极天劫【双尊车轮】：每幕首领伏诛后，无缝迎战同界第二尊隐藏守关大能！
    if (
      nextRun.ascension >= 20 &&
      nextRun.stage <= 3 &&
      nextRun.a20SecondBossAct !== nextRun.act
    ) {
      nextRun.a20SecondBossAct = nextRun.act;
      const curWorld = getWorldByAct(nextRun.act);
      const sameWorldBosses = Object.values(ENEMIES).filter(
        (e) =>
          (e.tier === 'boss' || e.tier === 'tribulation') &&
          e.id !== combat.enemy.defId &&
          getWorldByAct(e.act) === curWorld,
      );
      const secondBoss =
        sameWorldBosses.length > 0
          ? rng.pick(sameWorldBosses)
          : pickEnemyForNode(nextRun.act, 'boss', () => rng.next());
      nextRun.rngState = rng.state;
      const secondCombatRun = initCombat(nextRun, secondBoss, 'boss', { nodeRow: 99 });
      if (secondCombatRun.combat) {
        secondCombatRun.combat.combatLog.unshift(
          `⛈【二十重·双尊车轮】幕主虽已伏诛，天劫未歇！第二尊守关大能「${secondBoss.name}」踏裂虚空降临！`,
        );
      }
      saveActiveRun(secondCombatRun);
      return secondCombatRun;
    }

    reward.isBossReward = true;
    const isHeaven =
      nextRun.hp >= nextRun.maxHp * 0.5 ||
      (combat.enemy.tier === 'tribulation' && combat.outcome === 'victory');
    const grade: BreakthroughGrade = isHeaven ? 'heaven' : 'earth';
    reward.breakthroughGrade = grade;

    const ascendingToSpirit = nextRun.stage === 1;
    const ascendingToImmortal = nextRun.stage === 2;
    const enteringHeavenlyCourt = nextRun.stage === 3 && (nextRun.heavenKeys?.length ?? 0) >= 3;

    let maxHpGain = grade === 'heaven' ? 16 : 10;
    if (ascendingToSpirit) maxHpGain += 24;
    if (ascendingToImmortal) maxHpGain += 36;
    if (enteringHeavenlyCourt) maxHpGain += 28;

    reward.maxHpGained = maxHpGain;
    nextRun.maxHp += maxHpGain;
    const missingHp = Math.max(0, nextRun.maxHp - nextRun.hp);
    const baseRecPct = ascendingToSpirit || ascendingToImmortal || enteringHeavenlyCourt ? 0.85 : 0.55;
    const ascRecMult = nextRun.ascension >= 3 ? 0.82 : 1;
    const recovered = Math.max(maxHpGain, Math.round(missingHp * baseRecPct * ascRecMult));
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + recovered);

    if (ascendingToSpirit && nextRun.baseQi < 4) nextRun.baseQi = 4;
    if (ascendingToImmortal && nextRun.baseQi < 5) nextRun.baseQi = 5;

    const availLaws = LAW_RELIC_LIST.filter((r) => !nextRun.relics.includes(r.id));
    if (availLaws.length > 0) {
      const bossEnergyPool = availLaws.filter(
        (r) =>
          r.hook === 'boss-energy-no-brew' ||
          r.hook === 'boss-energy-no-gold' ||
          r.hook === 'boss-energy-six-cap',
      );
      const otherLaws = availLaws.filter((r) => !bossEnergyPool.includes(r));
      // STS2 幕间 Boss 必出至少 1~2 件「高风险换 +1 常驻真元」质变奇物与天道法则同台三选一
      const pickedBossEnergy = rng.shuffle(bossEnergyPool).slice(0, grade === 'heaven' ? 2 : 1);
      const pickedOthers = rng.shuffle(otherLaws).slice(0, 3 - pickedBossEnergy.length);
      reward.lawChoices = rng.shuffle([...pickedBossEnergy, ...pickedOthers]).slice(0, 3);
      reward.pickedLaw = false;
    } else {
      reward.relicReward = pickNewRelic(nextRun, rng, achievements);
    }

    if (ascendingToSpirit) {
      for (const c of nextRun.deck) {
        if (CARDS[c.defId]?.rarity === 'starter') c.upgraded = true;
      }

      // 结算人界种下的跨幕孵化因果（噬金虫卵 / 啼魂冥兽）！
      const hatchNotes: string[] = [];
      for (const seed of nextRun.karmaSeeds) {
        if (seed.hatched) continue;
        if (seed.id === 'egg-beetle') {
          seed.hatched = true;
          nextRun.uidCounter += 1;
          nextRun.deck.push({ uid: `hatch-${nextRun.uidCounter}`, defId: 'al-gold-devour-swarm', upgraded: true });
          hatchNotes.push('🪲【噬金虫卵破壳】获赠暗金卡《噬金虫王催熟+》且每战自带噬金虫群护主！');
        } else if (seed.id === 'egg-tihun') {
          seed.hatched = true;
          nextRun.maxHp += 12;
          nextRun.hp += 12;
          hatchNotes.push('🦍【啼魂冥兽觉醒】最大气血 +12，每战开场震慑敌方 2 层破绽与虚弱！');
        } else if (seed.id === 'seed-quhun') {
          seed.hatched = true;
          nextRun.maxHp += 14;
          nextRun.hp += 14;
          const mythicPick = rollCardChoices(nextRun, rng, 1, 'mythic', achievements)[0];
          if (mythicPick) {
            nextRun.uidCounter += 1;
            nextRun.deck.push({ uid: `hatch-${nextRun.uidCounter}`, defId: mythicPick.id, upgraded: true });
          }
          hatchNotes.push(`⚔️【曲魂煞傀护主】最大气血 +14，并获赠升阶仙品神通《${mythicPick?.name ?? '魔道绝学'}+》！`);
        }
      }

      reward.worldAscensionTitle = '🌌 破界飞升 · 踏入第二幕【浩瀚灵界】！';
      reward.worldAscensionDesc =
        `真元蜕变为灵界元气（威力倍率 1.38×，基础牌全数褪凡升阶，每回合元气晋升为 4 点），即将随机抽取灵界三大平行地域长卷之一！${hatchNotes.length ? ' ' + hatchNotes.join(' ') : ''}`;

      if (!nextRun.trueSpirit) {
        reward.trueSpiritChoices = rng.shuffle(TRUE_SPIRIT_LIST).slice(0, 3);
        reward.pickedTrueSpirit = false;
      }
      if (!nextRun.secondaryMethod) {
        reward.methodChoices = rollSecondaryMethodChoices(nextRun, rng);
        reward.pickedMethod = false;
      }
    }

    if (ascendingToImmortal) {
      const immortalHatchNotes: string[] = [];
      for (const seed of nextRun.karmaSeeds) {
        if (seed.hatched) continue;
        if (seed.id === 'seed-xiedao') {
          seed.hatched = true;
          nextRun.maxHp += 20;
          nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + 20);
          const supPick = rollCardChoices(nextRun, rng, 1, 'supreme', achievements)[0];
          if (supPick) {
            nextRun.uidCounter += 1;
            nextRun.deck.push({ uid: `hatch-${nextRun.uidCounter}`, defId: supPick.id, upgraded: true });
          }
          immortalHatchNotes.push(`⚡【蟹道人苏醒】道祖雷威护体！最大气血 +20，获赠玄天钻晶神通《${supPick?.name ?? '玄天绝学'}+》！`);
        }
      }
      reward.worldAscensionTitle = '☀️ 九九仙劫散尽 · 飞升第三幕【真仙界】！';
      reward.worldAscensionDesc =
        `元气蜕变为大罗仙灵力（威力倍率 1.78×，每回合仙灵力上限晋升为 5 点）！请从七大仙界法则中随机参悟其一，若在本幕结束前集齐 3 枚【掌天秘钥】，将轰开南天门杀入隐藏第四幕！${immortalHatchNotes.length ? ' ' + immortalHatchNotes.join(' ') : ''}`;
      if (!nextRun.supremeLaw) {
        reward.supremeLawChoices = rng.shuffle(SUPREME_LAW_LIST).slice(0, 3);
        reward.pickedSupremeLaw = false;
      }
    }

    if (enteringHeavenlyCourt) {
      reward.worldAscensionTitle = '⚡ 三钥合一 · 撕裂中土南天门（进入隐藏第四幕）！';
      reward.worldAscensionDesc =
        '🩸赤血 · 🌿青木 · ✨玄金三枚掌天秘钥共鸣合一！天庭封界大阵轰然破碎，整备仙躯，迎战九阳道祖与时间道祖【古或今】！';
    }

    reward.materialReward = rng.pick(ENCHANT_LIST);
    reward.consumableReward = rng.pick(CONSUMABLE_LIST);
    if (combat.enemy.tier === 'tribulation' && combat.outcome === 'victory') {
      nextRun.daoTokens += 1;
      reward.daoTokenGained = true;
    }
  }

  nextRun.combat = null;
  nextRun.reward = reward;
  nextRun.phase = combat.nodeType === 'boss' ? 'breakthrough' : 'reward';
  nextRun.lootRngState = rng.state;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimRewardCard(run: RunState, cardDefId: string): RunState {
  if (!run.reward || run.reward.pickedCard) return run;
  const nextRun: RunState = structuredClone(run);
  const copies = nextRun.mutators?.includes('mut-hoarder') ? 2 : 1;
  for (let i = 0; i < copies; i++) {
    nextRun.uidCounter += 1;
    nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: cardDefId, upgraded: nextRun.stage >= 3 });
  }
  nextRun.reward!.pickedCard = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimRewardRelic(run: RunState): RunState {
  if (!run.reward?.relicReward || run.reward.pickedRelic) return run;
  const nextRun: RunState = structuredClone(run);
  grantRelicWithPickupEffect(nextRun, nextRun.reward!.relicReward!.id);
  nextRun.reward!.pickedRelic = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimRewardMaterial(run: RunState): RunState {
  if (!run.reward?.materialReward || run.reward.pickedMaterial) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.materials.push(nextRun.reward!.materialReward!.id);
  nextRun.reward!.pickedMaterial = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimRewardConsumable(run: RunState): RunState {
  if (!run.reward?.consumableReward || run.reward.pickedConsumable) return run;
  const nextRun: RunState = structuredClone(run);
  const cid = nextRun.reward!.consumableReward!.id;
  const maxPouch = nextRun.maxConsumables ?? 3;
  if (nextRun.consumables.length < maxPouch) nextRun.consumables.push(cid);
  else nextRun.consumables[maxPouch - 1] = cid;
  nextRun.reward!.pickedConsumable = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimRewardTreasure(run: RunState): RunState {
  if (!run.reward?.treasureReward || run.reward.pickedTreasure) return run;
  const nextRun: RunState = structuredClone(run);
  const tid = nextRun.reward!.treasureReward!.id;
  if (nextRun.treasures.length < 2) nextRun.treasures.push(tid);
  else nextRun.treasures[1] = tid;
  nextRun.reward!.pickedTreasure = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimSecondaryMethod(run: RunState, methodId: SecondaryMethodId): RunState {
  if (!run.reward?.methodChoices || run.reward.pickedMethod) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.secondaryMethod = methodId;
  nextRun.reward!.pickedMethod = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimTrueSpirit(run: RunState, spiritId: TrueSpiritId): RunState {
  if (!run.reward?.trueSpiritChoices || run.reward.pickedTrueSpirit) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.trueSpirit = spiritId;
  if (spiritId === 'spirit-dragon') {
    nextRun.maxHp += 22;
    nextRun.hp += 22;
  }
  nextRun.reward!.pickedTrueSpirit = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimSupremeLaw(run: RunState, lawId: SupremeLawId): RunState {
  if (!run.reward?.supremeLawChoices || run.reward.pickedSupremeLaw) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.supremeLaw = lawId;
  nextRun.reward!.pickedSupremeLaw = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimBreakthroughLaw(run: RunState, lawId: string): RunState {
  if (!run.reward?.lawChoices || run.reward.pickedLaw) return run;
  const nextRun: RunState = structuredClone(run);
  grantRelicWithPickupEffect(nextRun, lawId);
  nextRun.reward!.pickedLaw = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function finishRewardAndAdvance(run: RunState, meta: MetaSave): RunState {
  const nextRun: RunState = structuredClone(run);
  const wasBoss = Boolean(nextRun.reward?.isBossReward);
  nextRun.reward = null;

  if (wasBoss && nextRun.stage < 4) {
    const rng = new SeededRng(nextRun.rngState);
    const nextStage = (nextRun.stage + 1) as StageNumber;
    let nextAct: ActNumber = 10;
    if (nextStage === 2) {
      nextAct = rng.pick<ActNumber>([4, 5, 6]);
    } else if (nextStage === 3) {
      nextAct = rng.pick<ActNumber>([7, 8, 9]);
    } else {
      nextAct = 10;
    }
    nextRun.stage = nextStage;
    nextRun.act = nextAct;
    nextRun.routeActs = [...(nextRun.routeActs ?? []), nextAct];
    nextRun.realm = ACT_REALM_MAP[nextAct];
    recordActMilestoneInMeta(meta, nextAct, nextStage);
    nextRun.map = generateActMap(nextAct, rng, meta.pastLifeRemnant);
    nextRun.currentNodeId = null;
    nextRun.rngState = rng.state;
  }

  nextRun.phase = 'map';
  saveActiveRun(nextRun);
  return nextRun;
}

function applyClaimedAuctionLot(nextRun: RunState, lot: AuctionLot, rng: SeededRng): void {
  if (lot.kind === 'card') {
    nextRun.uidCounter += 1;
    nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: lot.refId, upgraded: true });
  } else if (lot.kind === 'relic') {
    grantRelicWithPickupEffect(nextRun, lot.refId);
  } else if (lot.kind === 'maxhp') {
    const gain = Number(lot.refId) || 16;
    nextRun.maxHp += gain;
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + Math.round(nextRun.maxHp * 0.5));
  } else if (lot.kind === 'mystery-box') {
    const roll = rng.next();
    const availWarp = WARPING_RELIC_LIST.filter((r) => !nextRun.relics.includes(r.id));
    if (roll < 0.42 && availWarp.length > 0) {
      grantRelicWithPickupEffect(nextRun, rng.pick(availWarp).id);
    } else if (roll < 0.75) {
      const myth = rng.pick(getMythicTreasures());
      if (nextRun.treasures.length < 2) nextRun.treasures.push(myth.id);
      else nextRun.treasures[0] = myth.id;
    } else {
      nextRun.daoTokens += 1;
      upgradeRandomCardsInDeck(nextRun, rng, 2);
    }
  }
}

export function auctionBuyLot(run: RunState, lotId: string): RunState {
  if (run.phase !== 'auction' || !run.auction) return run;
  const lot = run.auction.lots.find((l) => l.id === lotId);
  if (!lot || lot.claimed || run.gold < lot.price) return run;

  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);
  nextRun.gold -= lot.price;
  const target = nextRun.auction!.lots.find((l) => l.id === lotId)!;
  target.claimed = true;
  applyClaimedAuctionLot(nextRun, target, rng);
  nextRun.rngState = rng.state;
  saveActiveRun(nextRun);
  return nextRun;
}

export function auctionAmbushBuyer(run: RunState): RunState {
  if (run.phase !== 'auction' || !run.auction) return run;
  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);

  const unclaimed = nextRun.auction!.lots.find((l) => !l.claimed);
  if (unclaimed) {
    unclaimed.claimed = true;
    applyClaimedAuctionLot(nextRun, unclaimed, rng);
  }
  nextRun.auction = null;
  const enemy = pickEnemyForNode(nextRun.act, 'fury', () => rng.next());
  nextRun.rngState = rng.state;
  const inCombat = initCombat(nextRun, enemy, 'fury-elite', { nodeRow: 5 });
  saveActiveRun(inCombat);
  return inCombat;
}

export function abodeUpgradeOrEnchant(run: RunState, cardUid: string, enchantId?: EnchantId): RunState {
  if (run.phase !== 'abode' || run.abodeUsed) return run;
  const nextRun: RunState = structuredClone(run);
  const card = nextRun.deck.find((c) => c.uid === cardUid);
  if (!card) return run;

  card.upgraded = true;
  if (enchantId) {
    const mIdx = nextRun.materials.indexOf(enchantId);
    if (mIdx >= 0) {
      nextRun.materials.splice(mIdx, 1);
      card.enchant = enchantId;
    }
  }
  nextRun.abodeUsed = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function abodeBrewElixir(run: RunState, mode: 'steady' | 'bold'): { nextRun: RunState; message: string } {
  if (run.phase !== 'abode' || run.abodeUsed) return { nextRun: run, message: '' };
  if (run.relics.includes('rel-boss-coffee')) {
    return { nextRun: run, message: '【不灭真火盏】已封锁洞府炼丹回血，请改用淬火升阶或斩三尸！' };
  }
  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);
  let message = '';
  const act1Bonus = nextRun.act === 1 ? 12 : 0;

  if (mode === 'steady') {
    const abodeBonusPct = nextRun.pureMode ? 0 : (nextRun.talentLevels?.abode ?? 0) * 0.05;
    const asc15Mult = nextRun.ascension >= 15 ? 0.85 : 1;
    const heal = Math.max(6, Math.round((nextRun.maxHp * (0.35 + abodeBonusPct) + act1Bonus) * asc15Mult));
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + heal);
    const maxPouch = nextRun.maxConsumables ?? 3;
    if (nextRun.consumables.length < maxPouch) {
      const bonusPill = rng.pick(CONSUMABLE_LIST.filter((c) => c.kind === 'pill'));
      nextRun.consumables.push(bonusPill.id);
      message = `文火成丹！恢复 ${heal} 点气血，并随炉凝出 1 枚【${bonusPill.name}】入袋！`;
    } else {
      message = `文火成丹！恢复 ${heal} 点气血。`;
    }
  } else {
    const roll = rng.next();
    const maxGain = nextRun.stage >= 3 ? 20 : nextRun.stage === 2 ? 16 : 12;
    if (roll < 0.68) {
      nextRun.maxHp += maxGain;
      nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + maxGain * 2 + act1Bonus);
      message = `丹云蔽日，九转金丹成！最大气血永久 +${maxGain}，并恢复大量气血！`;
    } else {
      nextRun.hp = Math.max(1, nextRun.hp - 10);
      nextRun.uidCounter += 1;
      nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: 'curse-whisper', upgraded: false });
      message = '猛火炸炉！灼伤 10 点气血，并引来 1 张【心魔低语】。';
    }
  }

  nextRun.abodeUsed = true;
  nextRun.rngState = rng.state;
  saveActiveRun(nextRun);
  return { nextRun, message };
}

/** 洞府凝练【🌿 青木秘钥】（消耗当次洞府常规整备机会，用于开启隐藏第四幕！） */
export function abodeFuseCards(
  run: RunState,
  uidA: string,
  uidB: string,
  achievements: string[] = [],
): { nextRun: RunState; message: string } {
  if (run.phase !== 'abode' || run.abodeUsed || uidA === uidB || run.deck.length < 6) {
    return { nextRun: run, message: '' };
  }
  const cA = run.deck.find((c) => c.uid === uidA);
  const cB = run.deck.find((c) => c.uid === uidB);
  if (!cA || !cB) return { nextRun: run, message: '' };
  const defA = CARDS[cA.defId];
  const defB = CARDS[cB.defId];
  if (!defA || !defB || defA.type === 'curse' || defB.type === 'curse') {
    return { nextRun: run, message: '' };
  }

  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);
  const rank: Record<string, number> = { starter: 0, common: 1, rare: 2, mythic: 3, supreme: 4 };
  const maxRank = Math.max(rank[defA.rarity] ?? 0, rank[defB.rarity] ?? 0);

  let targetRarity: CardRarity = 'rare';
  const roll = rng.next();
  if (maxRank <= 0) {
    targetRarity = roll < 0.35 ? 'rare' : 'common';
  } else if (maxRank === 1) {
    targetRarity = roll < 0.35 ? 'mythic' : 'rare';
  } else {
    targetRarity = roll < 0.35 ? 'supreme' : 'mythic';
  }

  nextRun.deck = nextRun.deck.filter((c) => c.uid !== uidA && c.uid !== uidB);
  const rolled = rollCardChoices(nextRun, rng, 1, targetRarity, achievements)[0] ?? rollCardChoices(nextRun, rng, 1, undefined, achievements)[0];
  if (rolled) {
    nextRun.uidCounter += 1;
    nextRun.deck.push({ uid: `fuse-${nextRun.uidCounter}`, defId: rolled.id, upgraded: true });
  }
  nextRun.abodeUsed = true;
  nextRun.rngState = rng.state;
  saveActiveRun(nextRun);
  const rarityLabel =
    rolled?.rarity === 'supreme'
      ? '❖玄天钻晶'
      : rolled?.rarity === 'mythic'
        ? '✦仙品鎏金'
        : rolled?.rarity === 'rare'
          ? '◈宝品玄蓝'
          : '◆灵品翠玉';
  return {
    nextRun,
    message: `🔥 炉火冲霄！以《${defA.name}》+《${defB.name}》熔炼出【${rarityLabel}】神通《${rolled?.name ?? '奇术'}+》！`,
  };
}

export function abodeForgeVerdantKey(run: RunState): { nextRun: RunState; message: string } {
  if (run.phase !== 'abode' || run.abodeUsed || run.heavenKeys?.includes('verdant')) {
    return { nextRun: run, message: '' };
  }
  const nextRun: RunState = structuredClone(run);
  grantHeavenKey(nextRun, 'verdant');
  const smallHeal = Math.max(8, Math.round(nextRun.maxHp * 0.15));
  nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + smallHeal);
  nextRun.abodeUsed = true;
  saveActiveRun(nextRun);
  return {
    nextRun,
    message: `🌿 灵脉精粹凝聚成形！成功炼得【掌天青木秘钥】（已集 ${nextRun.heavenKeys.length}/3 钥），并调息恢复 ${smallHeal} 点气血！`,
  };
}

export function abodePurgeCard(run: RunState, cardUid: string): RunState {
  if (run.phase !== 'abode' || run.abodeUsed || run.deck.length <= 5) return run;
  if (hasRelicHook(run, 'fifth-card-echo') > 0) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.deck = nextRun.deck.filter((c) => c.uid !== cardUid);
  nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + 8);
  nextRun.abodeUsed = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function abodeCleanseSha(run: RunState): { nextRun: RunState; message: string } {
  if (run.phase !== 'abode' || run.abodeUsed) return { nextRun: run, message: '' };
  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);
  const sha = nextRun.shaCorruption ?? 0;
  const hpGain = 18 + Math.floor(sha * 0.2);
  nextRun.shaCorruption = 0;
  nextRun.maxHp += hpGain;
  nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + Math.round(nextRun.maxHp * 0.45));
  const mat = rng.pick(ENCHANT_LIST);
  nextRun.materials.push(mat.id);
  nextRun.abodeUsed = true;
  nextRun.rngState = rng.state;
  saveActiveRun(nextRun);
  return {
    nextRun,
    message: `🌊 洗煞淬窍功成！体内煞气涤荡一空，点亮仙窍永久 +${hpGain} 最大气血，并凝出【${mat.materialName}】！`,
  };
}

export function abodeSpendDaoToken(
  run: RunState,
  mode: 'empower-three' | 'second-method',
): { nextRun: RunState; message: string } {
  if (run.phase !== 'abode') return { nextRun: run, message: '' };
  if (mode === 'empower-three' && run.daoTokens < 1) return { nextRun: run, message: '' };
  if (mode === 'second-method' && run.daoTokens < 2) return { nextRun: run, message: '' };

  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);
  let message = '';

  if (mode === 'empower-three') {
    nextRun.daoTokens -= 1;
    const count = upgradeRandomCardsInDeck(nextRun, rng, 3);
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + Math.round(nextRun.maxHp * 0.5));
    message = `✦ 掌天绿液灌顶！瞬间催熟升级了 ${count} 张神通牌，并恢复大量气血！`;
  } else {
    nextRun.daoTokens -= 2;
    const availMethods = SECONDARY_METHOD_LIST.filter(
      (m) =>
        m.unlockLineage !== nextRun.lineage &&
        m.id !== nextRun.secondaryMethod &&
        m.id !== nextRun.secondSecondaryMethod,
    );
    if (!nextRun.secondSecondaryMethod && availMethods.length > 0) {
      const picked = rng.pick(availMethods);
      if (!nextRun.secondaryMethod) nextRun.secondaryMethod = picked.id;
      else nextRun.secondSecondaryMethod = picked.id;
      message = `✦ 掌天悟道！逆天兼修【${picked.name}】，双辅修化学反应同时生效！`;
    } else {
      nextRun.baseQi = Math.min(6, nextRun.baseQi + 1);
      nextRun.maxHp += 24;
      nextRun.hp += 24;
      message = '✦ 掌天造化圆满！每回合行动上限永久 +1，最大气血永久 +24！';
    }
  }

  nextRun.rngState = rng.state;
  saveActiveRun(nextRun);
  return { nextRun, message };
}

export function leaveSubSceneToMap(run: RunState): RunState {
  const nextRun: RunState = structuredClone(run);
  nextRun.phase = 'map';
  nextRun.activeEvent = null;
  nextRun.eventResultText = null;
  nextRun.shop = null;
  nextRun.auction = null;
  saveActiveRun(nextRun);
  return nextRun;
}

function applyEncounterEffectObject(
  nextRun: RunState,
  e: EncounterEffect,
  rng: SeededRng,
  achievements: string[],
): { enterMethodPick?: boolean; ambushTier?: 'elite' | 'fury' } {
  if (e.gold) nextRun.gold += e.gold;
  if (e.maxHp) {
    nextRun.maxHp += e.maxHp;
    nextRun.hp += e.maxHp;
  }
  if (e.hp) {
    if (e.hp > 0) nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + e.hp);
    else nextRun.hp = Math.max(1, nextRun.hp + e.hp);
  }
  if (e.addRandomCard) {
    const picked = rollCardChoices(nextRun, rng, 1, e.addRandomCard, achievements)[0];
    if (picked) {
      nextRun.uidCounter += 1;
      nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: picked.id, upgraded: nextRun.stage >= 3 });
    }
  }
  if (e.addSpecificCard && CARDS[e.addSpecificCard]) {
    nextRun.uidCounter += 1;
    nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: e.addSpecificCard, upgraded: nextRun.stage >= 2 });
  }
  if (e.upgradeRandomCards) {
    upgradeRandomCardsInDeck(nextRun, rng, e.upgradeRandomCards);
  }
  if (e.transformStarterCards) {
    transformStarterCardsInDeck(nextRun, rng, e.transformStarterCards, achievements);
  }
  if (e.addCurse) {
    nextRun.uidCounter += 1;
    nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: e.addCurse, upgraded: false });
  }
  if (e.addWarpingRelic) {
    const avail = WARPING_RELIC_LIST.filter((r) => !nextRun.relics.includes(r.id));
    const rel = avail.length > 0 ? rng.pick(avail) : pickNewRelic(nextRun, rng, achievements);
    if (rel) grantRelicWithPickupEffect(nextRun, rel.id);
  } else if (e.addRelic) {
    const rel = pickNewRelic(nextRun, rng, achievements);
    if (rel) grantRelicWithPickupEffect(nextRun, rel.id);
  }
  if (e.addMaterial) {
    nextRun.materials.push(e.addMaterial);
  }
  if (e.addConsumable) {
    const con = rng.pick(CONSUMABLE_LIST);
    const cap = nextRun.maxConsumables ?? 3;
    if (nextRun.consumables.length < cap) nextRun.consumables.push(con.id);
    else nextRun.consumables[cap - 1] = con.id;
  }
  if (e.removeRandomCard && nextRun.deck.length > 5) {
    const curseIdx = nextRun.deck.findIndex((c) => CARDS[c.defId]?.type === 'curse');
    const starterIdx = nextRun.deck.findIndex((c) => CARDS[c.defId]?.rarity === 'starter');
    const targetIdx = curseIdx >= 0 ? curseIdx : starterIdx >= 0 ? starterIdx : 0;
    nextRun.deck.splice(targetIdx, 1);
  }
  if (e.gainDaoToken) {
    nextRun.daoTokens += 1;
  }
  if (e.grantHeavenKey) {
    grantHeavenKey(nextRun, e.grantHeavenKey);
  }
  if (e.plantKarmaSeed) {
    if (!nextRun.karmaSeeds.some((k) => k.id === e.plantKarmaSeed)) {
      nextRun.karmaSeeds.push({ id: e.plantKarmaSeed, plantedStage: nextRun.stage });
    }
  }
  if (e.triggerAmbushTier) {
    return { ambushTier: e.triggerAmbushTier };
  }
  if (e.offerSecondaryMethod && !nextRun.secondaryMethod) {
    return { enterMethodPick: true };
  }
  return {};
}

export function chooseEncounterOption(run: RunState, choiceId: string, achievements: string[] = []): RunState {
  if (run.phase !== 'event' || !run.activeEvent) return run;
  const choice = run.activeEvent.choices.find((c) => c.id === choiceId);
  if (!choice) return run;
  if (choice.goldCost && run.gold < choice.goldCost) return run;

  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);

  if (nextRun.activeEvent?.reqKarmaSeed) {
    const seed = nextRun.karmaSeeds.find((s) => s.id === nextRun.activeEvent?.reqKarmaSeed);
    if (seed) seed.hatched = true;
  }

  if (choice.goldCost) nextRun.gold -= choice.goldCost;
  if (choice.hpCost) nextRun.hp = Math.max(1, nextRun.hp - choice.hpCost);
  if (choice.maxHpCost) {
    nextRun.maxHp = Math.max(20, nextRun.maxHp - choice.maxHpCost);
    nextRun.hp = Math.min(nextRun.hp, nextRun.maxHp);
  }

  let succeeded = true;
  if (choice.gambleChance !== undefined) {
    succeeded = rng.next() < choice.gambleChance;
  }

  const chosenEff = succeeded ? choice.effect : (choice.failEffect ?? {});
  const special = applyEncounterEffectObject(nextRun, chosenEff, rng, achievements);

  if (special.ambushTier) {
    nextRun.activeEvent = null;
    nextRun.eventResultText = null;
    const foe = pickEnemyForNode(nextRun.act, special.ambushTier, () => rng.next());
    nextRun.rngState = rng.state;
    const nodeType = special.ambushTier === 'fury' ? 'fury-elite' : 'elite';
    const inCombat = initCombat(nextRun, foe, nodeType, {
      nodeRow: 5,
      anomaly: 'hermit-trove',
    });
    saveActiveRun(inCombat);
    return inCombat;
  }

  if (special.enterMethodPick) {
    nextRun.activeEvent = null;
    nextRun.reward = {
      gold: 0,
      cardChoices: rollCardChoices(nextRun, rng, 3, undefined, achievements),
      methodChoices: rollSecondaryMethodChoices(nextRun, rng),
      pickedMethod: false,
      pickedCard: false,
      pickedRelic: true,
      pickedTreasure: true,
      pickedMaterial: true,
    };
    nextRun.phase = 'reward';
    nextRun.rngState = rng.state;
    saveActiveRun(nextRun);
    return nextRun;
  }

  nextRun.eventResultText = succeeded
    ? `✨ 抉择「${choice.label}」：${choice.rewardText}`
    : `⚡ ${choice.gambleFailText ?? '机缘逆转，虽有波折仍全身而退。'}`;
  nextRun.rngState = rng.state;
  saveActiveRun(nextRun);
  return nextRun;
}

export function shopBuyCard(run: RunState, index: number): RunState {
  if (!run.shop || !run.shop.cards[index] || run.shop.cards[index].sold) return run;
  const item = run.shop.cards[index];
  if (run.gold < item.price) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= item.price;
  nextRun.shop!.cards[index].sold = true;
  nextRun.uidCounter += 1;
  nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: item.def.id, upgraded: nextRun.stage >= 3 });
  saveActiveRun(nextRun);
  return nextRun;
}

export function shopBuyRelic(run: RunState, index: number): RunState {
  if (!run.shop || !run.shop.relics[index] || run.shop.relics[index].sold) return run;
  const item = run.shop.relics[index];
  if (run.gold < item.price) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= item.price;
  nextRun.shop!.relics[index].sold = true;
  grantRelicWithPickupEffect(nextRun, item.def.id);
  saveActiveRun(nextRun);
  return nextRun;
}

export function shopBuyMaterial(run: RunState, index: number): RunState {
  if (!run.shop || !run.shop.materials[index] || run.shop.materials[index].sold) return run;
  const item = run.shop.materials[index];
  if (run.gold < item.price) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= item.price;
  nextRun.shop!.materials[index].sold = true;
  nextRun.materials.push(item.def.id);
  saveActiveRun(nextRun);
  return nextRun;
}

export function shopBuyConsumable(run: RunState, index: number): RunState {
  if (!run.shop || !run.shop.consumables[index] || run.shop.consumables[index].sold) return run;
  const item = run.shop.consumables[index];
  const maxPouch = run.maxConsumables ?? 3;
  if (run.gold < item.price || run.consumables.length >= maxPouch) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= item.price;
  nextRun.shop!.consumables[index].sold = true;
  nextRun.consumables.push(item.def.id);
  saveActiveRun(nextRun);
  return nextRun;
}

export function shopBuyHeavenKey(run: RunState): RunState {
  if (
    !run.shop ||
    run.shop.heavenKeyBought ||
    !run.shop.heavenKeyShardPrice ||
    run.gold < run.shop.heavenKeyShardPrice
  ) {
    return run;
  }
  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= nextRun.shop!.heavenKeyShardPrice!;
  nextRun.shop!.heavenKeyBought = true;
  grantHeavenKey(nextRun, 'golden');
  saveActiveRun(nextRun);
  return nextRun;
}

export function shopBuyElixir(run: RunState): RunState {
  if (!run.shop || run.shop.elixirBought || run.gold < run.shop.elixirPrice) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= nextRun.shop!.elixirPrice;
  nextRun.shop!.elixirBought = true;
  const gain = nextRun.stage >= 3 ? 18 : nextRun.stage === 2 ? 14 : 10;
  nextRun.maxHp += gain;
  nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + Math.round(gain * 2.5));
  saveActiveRun(nextRun);
  return nextRun;
}

export function shopPurgeCard(run: RunState, cardUid: string): RunState {
  if (!run.shop || run.shop.purged || run.gold < run.shop.purgePrice || run.deck.length <= 5) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= nextRun.shop!.purgePrice;
  nextRun.shop!.purgeCount = (nextRun.shop!.purgeCount ?? 0) + 1;
  nextRun.shop!.purgePrice += 45;
  nextRun.shop!.purged = nextRun.shop!.purgeCount >= 3;
  nextRun.deck = nextRun.deck.filter((c) => c.uid !== cardUid);
  saveActiveRun(nextRun);
  return nextRun;
}

export function shopRestock(run: RunState, achievements: string[] = []): RunState {
  if (!run.shop || run.gold < run.shop.restockPrice) return run;
  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);
  nextRun.gold -= nextRun.shop!.restockPrice;
  const nextCount = (nextRun.shop!.restockCount ?? 0) + 1;
  const prevPurgePrice = nextRun.shop!.purgePrice;
  const prevPurgeCount = nextRun.shop!.purgeCount;
  const prevPurged = nextRun.shop!.purged;
  const prevForged = nextRun.shop!.treasureForged;
  const prevKeyBought = nextRun.shop!.heavenKeyBought;
  const isBlack = Boolean(nextRun.shop!.isBlackMarket);

  nextRun.shop = buildShopStock(nextRun, rng, achievements, nextCount, isBlack);
  nextRun.shop.purgePrice = prevPurgePrice;
  nextRun.shop.purgeCount = prevPurgeCount;
  nextRun.shop.purged = prevPurged;
  nextRun.shop.treasureForged = prevForged;
  if (prevKeyBought) nextRun.shop.heavenKeyBought = true;
  nextRun.rngState = rng.state;
  saveActiveRun(nextRun);
  return nextRun;
}

export function shopForgeTreasure(run: RunState): RunState {
  if (!run.shop || run.shop.treasureForged || (run.treasureTier ?? 0) >= 3 || run.gold < run.shop.treasureForgePrice) {
    return run;
  }
  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= nextRun.shop!.treasureForgePrice;
  nextRun.treasureTier = (nextRun.treasureTier ?? 0) + 1;
  nextRun.shop!.treasureForged = true;
  saveActiveRun(nextRun);
  return nextRun;
}

export function shopExpandPouch(run: RunState): RunState {
  if (!run.shop || (run.maxConsumables ?? 3) >= 4 || run.gold < run.shop.pouchExpandPrice) {
    return run;
  }
  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= nextRun.shop!.pouchExpandPrice;
  nextRun.maxConsumables = 4;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimPastLifeRemnant(run: RunState, meta: MetaSave, mode: 'card' | 'treasure' | 'enlighten'): RunState {
  if (run.phase !== 'remnant' || !meta.pastLifeRemnant) return run;
  const nextRun: RunState = structuredClone(run);
  const rem = meta.pastLifeRemnant;

  if (mode === 'card' && rem.leftCard) {
    nextRun.uidCounter += 1;
    nextRun.deck.push({ ...rem.leftCard, uid: `rem-${nextRun.uidCounter}`, chaosCost: undefined });
  } else if (mode === 'treasure' && rem.leftTreasureId) {
    if (!nextRun.treasures.includes(rem.leftTreasureId)) {
      if (nextRun.treasures.length < 2) nextRun.treasures.push(rem.leftTreasureId);
      else nextRun.treasures[1] = rem.leftTreasureId;
    }
  } else {
    nextRun.maxHp += 18;
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + 36);
  }

  nextRun.phase = 'map';
  saveActiveRun(nextRun);
  return nextRun;
}

export { ENCHANTS, CONSUMABLES };
