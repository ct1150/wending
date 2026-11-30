import { CARDS, getUnlockedRewardCardPool } from '../content/cards';
import { CONSUMABLE_LIST, CONSUMABLES } from '../content/consumables';
import { pickEncounter } from '../content/encounters';
import { pickEnemyForNode } from '../content/enemies';
import {
  ACT_REALM_MAP,
  getRootById,
  getWorldByAct,
  LINEAGES,
  ROOTS,
  SUPREME_LAW_LIST,
  TRUE_SPIRIT_LIST,
  WORLD_INFO,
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
} from '../content/treasures';
import { initCombat } from './combat-engine';
import { generateActMap, getReachableNodeIds } from './map-generator';
import { recordActMilestoneInMeta, saveActiveRun } from './meta-save';
import { hashSeed, SeededRng } from './rng';
import type {
  ActNumber,
  AuctionLot,
  BlessingOption,
  BreakthroughGrade,
  CardDef,
  CardInstance,
  EnchantId,
  LineageId,
  MetaSave,
  RelicDef,
  RewardState,
  RunState,
  SecondaryMethodId,
  ShopStock,
  SupremeLawId,
  TrueSpiritId,
  WorldId,
} from './types';

function hasRelicHook(run: RunState, hook: string): number {
  let total = 0;
  for (const id of run.relics) {
    const def = RELICS[id];
    if (def && def.hook === hook) total += def.value;
  }
  return total;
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

export const STARTING_BLESSINGS: BlessingOption[] = [
  {
    id: 'gold',
    title: '掌天遗泽 · 灵石充盈',
    costText: '无代价',
    rewardText: '立即获得 +90 灵石与 1 枚随机【乾坤丹符】',
  },
  {
    id: 'purge-two',
    title: '大衍涤心 · 剑心纯粹',
    costText: '无代价',
    rewardText: '立即精简删去牌库中 2 张基础牌，永久提升 10 点最大气血',
  },
  {
    id: 'gamble-relic',
    title: '逆天豪赌 · 献祭本源',
    costText: '代价：扣除 14 点最大气血上限',
    rewardText: '立即获得 1 件随机【古宝遗物】+ 1 份【附魔灵材】',
  },
  {
    id: 'mythic-treasure',
    title: '重铸本命 · 先天玄天仙器',
    costText: '代价：交出初始本命法宝',
    rewardText: '直接换取 1 件【绝世神话本命法宝】（定义整局流派！）',
  },
];

export function createNewRun(params: {
  name: string;
  lineage: LineageId;
  rootId: string;
  seed: number;
  ascension: number;
  meta: MetaSave;
  startWorld?: WorldId;
  skipBlessing?: boolean;
  isDailyChallenge?: boolean;
  dailyDate?: string;
  mutators?: string[];
}): RunState {
  const rng = new SeededRng(params.seed);
  const lin = LINEAGES[params.lineage];
  const root = getRootById(params.rootId);
  const muts = params.mutators ?? [];
  const startWorld: WorldId = params.startWorld ?? 'mortal';
  const startAct: ActNumber = WORLD_INFO[startWorld].startAct;

  let uid = 1;
  const upgradeStarter = startWorld !== 'mortal';
  const deck: CardInstance[] = lin.starterDeck.map((defId) => ({
    uid: `c-${uid++}`,
    defId,
    upgraded: upgradeStarter,
  }));

  const shortCandleLoss = muts.includes('mut-short-candle') ? 18 : 0;
  const worldBonusHp = startWorld === 'immortal' ? 265 : startWorld === 'spirit' ? 115 : 0;
  const maxHp = Math.max(
    35,
    lin.baseHp + (root.bonusMaxHp ?? 0) + worldBonusHp - params.ascension * 3 - shortCandleLoss,
  );
  const baseQi = startWorld === 'immortal' ? 5 : startWorld === 'spirit' ? 4 : 3;
  const gold = startWorld === 'immortal' ? 260 : startWorld === 'spirit' ? 145 : 55;
  const map = generateActMap(startAct, rng, params.meta.pastLifeRemnant);

  const consumables: string[] = [];
  if (muts.includes('mut-alchemy-boom')) {
    for (let i = 0; i < 3; i++) consumables.push(rng.pick(CONSUMABLE_LIST).id);
  } else {
    consumables.push(rng.pick(['con-heal-pill', 'con-wind-redraw', 'con-frost-talisman']));
    if (startWorld !== 'mortal') consumables.push('con-revive-doll');
  }

  const run: RunState = {
    version: 3,
    seed: params.seed,
    rngState: rng.state,
    generation: params.meta.totalLives + 1,
    ascension: params.ascension,
    name: params.name.trim() || '韩立',
    lineage: params.lineage,
    secondaryMethod: null,
    secondSecondaryMethod: null,
    trueSpirit: null,
    supremeLaw: null,
    startWorld,
    treasureTier: 0,
    maxConsumables: 3,
    shaCorruption: 0,
    rootId: root.id,
    act: startAct,
    realm: ACT_REALM_MAP[startAct],
    hp: maxHp,
    maxHp,
    baseQi,
    gold,
    daoTokens: startWorld === 'immortal' ? 2 : startWorld === 'spirit' ? 1 : 0,
    deck,
    treasures: [lin.starterTreasureId],
    relics: [],
    materials: [],
    consumables: consumables.slice(0, 3),
    blessingOptions: params.skipBlessing ? undefined : STARTING_BLESSINGS,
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

  // 若直接从【灵界篇】或【仙界篇】开局，自动配齐前界成型的精锐牌组、辅修心法、法宝与古宝！
  if (startWorld === 'spirit' || startWorld === 'immortal') {
    const availMethods = SECONDARY_METHOD_LIST.filter((m) => m.unlockLineage !== run.lineage);
    if (availMethods.length > 0) run.secondaryMethod = rng.pick(availMethods).id;

    const bonusCardCount = startWorld === 'immortal' ? 6 : 4;
    const bonusCards = rollCardChoices(run, rng, bonusCardCount, undefined, params.meta.achievements);
    for (const c of bonusCards) {
      run.uidCounter += 1;
      run.deck.push({ uid: `c-${run.uidCounter}`, defId: c.id, upgraded: true });
    }
    if (startWorld === 'immortal') {
      const mythicPick = rollCardChoices(run, rng, 2, 'mythic', params.meta.achievements);
      for (const mc of mythicPick) {
        run.uidCounter += 1;
        run.deck.push({ uid: `c-${run.uidCounter}`, defId: mc.id, upgraded: true });
      }
    }
    const relicPool = rng.shuffle(getUnlockedRelicList(params.meta.achievements, startAct));
    for (const r of relicPool.slice(0, startWorld === 'immortal' ? 5 : 3)) {
      grantRelicWithPickupEffect(run, r.id);
    }
    run.materials.push(rng.pick(ENCHANT_LIST).id);

    if (startWorld === 'immortal') {
      run.treasures = [rng.pick(getMythicTreasures()).id];
      run.treasureTier = 2;
      for (const lr of rng.shuffle(LAW_RELIC_LIST).slice(0, 2)) {
        grantRelicWithPickupEffect(run, lr.id);
      }
      run.trueSpirit = rng.pick(TRUE_SPIRIT_LIST).id;
    }

    if (params.skipBlessing) {
      if (!run.trueSpirit) run.trueSpirit = rng.pick(TRUE_SPIRIT_LIST).id;
      if (startWorld === 'immortal') run.supremeLaw = rng.pick(SUPREME_LAW_LIST).id;
    }
  }

  if (muts.includes('mut-short-candle')) {
    run.gold += 100;
    const pool = getUnlockedRelicList(params.meta.achievements, startAct).filter((r) => !run.relics.includes(r.id));
    for (const r of rng.shuffle(pool).slice(0, 2)) grantRelicWithPickupEffect(run, r.id);
  }

  run.rngState = rng.state;
  saveActiveRun(run);
  return run;
}

export function chooseStartingBlessing(run: RunState, optionId: BlessingOption['id'], meta?: MetaSave): RunState {
  if (run.phase !== 'blessing') return run;
  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);

  if (optionId === 'gold') {
    nextRun.gold += 90;
    if (nextRun.consumables.length < 3) nextRun.consumables.push(rng.pick(CONSUMABLE_LIST).id);
  } else if (optionId === 'purge-two') {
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
  } else if (optionId === 'gamble-relic') {
    nextRun.maxHp = Math.max(30, nextRun.maxHp - 14);
    nextRun.hp = Math.min(nextRun.hp, nextRun.maxHp);
    const rel = pickNewRelic(nextRun, rng, meta?.achievements);
    if (rel) grantRelicWithPickupEffect(nextRun, rel.id);
    nextRun.materials.push(rng.pick(ENCHANT_LIST).id);
  } else if (optionId === 'mythic-treasure') {
    const mythics = getMythicTreasures();
    nextRun.treasures = [rng.pick(mythics).id];
  }

  nextRun.blessingOptions = undefined;
  nextRun.rngState = rng.state;

  // 若选择从灵界篇/仙界篇直接开局，赐福后立即进入真灵血脉或三大至尊法则择一界面！
  if (nextRun.act === 4 && !nextRun.trueSpirit) {
    nextRun.reward = {
      gold: 0,
      cardChoices: [],
      pickedCard: true,
      pickedRelic: true,
      pickedTreasure: true,
      pickedMaterial: true,
      worldAscensionTitle: '🌌 灵界降临 · 觉醒真灵血脉',
      worldAscensionDesc: '你已携人界大成修为踏入风元大陆，择一真灵法相开启灵界篇征途：',
      trueSpiritChoices: TRUE_SPIRIT_LIST,
      pickedTrueSpirit: false,
    };
    nextRun.phase = 'breakthrough';
    saveActiveRun(nextRun);
    return nextRun;
  }

  if (nextRun.act === 7 && !nextRun.supremeLaw) {
    nextRun.reward = {
      gold: 0,
      cardChoices: [],
      pickedCard: true,
      pickedRelic: true,
      pickedTreasure: true,
      pickedMaterial: true,
      worldAscensionTitle: '☀️ 飞升北寒 · 参悟三大至尊法则',
      worldAscensionDesc: '仙窍已开，真仙降世！请择一仙界至尊法则统御仙界篇：',
      supremeLawChoices: SUPREME_LAW_LIST,
      pickedSupremeLaw: false,
    };
    nextRun.phase = 'breakthrough';
    saveActiveRun(nextRun);
    return nextRun;
  }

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
          ? 30
          : c.lineage === unlockedOff1 || c.lineage === unlockedOff2
            ? 24
            : 12;
      if (c.element !== 'none' && root.elements.includes(c.element)) w += 12;
      if (c.rarity === 'mythic') w *= run.act >= 7 ? 0.95 : run.act >= 4 ? 0.65 : run.act >= 2 ? 0.45 : 0.22;
      if (c.rarity === 'rare') w *= run.act >= 4 ? 1.0 : run.act >= 2 ? 0.85 : 0.55;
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
  // 优先掉落当前大界新解锁的高阶灵宝/仙宝！
  return rng.weightedPick(avail, (r) => ((r.minAct ?? 1) >= 7 ? 5 : (r.minAct ?? 1) >= 4 ? 3 : 1));
}

function rollSecondaryMethodChoices(run: RunState, rng: SeededRng): typeof SECONDARY_METHOD_LIST {
  const candidates = SECONDARY_METHOD_LIST.filter(
    (m) => m.unlockLineage !== run.lineage && m.id !== run.secondaryMethod && m.id !== run.secondSecondaryMethod,
  );
  return rng.shuffle(candidates).slice(0, 3);
}

function buildShopStock(run: RunState, rng: SeededRng, achievements: string[] = [], restockCount = 0): ShopStock {
  const discount = run.mutators?.includes('mut-alchemy-boom') ? 0.7 : 1;
  const worldTier = getWorldByAct(run.act) === 'immortal' ? 1.65 : getWorldByAct(run.act) === 'spirit' ? 1.32 : 1;
  const priceOf = (p: number) => Math.round(p * discount * worldTier);

  const cards = rollCardChoices(run, rng, 4, undefined, achievements).map((def) => ({
    def,
    price: priceOf(def.rarity === 'mythic' ? 125 : def.rarity === 'rare' ? 82 : 48),
    sold: false,
  }));
  const availRelics = getUnlockedRelicList(achievements, run.act).filter((r) => !run.relics.includes(r.id));
  const relics = rng.shuffle(availRelics).slice(0, 1).map((def) => ({
    def,
    price: priceOf(def.rarity === 'mythic' ? 185 : def.rarity === 'rare' ? 135 : 95),
    sold: false,
  }));
  const materials = rng.shuffle(ENCHANT_LIST).slice(0, 2).map((def) => ({
    def,
    price: priceOf(72),
    sold: false,
  }));
  const consumables = rng.shuffle(CONSUMABLE_LIST).slice(0, 2).map((def) => ({
    def,
    price: priceOf(def.price),
    sold: false,
  }));
  return {
    cards,
    relics,
    materials,
    consumables,
    purgePrice: priceOf(60),
    purgeCount: 0,
    purged: false,
    elixirPrice: priceOf(72),
    elixirBought: false,
    restockPrice: priceOf(58 + restockCount * 52),
    restockCount,
    treasureForgePrice: priceOf(195 + (run.treasureTier ?? 0) * 85),
    treasureForged: false,
    pouchExpandPrice: priceOf(240),
  };
}

function buildAuctionLots(run: RunState, rng: SeededRng, achievements: string[] = []): AuctionLot[] {
  const mythicCard = rollCardChoices(run, rng, 1, 'mythic', achievements)[0] ?? rollCardChoices(run, rng, 1)[0];
  const rareRelic = pickNewRelic(run, rng, achievements);
  const worldPriceMult = run.act >= 7 ? 2.1 : run.act >= 4 ? 1.5 : 1;
  const hpGain = run.act >= 7 ? 28 : run.act >= 4 ? 20 : 14;
  const lots: AuctionLot[] = [
    {
      id: 'lot-card',
      name: `孤本真传 · ${mythicCard.name}`,
      description: mythicCard.description,
      price: Math.round(92 * worldPriceMult),
      kind: 'card',
      refId: mythicCard.id,
      claimed: false,
    },
    {
      id: 'lot-maxhp',
      name: '压轴宝药 · 万载紫金龙血果',
      description: `永久提升 ${hpGain} 点最大气血上限，并恢复 50% 最大气血！`,
      price: Math.round(98 * worldPriceMult),
      kind: 'maxhp',
      refId: String(hpGain),
      claimed: false,
    },
  ];
  if (rareRelic) {
    lots.push({
      id: 'lot-relic',
      name: `古仙遗珍 · ${rareRelic.name}`,
      description: rareRelic.description,
      price: Math.round(108 * worldPriceMult),
      kind: 'relic',
      refId: rareRelic.id,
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

  if (node.type === 'battle' || node.type === 'elite' || node.type === 'fury-elite' || node.type === 'boss') {
    const tier = node.type === 'battle' ? 'normal' : node.type === 'fury-elite' ? 'elite' : node.type;
    const enemy = pickEnemyForNode(nextRun.act, tier, () => rng.next());
    nextRun.rngState = rng.state;
    const inCombat = initCombat(nextRun, enemy, node.type);
    saveActiveRun(inCombat);
    return inCombat;
  }

  if (node.type === 'event') {
    nextRun.activeEvent = pickEncounter(nextRun.act, () => rng.next());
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
  const rng = new SeededRng(nextRun.rngState);

  const isEliteLike = combat.nodeType === 'elite' || combat.nodeType === 'fury-elite';
  nextRun.stats.battlesWon += 1;
  if (isEliteLike) nextRun.stats.elitesWon += 1;
  if (combat.nodeType === 'boss') nextRun.stats.bossesWon += 1;

  const phoenixHeal = nextRun.trueSpirit === 'spirit-phoenix' ? 5 : 0;
  const postHeal = hasRelicHook(nextRun, 'heal-after-battle') + phoenixHeal;
  if (postHeal > 0) nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + postHeal);

  const goldMult = (1 + hasRelicHook(nextRun, 'gold-magnet') / 100) * (nextRun.act >= 7 ? 1.35 : nextRun.act >= 4 ? 1.18 : 1);
  const baseGold =
    combat.nodeType === 'boss' ? 78 : combat.nodeType === 'fury-elite' ? 64 : isEliteLike ? 44 : 24;
  const gold = Math.round((baseGold + rng.int(0, 10)) * goldMult);
  nextRun.gold += gold;

  // 仙界篇专属环境机制（第 7~9 卷）：斗法沾染天地煞气
  if (nextRun.act >= 7) {
    nextRun.shaCorruption = Math.min(100, (nextRun.shaCorruption ?? 0) + 20);
  }

  // 第九卷终极决战胜利：击败时间道祖【古或今】完成凡人三部曲大结局！（集齐 ≥5 枚道果达成完美真结局）
  if (combat.nodeType === 'boss' && nextRun.act === 9) {
    nextRun.combat = null;
    nextRun.realm = 'dao-ancestor';
    nextRun.phase = 'victory';
    nextRun.endingTitle =
      nextRun.daoTokens >= 5
        ? '凡人问鼎 · 掌天超脱混沌道祖（完美真结局）'
        : '斩破天庭 · 证道混元大罗道祖';
    saveActiveRun(nextRun);
    return nextRun;
  }

  const reward: RewardState = {
    gold,
    cardChoices: rollCardChoices(nextRun, rng, 3, undefined, achievements),
    pickedCard: false,
    pickedRelic: false,
    pickedTreasure: false,
    pickedMaterial: false,
    pickedConsumable: false,
  };

  if (isEliteLike ? rng.next() < 0.75 : rng.next() < 0.35) {
    reward.consumableReward = rng.pick(CONSUMABLE_LIST);
  }

  if (isEliteLike) {
    if (combat.nodeType === 'fury-elite' || rng.next() < 0.58) {
      reward.relicReward = pickNewRelic(nextRun, rng, achievements);
    }
    if (combat.nodeType === 'fury-elite' || rng.next() < 0.65) {
      reward.materialReward = rng.pick(ENCHANT_LIST);
    }
    if (combat.nodeType === 'fury-elite') {
      nextRun.daoTokens += 1;
      reward.daoTokenGained = true;
    }
    const unownedTreasures = Object.values(TREASURE_LIST).filter((t) => !nextRun.treasures.includes(t.id));
    if (nextRun.treasures.length < 2 && unownedTreasures.length > 0 && rng.next() < 0.48) {
      reward.treasureReward = rng.pick(unownedTreasures);
    }
  }

  if (combat.nodeType === 'boss') {
    reward.isBossReward = true;
    const isHeaven =
      nextRun.hp >= nextRun.maxHp * 0.5 ||
      (combat.enemy.tier === 'tribulation' && combat.outcome === 'victory');
    const grade: BreakthroughGrade = isHeaven ? 'heaven' : 'earth';
    reward.breakthroughGrade = grade;

    // 跨界飞升节点检测：第 3 卷破界飞升灵界，第 6 卷渡仙劫飞升北寒仙域！
    const ascendingToSpirit = nextRun.act === 3;
    const ascendingToImmortal = nextRun.act === 6;

    let maxHpGain = grade === 'heaven' ? 16 : 10;
    if (ascendingToSpirit) maxHpGain += 22;
    if (ascendingToImmortal) maxHpGain += 36;

    reward.maxHpGained = maxHpGain;
    nextRun.maxHp += maxHpGain;
    // 跨大界飞升重塑仙躯大回血 85% 缺失血量；普通破境按天道(58%)/地道(40%)恢复缺失气血，保留洞府续航抉择压力！
    const missingHp = Math.max(0, nextRun.maxHp - nextRun.hp);
    const baseRecPct = ascendingToSpirit || ascendingToImmortal ? 0.85 : grade === 'heaven' ? 0.58 : 0.4;
    const ascRecMult = nextRun.ascension >= 3 ? 0.82 : 1;
    const recovered = Math.max(maxHpGain, Math.round(missingHp * baseRecPct * ascRecMult));
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + recovered);

    // 三界严谨费用成长曲线：人界 3 费 ➔ 飞升灵界 4 费 ➔ 飞升仙界 5 费！
    if (ascendingToSpirit && nextRun.baseQi < 4) {
      nextRun.baseQi = 4;
    } else if (ascendingToImmortal && nextRun.baseQi < 5) {
      nextRun.baseQi = 5;
    }

    if (grade === 'heaven') {
      const availLaws = LAW_RELIC_LIST.filter((r) => !nextRun.relics.includes(r.id));
      if (availLaws.length > 0) {
        reward.lawChoices = rng.shuffle(availLaws).slice(0, 3);
        reward.pickedLaw = false;
      } else {
        reward.relicReward = pickNewRelic(nextRun, rng, achievements);
      }
    } else {
      reward.relicReward = pickNewRelic(nextRun, rng, achievements);
    }

    if (ascendingToSpirit) {
      // 飞升灵界洗礼：全套未升级初始基础牌自动褪凡化灵！并觉醒真灵血脉！
      for (const c of nextRun.deck) {
        if (CARDS[c.defId]?.rarity === 'starter') c.upgraded = true;
      }
      reward.worldAscensionTitle = '🌌 破开空间节点 · 飞升浩瀚【灵界】！';
      reward.worldAscensionDesc =
        '体内真元蜕变为【灵界天地元气】（全场攻防丹毒倍率升维至 1.32×，初始基础牌全部褪凡升级，每回合元气上限晋升为 4 点），且下世已永久解锁直接从【灵界篇】开局！请觉醒你的灵界真灵血脉：';
      if (!nextRun.trueSpirit) {
        reward.trueSpiritChoices = TRUE_SPIRIT_LIST;
        reward.pickedTrueSpirit = false;
      }
    }

    if (ascendingToImmortal) {
      reward.worldAscensionTitle = '☀️ 九九仙劫散尽 · 飞升北寒【真仙界】！';
      reward.worldAscensionDesc =
        '元气彻底蜕变为【大罗仙灵力】（全场攻防丹毒倍率升维至 1.68×，每回合仙灵力上限晋升为 5 点，仙躯重塑），且下世已永久解锁直接从【仙界篇】开局！请参悟统御仙界的三大至尊法则：';
      if (!nextRun.supremeLaw) {
        reward.supremeLawChoices = SUPREME_LAW_LIST;
        reward.pickedSupremeLaw = false;
      }
    }

    if (!nextRun.secondaryMethod) {
      reward.methodChoices = rollSecondaryMethodChoices(nextRun, rng);
      reward.pickedMethod = false;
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
  nextRun.rngState = rng.state;
  saveActiveRun(nextRun);
  return nextRun;
}

export function claimRewardCard(run: RunState, cardDefId: string): RunState {
  if (!run.reward || run.reward.pickedCard) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.uidCounter += 1;
  nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: cardDefId, upgraded: nextRun.act >= 7 });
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

  if (wasBoss && nextRun.act < 9) {
    const nextAct = (nextRun.act + 1) as ActNumber;
    nextRun.act = nextAct;
    nextRun.realm = ACT_REALM_MAP[nextAct];
    recordActMilestoneInMeta(meta, nextAct);
    const rng = new SeededRng(nextRun.rngState);
    nextRun.map = generateActMap(nextAct, rng, meta.pastLifeRemnant);
    nextRun.currentNodeId = null;
    nextRun.rngState = rng.state;
  }

  nextRun.phase = 'map';
  saveActiveRun(nextRun);
  return nextRun;
}

export function auctionBuyLot(run: RunState, lotId: string): RunState {
  if (run.phase !== 'auction' || !run.auction) return run;
  const lot = run.auction.lots.find((l) => l.id === lotId);
  if (!lot || lot.claimed || run.gold < lot.price) return run;

  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= lot.price;
  const target = nextRun.auction!.lots.find((l) => l.id === lotId)!;
  target.claimed = true;

  if (target.kind === 'card') {
    nextRun.uidCounter += 1;
    nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: target.refId, upgraded: true });
  } else if (target.kind === 'relic') {
    grantRelicWithPickupEffect(nextRun, target.refId);
  } else if (target.kind === 'maxhp') {
    const gain = Number(target.refId) || 16;
    nextRun.maxHp += gain;
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + Math.round(nextRun.maxHp * 0.5));
  }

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
    if (unclaimed.kind === 'card') {
      nextRun.uidCounter += 1;
      nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: unclaimed.refId, upgraded: true });
    } else if (unclaimed.kind === 'relic') {
      grantRelicWithPickupEffect(nextRun, unclaimed.refId);
    } else if (unclaimed.kind === 'maxhp') {
      const gain = Number(unclaimed.refId) || 16;
      nextRun.maxHp += gain;
      nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + Math.round(nextRun.maxHp * 0.5));
    }
  }
  nextRun.auction = null;
  const enemy = pickEnemyForNode(nextRun.act, 'elite', () => rng.next());
  nextRun.rngState = rng.state;
  const inCombat = initCombat(nextRun, enemy, 'fury-elite');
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
  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);
  let message = '';

  if (mode === 'steady') {
    const heal = Math.round(nextRun.maxHp * 0.35);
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
    const maxGain = nextRun.act >= 7 ? 20 : nextRun.act >= 4 ? 16 : 12;
    if (roll < 0.68) {
      nextRun.maxHp += maxGain;
      nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + maxGain * 2);
      message = `丹云蔽日，九转金丹成！最大气血永久 +${maxGain}，并恢复 ${maxGain * 2} 点气血！`;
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

export function abodePurgeCard(run: RunState, cardUid: string): RunState {
  if (run.phase !== 'abode' || run.abodeUsed || run.deck.length <= 5) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.deck = nextRun.deck.filter((c) => c.uid !== cardUid);
  nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + 8);
  nextRun.abodeUsed = true;
  saveActiveRun(nextRun);
  return nextRun;
}

