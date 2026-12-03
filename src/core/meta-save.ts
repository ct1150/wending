import { buildDaoChronicle } from '../content/story';
import type { ActNumber, ChallengeTarget, LineageId, MetaSave, MetaTalentId, PastLifeRemnant, RunHistoryEntry, RunMode, RunState, StageNumber, WorldId } from './types';

export interface MetaTalentDef {
  id: MetaTalentId;
  name: string;
  icon: string;
  maxLevel: number;
  costs: [number, number, number];
  levelDescs: [string, string, string];
}

export const META_TALENTS: MetaTalentDef[] = [
  {
    id: 'gold',
    name: '灵石底蕴',
    icon: '💎',
    maxLevel: 3,
    costs: [45, 85, 140],
    levelDescs: ['开局灵石 +15', '开局灵石 +30', '开局灵石 +45'],
  },
  {
    id: 'hp',
    name: '先天道躯',
    icon: '❤',
    maxLevel: 3,
    costs: [45, 85, 140],
    levelDescs: ['初始气血上限 +4', '初始气血上限 +8', '初始气血上限 +12'],
  },
  {
    id: 'abode',
    name: '洞府灵脉',
    icon: '🔥',
    maxLevel: 3,
    costs: [50, 95, 150],
    levelDescs: ['洞府文火炼丹回血 +5%', '洞府文火炼丹回血 +10%', '洞府文火炼丹回血 +15%'],
  },
  {
    id: 'shop',
    name: '百造商缘',
    icon: '🏮',
    maxLevel: 3,
    costs: [50, 95, 150],
    levelDescs: ['坊市首次刷新费用 -35%', '坊市首次刷新费用 -70%', '每座坊市首次刷新免费'],
  },
  {
    id: 'pouch',
    name: '乾坤备丹',
    icon: '🧪',
    maxLevel: 3,
    costs: [55, 105, 165],
    levelDescs: ['开局自带 1 枚随机丹符', '开局自带 1 枚高阶奇丹', '开局自带 2 枚战中丹符'],
  },
  {
    id: 'luck',
    name: '气运玄天',
    icon: '❖',
    maxLevel: 3,
    costs: [60, 115, 180],
    levelDescs: ['宝品/仙品/玄天卡爆率 +8%', '宝品/仙品/玄天卡爆率 +16%', '宝品/仙品/玄天卡爆率 +25%'],
  },
];

export function getMetaTalentLevel(meta: MetaSave | null | undefined, id: MetaTalentId): number {
  return Math.max(0, Math.min(3, meta?.talents?.[id] ?? 0));
}

export const META_KEY = 'baishi-wending-roguelike-meta-v1';
export const META_BAK_KEY = 'baishi-wending-roguelike-meta-v1.bak';
export const RUN_KEY = 'baishi-wending-roguelike-run-v4';
export const RUN_BAK_KEY = 'baishi-wending-roguelike-run-v4.bak';

export function defaultMetaSave(): MetaSave {
  return {
    version: 3,
    totalLives: 0,
    karmaPoints: 0,
    unlockedLineages: ['sword', 'demon'],
    unlockedStartWorlds: ['mortal'],
    unlockedRelics: [],
    achievements: [],
    discoveredCards: [],
    discoveredRelics: [],
    discoveredEnemies: [],
    dailyBestScores: {},
    maxAscensionUnlocked: 0,
    bestActReached: 1,
    bestStageReached: 1,
    victories: 0,
    trueVictories: 0,
    rerollCharges: 2,
    talents: {},
    pastLifeRemnant: null,
    runHistory: [],
    hallOfFame: [],
  };
}

export function getUnlockedStartWorlds(meta: MetaSave): WorldId[] {
  const set = new Set<WorldId>(['mortal', ...(meta.unlockedStartWorlds ?? [])]);
  if ((meta.bestStageReached ?? 1) >= 2 || meta.bestActReached >= 4) set.add('spirit');
  if ((meta.bestStageReached ?? 1) >= 3 || meta.bestActReached >= 7) set.add('immortal');
  return Array.from(set);
}

export function recordActMilestoneInMeta(meta: MetaSave, act: ActNumber, stage = 1): MetaSave {
  const nextBest = Math.max(meta.bestActReached, act);
  const nextStage = Math.max(meta.bestStageReached ?? 1, stage);
  const worlds = new Set<WorldId>(getUnlockedStartWorlds({ ...meta, bestActReached: nextBest, bestStageReached: nextStage }));
  const next: MetaSave = {
    ...meta,
    bestActReached: nextBest,
    bestStageReached: nextStage,
    unlockedStartWorlds: Array.from(worlds),
  };
  saveMetaSave(next);
  return next;
}

function parseMetaJson(raw: string | null | undefined): MetaSave | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<MetaSave>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.karmaPoints !== 'number') return null;
    const merged: MetaSave = {
      ...defaultMetaSave(),
      ...parsed,
      runHistory: Array.isArray(parsed.runHistory) ? parsed.runHistory.slice(0, 20) : [],
      hallOfFame: Array.isArray(parsed.hallOfFame) ? parsed.hallOfFame.slice(0, 25) : [],
    };
    merged.unlockedStartWorlds = getUnlockedStartWorlds(merged);
    return merged;
  } catch {
    return null;
  }
}

export function loadMetaSave(): MetaSave {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return defaultMetaSave();
    const primary = parseMetaJson(storage.getItem(META_KEY));
    if (primary) return primary;
    const backup = parseMetaJson(storage.getItem(META_BAK_KEY));
    if (backup) {
      // 主存档损坏时自动从 .bak 热恢复并自愈主存档
      try {
        storage.setItem(META_KEY, JSON.stringify(backup));
      } catch {}
      return backup;
    }
    return defaultMetaSave();
  } catch {
    return defaultMetaSave();
  }
}

export function saveMetaSave(meta: MetaSave): void {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return;
    const prev = storage.getItem(META_KEY);
    if (prev && parseMetaJson(prev)) {
      storage.setItem(META_BAK_KEY, prev);
    }
    storage.setItem(META_KEY, JSON.stringify(meta));
  } catch {}
}

function parseRunJson(raw: string | null | undefined): RunState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as RunState;
    if (!parsed || parsed.version !== 4 || !Array.isArray(parsed.deck)) return null;
    parsed.consumables = parsed.consumables ?? [];
    parsed.heavenKeys = parsed.heavenKeys ?? [];
    parsed.karmaSeeds = parsed.karmaSeeds ?? [];
    parsed.routeActs = parsed.routeActs ?? [parsed.act];
    parsed.stage = parsed.stage ?? 1;
    parsed.secondaryMethod = parsed.secondaryMethod ?? null;
    parsed.secondSecondaryMethod = parsed.secondSecondaryMethod ?? null;
    parsed.trueSpirit = parsed.trueSpirit ?? null;
    parsed.supremeLaw = parsed.supremeLaw ?? null;
    parsed.treasureTier = parsed.treasureTier ?? 0;
    parsed.maxConsumables = parsed.maxConsumables ?? 3;
    parsed.shaCorruption = parsed.shaCorruption ?? 0;
    return parsed;
  } catch {
    return null;
  }
}