/** 仙界洞府专属：洗煞池淬炼仙窍（清零煞气并转化为永久最大气血与仙材） */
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

/** 洞府额外天机（不占常规闭关次数）：消耗溢出掌天道果信物催熟神通或兼修第二辅修心法！ */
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
    const candidates = rng.shuffle(nextRun.deck.filter((c) => !c.upgraded && CARDS[c.defId]?.type !== 'curse')).slice(0, 3);
    for (const target of candidates) {
      const inDeck = nextRun.deck.find((d) => d.uid === target.uid);
      if (inDeck) inDeck.upgraded = true;
    }
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + Math.round(nextRun.maxHp * 0.5));
    message = `✦ 掌天绿液灌顶！瞬间催熟升级了 ${candidates.length} 张神通牌，并恢复大量气血！`;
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
      nextRun.maxHp += 22;
      nextRun.hp += 22;
      message = '✦ 掌天造化圆满！每回合行动上限永久 +1，最大气血永久 +25！';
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

export function chooseEncounterOption(run: RunState, choiceId: string, achievements: string[] = []): RunState {
  if (run.phase !== 'event' || !run.activeEvent) return run;
  const choice = run.activeEvent.choices.find((c) => c.id === choiceId);
  if (!choice) return run;
  if (choice.goldCost && run.gold < choice.goldCost) return run;

  const nextRun: RunState = structuredClone(run);
  const rng = new SeededRng(nextRun.rngState);

  if (choice.goldCost) nextRun.gold -= choice.goldCost;
  if (choice.hpCost) nextRun.hp = Math.max(1, nextRun.hp - choice.hpCost);
  if (choice.maxHpCost) {
    nextRun.maxHp = Math.max(20, nextRun.maxHp - choice.maxHpCost);
    nextRun.hp = Math.min(nextRun.hp, nextRun.maxHp);
  }

  const e = choice.effect;
  if (e.gold) nextRun.gold += e.gold;
  if (e.maxHp) {
    nextRun.maxHp += e.maxHp;
    nextRun.hp += e.maxHp;
  }
  if (e.hp) nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + e.hp);
  if (e.addRandomCard) {
    const picked = rollCardChoices(nextRun, rng, 1, e.addRandomCard, achievements)[0];
    if (picked) {
      nextRun.uidCounter += 1;
      nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: picked.id, upgraded: nextRun.act >= 7 });
    }
  }
  if (e.addSpecificCard && CARDS[e.addSpecificCard]) {
    nextRun.uidCounter += 1;
    nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: e.addSpecificCard, upgraded: nextRun.act >= 7 });
  }
  if (e.addCurse) {
    nextRun.uidCounter += 1;
    nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: e.addCurse, upgraded: false });
  }
  if (e.addRelic) {
    const rel = pickNewRelic(nextRun, rng, achievements);
    if (rel) grantRelicWithPickupEffect(nextRun, rel.id);
  }
  if (e.addMaterial) {
    nextRun.materials.push(e.addMaterial);
  }
  if (e.addConsumable) {
    const con = rng.pick(CONSUMABLE_LIST);
    if (nextRun.consumables.length < 3) nextRun.consumables.push(con.id);
    else nextRun.consumables[2] = con.id;
  }
  if (e.removeRandomCard && nextRun.deck.length > 5) {
    const starterIdx = nextRun.deck.findIndex((c) => CARDS[c.defId]?.rarity === 'starter');
    nextRun.deck.splice(starterIdx >= 0 ? starterIdx : 0, 1);
  }
  if (e.gainDaoToken) {
    nextRun.daoTokens += 1;
  }

  if (e.offerSecondaryMethod && !nextRun.secondaryMethod) {
    nextRun.activeEvent = null;
    nextRun.reward = {
      gold: 0,
      cardChoices: rollCardChoices(nextRun, rng, 3, undefined, achievements),
      methodChoices: rollSecondaryMethodChoices(nextRun, rng),
      pickedMethod: false,
      pickedCard: false,
      pickedRelic: false,
      pickedTreasure: false,
      pickedMaterial: false,
    };
    nextRun.phase = 'reward';
    nextRun.rngState = rng.state;
    saveActiveRun(nextRun);
    return nextRun;
  }

  nextRun.eventResultText = `已择「${choice.label}」：${choice.rewardText}`;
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
  nextRun.deck.push({ uid: `c-${nextRun.uidCounter}`, defId: item.def.id, upgraded: nextRun.act >= 7 });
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

export function shopBuyElixir(run: RunState): RunState {
  if (!run.shop || run.shop.elixirBought || run.gold < run.shop.elixirPrice) return run;
  const nextRun: RunState = structuredClone(run);
  nextRun.gold -= nextRun.shop!.elixirPrice;
  nextRun.shop!.elixirBought = true;
  const gain = nextRun.act >= 7 ? 18 : nextRun.act >= 4 ? 14 : 10;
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

  nextRun.shop = buildShopStock(nextRun, rng, achievements, nextCount);
  nextRun.shop.purgePrice = prevPurgePrice;
  nextRun.shop.purgeCount = prevPurgeCount;
  nextRun.shop.purged = prevPurged;
  nextRun.shop.treasureForged = prevForged;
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
    nextRun.deck.push({ ...rem.leftCard, uid: `rem-${nextRun.uidCounter}` });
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