export function loadActiveRun(): RunState | null {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return null;
    const primary = parseRunJson(storage.getItem(RUN_KEY));
    if (primary) return primary;
    const backup = parseRunJson(storage.getItem(RUN_BAK_KEY));
    if (backup) {
      try {
        storage.setItem(RUN_KEY, JSON.stringify(backup));
      } catch {}
      return backup;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveActiveRun(run: RunState | null): void {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return;
    if (!run) {
      storage.removeItem(RUN_KEY);
      storage.removeItem(RUN_BAK_KEY);
    } else {
      const prev = storage.getItem(RUN_KEY);
      if (prev && parseRunJson(prev)) {
        storage.setItem(RUN_BAK_KEY, prev);
      }
      storage.setItem(RUN_KEY, JSON.stringify(run));
    }
  } catch {}
}

export function syncDiscoveriesToMeta(meta: MetaSave, run: RunState): MetaSave {
  const cardSet = new Set(meta.discoveredCards);
  for (const c of run.deck) cardSet.add(c.defId);
  const relicSet = new Set(meta.discoveredRelics);
  for (const r of run.relics) relicSet.add(r);
  const enemySet = new Set(meta.discoveredEnemies);
  if (run.combat) enemySet.add(run.combat.enemy.defId);

  const nextBest = Math.max(meta.bestActReached, run.act);
  const nextStage = Math.max(meta.bestStageReached ?? 1, run.stage ?? 1);
  const worlds = new Set<WorldId>(getUnlockedStartWorlds({ ...meta, bestActReached: nextBest, bestStageReached: nextStage }));

  const next: MetaSave = {
    ...meta,
    bestActReached: nextBest,
    bestStageReached: nextStage,
    unlockedStartWorlds: Array.from(worlds),
    discoveredCards: [...cardSet],
    discoveredRelics: [...relicSet],
    discoveredEnemies: [...enemySet],
  };
  saveMetaSave(next);
  return next;
}

export function checkNewAchievements(
  meta: MetaSave,
  run: RunState,
  outcome?: 'victory' | 'true-victory' | 'death',
): string[] {
  const owned = new Set(meta.achievements);
  const unlocked: string[] = [];
  const grant = (id: string) => {
    if (!owned.has(id)) {
      owned.add(id);
      unlocked.push(id);
    }
  };

  if ((run.stats.maxSingleHit ?? 0) >= 75) grant('ach-one-strike-80');
  if ((run.stats.maxPoisonApplied ?? 0) >= 40) grant('ach-poison-50');
  if ((run.stats.maxCardsInSingleTurn ?? 0) >= 7) grant('ach-eight-cards');
  if ((run.stats.tribulationsSlain ?? 0) >= 1) grant('ach-tribulation-slayer');
  if (outcome === 'true-victory') grant('ach-true-ending');
  if ((run.stats.bossesWon ?? 0) >= 1 && run.hp > 0 && run.hp <= 18) {
    grant('ach-dying-boss');
  }
  if ((run.stats.maxBlockReached ?? 0) >= 80) {
    grant('ach-iron-wall');
  }
  return unlocked;
}

export function calculateKarmaEarned(run: RunState, outcome: 'victory' | 'true-victory' | 'death'): number {
  const stagePts = (run.stage ?? 1) * 28;
  const base = stagePts + run.stats.battlesWon * 4 + run.stats.elitesWon * 12 + run.stats.bossesWon * 24;
  const bonus = outcome === 'true-victory' ? 160 : outcome === 'victory' ? 95 : 0;
  const ascBonus = Math.round((base + bonus) * (run.ascension * 0.12));
  return base + bonus + ascBonus;
}

export function settleRunIntoMeta(
  meta: MetaSave,
  run: RunState,
  outcome: 'victory' | 'true-victory' | 'death',
): { nextMeta: MetaSave; karmaEarned: number; remnant: PastLifeRemnant; newAchievements: string[] } {
  const synced = syncDiscoveriesToMeta(meta, run);
  const newAchievements = checkNewAchievements(synced, run, outcome);
  const achBonus = newAchievements.includes('ach-true-ending') ? 150 : newAchievements.length * 15;
  const karmaEarned = calculateKarmaEarned(run, outcome) + achBonus;

  const enchantedOrUpgraded =
    run.deck.find((c) => c.enchant) ??
    run.deck.find((c) => c.upgraded && !c.defId.includes('basic')) ??
    run.deck[0];

  const remnant: PastLifeRemnant = {
    generation: run.generation,
    name: run.name,
    lineage: run.lineage,
    stage: Math.min(3, run.stage ?? 1) as 1 | 2 | 3,
    act: run.act,
    deathCause: run.deathCause ?? (outcome === 'death' ? '力战道消' : '飞升留蜕'),
    leftCard: enchantedOrUpgraded ? { ...enchantedOrUpgraded, chaosCost: undefined } : undefined,
    leftTreasureId: run.treasures[0],
  };

  const dailyBestScores = { ...synced.dailyBestScores };
  if (run.isDailyChallenge && run.dailyDate) {
    const score = karmaEarned * 10 + run.gold + run.maxHp * 3;
    dailyBestScores[run.dailyDate] = Math.max(dailyBestScores[run.dailyDate] ?? 0, score);
  }

  const nextBestAct = Math.max(synced.bestActReached, run.act);
  const nextBestStage = Math.max(synced.bestStageReached ?? 1, run.stage ?? 1);
  const worlds = getUnlockedStartWorlds({ ...synced, bestActReached: nextBestAct, bestStageReached: nextBestStage });

  const historyEntry: RunHistoryEntry = {
    id: `run-${Date.now()}-${run.generation}-${run.seed}`,
    timestamp: Date.now(),
    generation: run.generation,
    name: run.name,
    lineage: run.lineage,
    realm: run.realm,
    runMode: run.runMode ?? 'standard',
    ascension: run.ascension,
    outcome,
    stage: run.stage ?? 1,
    act: run.act,
    cause: run.deathCause ?? run.endingTitle ?? (outcome === 'death' ? '力战道消' : '问道飞升'),
    seed: run.seed,
    maxSingleHit: run.stats.maxSingleHit ?? 0,
    battlesWon: run.stats.battlesWon ?? 0,
    elitesWon: run.stats.elitesWon ?? 0,
    bossesWon: run.stats.bossesWon ?? 0,
    cardsPlayed: run.stats.cardsPlayed ?? 0,
    relics: [...run.relics],
    deckDefIds: run.deck.map((c) => (c.upgraded ? `${c.defId}+` : c.defId)),
  };

  const nextMeta: MetaSave = {
    ...synced,
    totalLives: synced.totalLives + 1,
    karmaPoints: synced.karmaPoints + karmaEarned,
    achievements: [...new Set([...synced.achievements, ...newAchievements])],
    dailyBestScores,
    bestActReached: nextBestAct,
    bestStageReached: nextBestStage,
    unlockedStartWorlds: worlds,
    victories: synced.victories + (outcome === 'victory' || outcome === 'true-victory' ? 1 : 0),
    trueVictories: synced.trueVictories + (outcome === 'true-victory' ? 1 : 0),
    maxAscensionUnlocked:
      outcome === 'victory' || outcome === 'true-victory'
        ? Math.min(10, Math.max(synced.maxAscensionUnlocked, run.ascension + 1))
        : synced.maxAscensionUnlocked,
    pastLifeRemnant: remnant,
    runHistory: [historyEntry, ...(synced.runHistory ?? [])].slice(0, 20),
    hallOfFame: [
      {
        generation: run.generation,
        name: run.name,
        lineage: run.lineage,
        realm: run.realm,
        maxHp: run.maxHp,
        outcome,
        cause: run.deathCause ?? run.endingTitle ?? '问道飞升',
        karmaEarned,
        chronicle: buildDaoChronicle(run),
        routeActs: run.routeActs ?? [run.act],
        maxSingleHit: run.stats.maxSingleHit ?? 0,
        ascension: run.ascension,
      },
      ...synced.hallOfFame,
    ].slice(0, 25),
  };

  saveMetaSave(nextMeta);
  saveActiveRun(null);
  return { nextMeta, karmaEarned, remnant, newAchievements };
}

export function unlockLineageInMeta(meta: MetaSave, lineage: LineageId, cost: number): MetaSave | null {
  if (meta.unlockedLineages.includes(lineage) || meta.karmaPoints < cost) return null;
  const next: MetaSave = {
    ...meta,
    karmaPoints: meta.karmaPoints - cost,
    unlockedLineages: [...meta.unlockedLineages, lineage],
  };
  saveMetaSave(next);
  return next;
}

export function buyRerollUpgradeInMeta(meta: MetaSave): MetaSave | null {
  const cost = 35 + meta.rerollCharges * 20;
  if (meta.karmaPoints < cost || meta.rerollCharges >= 6) return null;
  const next: MetaSave = {
    ...meta,
    karmaPoints: meta.karmaPoints - cost,
    rerollCharges: meta.rerollCharges + 1,
  };
  saveMetaSave(next);
  return next;
}

export function buyMetaTalent(meta: MetaSave, talentId: MetaTalentId): MetaSave | null {
  const def = META_TALENTS.find((t) => t.id === talentId);
  if (!def) return null;
  const cur = getMetaTalentLevel(meta, talentId);
  if (cur >= def.maxLevel) return null;
  const cost = def.costs[cur];
  if (meta.karmaPoints < cost) return null;
  const next: MetaSave = {
    ...meta,
    karmaPoints: meta.karmaPoints - cost,
    talents: {
      ...(meta.talents ?? {}),
      [talentId]: cur + 1,
    },
  };
  saveMetaSave(next);
  return next;
}

const SAVE_CODE_PREFIX = 'BW12:';

export function exportMetaSaveCode(meta: MetaSave): string {
  const json = JSON.stringify(meta);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return SAVE_CODE_PREFIX + btoa(bin);
}

export function importMetaSaveCode(rawCode: string): { ok: true; meta: MetaSave } | { ok: false; error: string } {
  try {
    const trimmed = rawCode.trim();
    if (!trimmed.startsWith(SAVE_CODE_PREFIX)) {
      return { ok: false, error: '存档码格式无效（需以 BW12: 开头）' };
    }
    const bin = atob(trimmed.slice(SAVE_CODE_PREFIX.length));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<MetaSave>;
    if (!parsed || typeof parsed.karmaPoints !== 'number' || !Array.isArray(parsed.unlockedLineages)) {
      return { ok: false, error: '存档内容校验失败，请确认复制完整' };
    }
    const merged: MetaSave = {
      ...defaultMetaSave(),
      ...parsed,
      talents: parsed.talents ?? {},
      runHistory: Array.isArray(parsed.runHistory) ? parsed.runHistory.slice(0, 20) : [],
      hallOfFame: Array.isArray(parsed.hallOfFame) ? parsed.hallOfFame.slice(0, 25) : [],
    };
    merged.unlockedStartWorlds = getUnlockedStartWorlds(merged);
    saveMetaSave(merged);
    return { ok: true, meta: merged };
  } catch {
    return { ok: false, error: '存档码解析失败，请检查是否缺少字符' };
  }
}

const CHALLENGE_PREFIX = 'BWCH:';

export function exportChallengeCode(run: RunState): string {
  const payload: ChallengeTarget = {
    challengerName: run.name.slice(0, 12),
    seed: run.seed,
    lineage: run.lineage,
    runMode: run.runMode ?? 'standard',
    ascension: run.ascension,
    targetWins: run.stats.battlesWon,
    targetMaxHit: run.stats.maxSingleHit ?? 0,
    targetStage: (run.stage ?? 1) as StageNumber,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return CHALLENGE_PREFIX + btoa(bin);
}

export function parseChallengeCode(raw: string): ChallengeTarget | null {
  try {
    const trimmed = raw.trim();
    if (!trimmed.startsWith(CHALLENGE_PREFIX)) return null;
    const bin = atob(trimmed.slice(CHALLENGE_PREFIX.length));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const p = JSON.parse(new TextDecoder().decode(bytes)) as Partial<ChallengeTarget>;
    if (!p || typeof p.seed !== 'number' || !p.challengerName || !p.lineage) return null;
    return {
      challengerName: String(p.challengerName).slice(0, 12),
      seed: p.seed & 0xfffffff,
      lineage: p.lineage,
      runMode: (p.runMode ?? 'standard') as RunMode,
      ascension: Math.max(0, Math.min(10, Number(p.ascension ?? 0))),
      targetWins: Math.max(0, Number(p.targetWins ?? 0)),
      targetMaxHit: Math.max(0, Number(p.targetMaxHit ?? 0)),
      targetStage: (Math.max(1, Math.min(4, Number(p.targetStage ?? 1))) as StageNumber),
    };
  } catch {
    return null;
  }
}
