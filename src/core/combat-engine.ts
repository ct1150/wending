import { CARDS, getUnlockedRewardCardPool } from '../content/cards';
import { CONSUMABLES } from '../content/consumables';
import { ENEMIES } from '../content/enemies';
import { getRootById, getStageByAct, getWorldPowerMultiplier } from '../content/lineages';
import { RELICS, TREASURES } from '../content/treasures';
import { SeededRng } from './rng';
import type {
  ActNumber,
  CardDef,
  CardEffect,
  CardInstance,
  CombatState,
  CombatTargetId,
  ElementTag,
  EnemyDef,
  EnemyIntent,
  MapNodeType,
  MinionState,
  NodeAnomalyId,
  RunState,
  SealType,
  SecondaryMethodId,
  TreasureDef,
} from './types';

export const HAND_LIMIT = 10;

export const SEAL_LABELS: Record<SealType, string> = {
  metal: '金',
  wood: '木',
  water: '水',
  fire: '火',
  earth: '土',
  thunder: '雷',
  sha: '煞',
};

const PARALLEL_SCROLL_NORMALIZER: Record<ActNumber, { hpMult: number; intentMult: number }> = {
  1: { hpMult: 1.0, intentMult: 1.0 },
  2: { hpMult: 0.44, intentMult: 0.56 },
  3: { hpMult: 0.27, intentMult: 0.41 },
  4: { hpMult: 0.46, intentMult: 0.58 },
  5: { hpMult: 0.26, intentMult: 0.39 },
  6: { hpMult: 0.17, intentMult: 0.28 },
  7: { hpMult: 0.42, intentMult: 0.55 },
  8: { hpMult: 0.32, intentMult: 0.46 },
  9: { hpMult: 0.39, intentMult: 0.5 },
  10: { hpMult: 0.62, intentMult: 0.68 },
};

// v12 三幕制难度曲线：每大幕敌方气血 / 意图强度二次校准（经 200 局无头仿真调校）
const STAGE_TUNING: Record<1 | 2 | 3 | 4, { hp: number; intent: number }> = {
  1: { hp: 1.04, intent: 1.0 },
  2: { hp: 1.75, intent: 1.35 },
  3: { hp: 1.72, intent: 1.35 },
  4: { hp: 1.62, intent: 1.38 },
};

export function getParallelScrollFactors(act: ActNumber, row = 4): { hpFactor: number; intentFactor: number } {
  const base = PARALLEL_SCROLL_NORMALIZER[act] ?? { hpMult: 1, intentMult: 1 };
  const tune = STAGE_TUNING[act === 10 ? 4 : getStageByAct(act)];
  const norm = { hpMult: base.hpMult * tune.hp, intentMult: base.intentMult * tune.intent };
  if (act === 10) {
    return { hpFactor: norm.hpMult, intentFactor: norm.intentMult };
  }
  const stage = getStageByAct(act);
  const perRow = stage === 1 ? 0.075 : stage === 2 ? 0.07 : 0.065;
  const clampedRow = Math.max(0, Math.min(8, row));
  const rowHpScale = 1 + clampedRow * perRow;
  const rowIntentScale = 1 + clampedRow * (perRow * 0.48);
  return {
    hpFactor: norm.hpMult * rowHpScale,
    intentFactor: norm.intentMult * rowIntentScale,
  };
}

export function hasSecondaryMethod(run: RunState, methodId: SecondaryMethodId): boolean {
  return run.secondaryMethod === methodId || run.secondSecondaryMethod === methodId;
}

export function getTreasureEffectiveMaxCharge(run: RunState, tDef: TreasureDef): number {
  const tierRed = (run.treasureTier ?? 0) >= 2 ? 1 : 0;
  const act9Red = run.act === 9 ? 1 : 0;
  return Math.max(3, tDef.maxCharge - tierRed - act9Red);
}

export function getCardDef(defId: string): CardDef {
  return CARDS[defId] ?? CARDS['sw-slash'];
}

function hasRelicHook(run: RunState, hook: string): number {
  let total = 0;
  for (const id of run.relics) {
    const def = RELICS[id];
    if (def && def.hook === hook) total += def.value;
  }
  return total;
}

export function getCardCost(inst: CardInstance, run?: RunState | null): number {
  const def = getCardDef(inst.defId);
  if (inst.freeThisTurn) return 0;
  if (def.effect.xCost) return 0;
  if (run && def.type === 'skill' && hasRelicHook(run, 'corrupt-skills') > 0) {
    return 0;
  }
  if (inst.chaosCost !== undefined) {
    return inst.enchant === 'swift' ? Math.max(0, inst.chaosCost - 1) : inst.chaosCost;
  }
  let cost = inst.upgraded && def.upgradeCost !== undefined ? def.upgradeCost : def.cost;
  if (inst.enchant === 'swift') cost = Math.max(0, cost - 1);
  return cost;
}

export function getCardEffect(inst: CardInstance): CardEffect {
  const def = getCardDef(inst.defId);
  return inst.upgraded && def.upgradeEffect
    ? { ...def.effect, ...def.upgradeEffect }
    : { ...def.effect };
}

export function getCardDisplayName(inst: CardInstance): string {
  const def = getCardDef(inst.defId);
  return inst.upgraded && def.upgradeName ? def.upgradeName : def.name;
}

export function getCardDescription(inst: CardInstance): string {
  const def = getCardDef(inst.defId);
  return inst.upgraded && def.upgradeDescription ? def.upgradeDescription : def.description;
}

function getLoneSwordAndWealthBonusPct(run: RunState): { atkPct: number; blkPct: number } {
  let atkPct = 0;
  let blkPct = 0;
  const lone = hasRelicHook(run, 'lone-sword-13');
  if (lone > 0 && run.deck.length <= 14) {
    atkPct += lone;
    blkPct += lone;
  }
  const wealth = hasRelicHook(run, 'blood-wealth');
  if (wealth > 0) {
    atkPct += Math.min(60, Math.floor(run.gold / 60) * wealth);
  }
  if (run.act === 5) {
    atkPct += 18;
  }
  return { atkPct, blkPct };
}

export function getDynamicCardDescription(
  inst?: CardInstance,
  rawDef?: CardDef,
  run?: RunState | null,
): { text: string; boosted: boolean } {
  const def = rawDef ?? getCardDef(inst!.defId);
  const baseText = inst ? getCardDescription(inst) : def.description;
  if (!run || !run.combat) return { text: baseText, boosted: false };

  const combat = run.combat;
  const effect = inst ? getCardEffect(inst) : def.effect;
  const worldMult = getWorldPowerMultiplier(run.act);
  const { atkPct, blkPct } = getLoneSwordAndWealthBonusPct(run);
  let text = baseText;
  let boosted = false;

  let estBlock = 0;
  if (effect.block) {
    const arrayBonus = run.lineage === 'array' ? combat.arrays.length : 0;
    const swordBlockBonus = hasSecondaryMethod(run, 'method-array-sword') ? combat.swordIntent : 0;
    let rawBlk = Math.round(effect.block * worldMult) + arrayBonus + swordBlockBonus;
    if (blkPct > 0) rawBlk = Math.round(rawBlk * (1 + blkPct / 100));
    estBlock =
      combat.enemy.trait?.id === 'styx-rot' && combat.enemy.hp > 0
        ? Math.max(1, Math.round(rawBlk * 0.8))
        : rawBlk;
    if (estBlock !== effect.block) {
      const next = text.replace(new RegExp(`(获得\\s*|获\\s*)${effect.block}(\\s*点)`), `$1${estBlock}$2`);
      if (next !== text) {
        text = next;
        if (estBlock > effect.block) boosted = true;
      }
    }
  }

  if (effect.damage || effect.damagePerBlock) {
    const extraPerPlayed = effect.damagePerCardPlayed
      ? combat.cardsPlayedThisTurn * effect.damagePerCardPlayed
      : 0;
    const extraSwordKeep =
      !effect.consumeSwordIntent && effect.damagePerSwordIntent
        ? combat.swordIntent * effect.damagePerSwordIntent
        : 0;
    let dmg = Math.round(((effect.damage ?? 0) + extraPerPlayed + extraSwordKeep) * worldMult);
    if (effect.damagePerBlock) {
      dmg += Math.floor((combat.block + estBlock) * effect.damagePerBlock);
    }
    const intentScale = run.supremeLaw === 'supreme-sword' ? 2 : 1;
    if (dmg > 0 && (def.element === 'metal' || def.element === 'thunder') && !effect.consumeSwordIntent && !effect.damagePerSwordIntent) {
      dmg += Math.round(combat.swordIntent * intentScale * worldMult);
    }
    if (effect.lowHpBonusMult && run.hp <= run.maxHp * 0.5) {
      dmg = Math.round(dmg * effect.lowHpBonusMult);
    }
    if (run.trueSpirit === 'spirit-roc') dmg = Math.round(dmg * 1.2);
    if (run.stage >= 3 && (run.shaCorruption ?? 0) < 50) dmg = Math.round(dmg * 1.1);
    const dyingFury = hasRelicHook(run, 'dying-fury');
    if (dyingFury > 0 && run.hp <= run.maxHp * 0.45) dmg = Math.round(dmg * (1 + dyingFury / 100));
    const totalBoost = combat.damageBoostPct + atkPct;
    if (totalBoost > 0) dmg = Math.round(dmg * (1 + totalBoost / 100));
    if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (combat.enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
    if (run.supremeLaw === 'supreme-space') dmg += Math.max(2, Math.round(dmg * 0.28));
    if (combat.enemy.phase2WardThisTurn) dmg = Math.max(1, Math.floor(dmg * 0.4));

    if (effect.damage && dmg !== effect.damage) {
      const next = text.replace(
        new RegExp(`(造成\\s*|各\\s*|轰出\\s*|连斩[^\\d]*?)${effect.damage}(\\s*点)`),
        `$1${dmg}$2`,
      );
      if (next !== text) {
        text = next;
        if (dmg > effect.damage) boosted = true;
      }
    } else if (effect.damagePerBlock && dmg > 0) {
      text = `${text}（当前预计 ${dmg} 点！）`;
      boosted = true;
    }
  }

  if (effect.poison) {
    const boost = hasRelicHook(run, 'poison-boost') + (run.relics.includes('rel-shennong-whip') ? 2 : 0);
    const creationMult = run.supremeLaw === 'supreme-creation' ? 1.45 : 1;
    const estPoison = Math.round((effect.poison + boost) * worldMult * creationMult);
    if (estPoison !== effect.poison) {
      const next = text.replace(new RegExp(`(施加\\s*|先施\\s*|先施加\\s*)${effect.poison}(\\s*层)`), `$1${estPoison}$2`);
      if (next !== text) {
        text = next;
        if (estPoison > effect.poison) boosted = true;
      }
    }
  }

  return { text, boosted };
}

const FIVE_ELEMENTS: SealType[] = ['metal', 'wood', 'water', 'fire', 'earth'];

export function previewResonance(
  currentSeals: SealType[],
  incoming: ElementTag,
  mixedFiveBonus: boolean,
): { name: string; detail: string; consumes: SealType[] } | null {
  if (incoming === 'none') return null;
  const has = (s: SealType) => currentSeals.includes(s);

  const nextFive = new Set([...currentSeals, incoming].filter((s): s is SealType => FIVE_ELEMENTS.includes(s)));
  if (mixedFiveBonus && nextFive.size >= 3) {
    return {
      name: '五行混元 · 逆乱阴阳',
      detail: '清空灵印，回 2 真元、抽 2 牌并造成混元真伤',
      consumes: [...currentSeals],
    };
  }
  if (incoming === 'fire' && has('wood')) {
    return { name: '木火相生 · 焚心', detail: '火伤 +50%，并引爆 1 次丹毒', consumes: ['wood'] };
  }
  if (incoming === 'thunder' && has('metal')) {
    return { name: '金雷引煞 · 惊蛰', detail: '降下穿甲落雷，获 1 层剑意', consumes: ['metal'] };
  }
  if (incoming === 'metal' && has('earth')) {
    return { name: '厚土孕剑 · 锋鸣', detail: '获护体罡气并抽 1 张牌', consumes: ['earth'] };
  }
  if (incoming === 'wood' && has('water')) {
    return { name: '寒泉滋荣 · 生息', detail: '恢复气血并获 1 点真元', consumes: ['water'] };
  }
  if (incoming === 'water' && has('earth')) {
    return { name: '山泽通气 · 固本', detail: '获护体罡气，本回合护盾不清空', consumes: ['earth'] };
  }
  if (incoming === 'sha' && has('sha')) {
    return { name: '魔威滔天 · 噬魂', detail: '返还 1 点真元并轰出穿甲煞伤', consumes: ['sha'] };
  }
  return null;
}

function tryIncinerateCurse(run: RunState, combat: CombatState, card: CardInstance, rng: SeededRng): boolean {
  const def = getCardDef(card.defId);
  if (def.type !== 'curse') return false;
  const incDmg = hasRelicHook(run, 'curse-incinerator');
  if (incDmg <= 0) return false;
  combat.exhaustPile.push(card);
  onCardsExhausted(run, combat, 1, rng);
  if (combat.enemy.hp > 0) {
    const worldMult = getWorldPowerMultiplier(run.act);
    const dealt = dealDamageToEnemy(run, combat, Math.round(incDmg * worldMult), true);
    combat.combatLog.unshift(`🔥【玄阴尸火舍利】自动焚毁「${def.name}」，轰出 ${dealt} 点穿甲尸火伤！`);
  }
  return true;
}

function drawCards(run: RunState, combat: CombatState, count: number, rng: SeededRng, fromCard = false): void {
  if (combat.drawLockedThisTurn) return;
  if (fromCard && combat.enemy.trait?.id === 'reincarnation-gaze' && !combat.shackleTriggeredThisTurn && combat.enemy.hp > 0) {
    combat.shackleTriggeredThisTurn = true;
    inflictTraitChipDamage(run, combat, 8);
    combat.enemy.block += Math.round(45 * getWorldPowerMultiplier(run.act));
    combat.combatLog.unshift('🌀【六道因果镜】窥见神通抽牌，反摄 8 点气血并凝结轮回护盾！');
  }
  const hasChaosEye = hasRelicHook(run, 'chaos-eye') > 0;
  let overflowCount = 0;
  let remaining = count;
  let safety = 0;

  while (remaining > 0 && safety < 24) {
    safety += 1;
    remaining -= 1;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    if (combat.hand.length >= HAND_LIMIT) {
      overflowCount += 1;
      continue;
    }
    const top = combat.drawPile.pop();
    if (!top) continue;

    if (tryIncinerateCurse(run, combat, top, rng)) {
      remaining += 1; // 焚毁心魔后立即补抽 1 张！
      continue;
    }
    if (hasChaosEye && !getCardDef(top.defId).effect.xCost) {
      top.chaosCost = rng.int(0, 2);
    }
    combat.hand.push(top);
  }
  if (overflowCount > 0) {
    addBlockToPlayer(run, combat, overflowCount * 4);
    combat.combatLog.unshift(`✨ 满手灵气灌体：${overflowCount} 张溢出抽牌自动转化为护体罡气！`);
  }
}

function pushSeal(combat: CombatState, seal: SealType): void {
  combat.seals.push(seal);
  while (combat.seals.length > combat.maxSealSlots) {
    combat.seals.shift();
  }
}

function healPlayerInCombat(run: RunState, combat: CombatState, rawAmount: number): void {
  if (rawAmount <= 0) return;
  const creationMult = run.supremeLaw === 'supreme-creation' ? 1.45 : 1;
  const scaledHeal = Math.max(1, Math.round(rawAmount * creationMult));
  const before = run.hp;
  const overflow = Math.max(0, before + scaledHeal - run.maxHp);
  run.hp = Math.min(run.maxHp, run.hp + scaledHeal);
  const actual = run.hp - before;

  if (overflow > 0 && hasRelicHook(run, 'overheal-shield') > 0) {
    addBlockToPlayer(run, combat, overflow * 2, false);
    addPoisonToEnemy(run, combat, Math.max(1, Math.floor(overflow * 0.6)));
    combat.combatLog.unshift(`🌿【长生青木灵鼎】溢出 ${overflow} 点药力化为 ${overflow * 2} 点罡气与丹毒！`);
  }
  if ((actual > 0 || overflow > 0) && hasSecondaryMethod(run, 'method-pill-sword') && combat.enemy.hp > 0) {
    combat.swordIntent += 1;
    dealDamageToEnemy(run, combat, Math.round(5 * getWorldPowerMultiplier(run.act)), true);
  }
  if (actual > 0 && combat.enemy.trait?.id === 'reincarnation-gaze' && !combat.shackleTriggeredThisTurn && combat.enemy.hp > 0) {
    combat.shackleTriggeredThisTurn = true;
    combat.enemy.block += Math.round(45 * getWorldPowerMultiplier(run.act));
    combat.combatLog.unshift('🌀【六道因果镜】感应生机调息，蛟三凝结轮回护盾！');
  }
  if (actual > 0 && combat.enemy.trait?.id === 'mirror-karma' && combat.enemy.hp > 0) {
    const mirrorHeal = actual * 2;
    combat.enemy.hp = Math.min(combat.enemy.maxHp, combat.enemy.hp + mirrorHeal);
    combat.enemy.strength += 3;
    combat.combatLog.unshift(`☯【三尸同命因果】感应本尊调息，恶尸同步恢复 ${mirrorHeal} 气血且杀意 +3！`);
  }
}

function inflictTraitChipDamage(run: RunState, combat: CombatState, amount: number): void {
  if (amount <= 0) return;
  const blocked = Math.min(combat.block, amount);
  combat.block -= blocked;
  const left = amount - blocked;
  if (left > 0) {
    run.hp = Math.max(1, run.hp - left);
    triggerPhoenixBloodlineIfReady(run, combat);
  }
}

function triggerPhoenixBloodlineIfReady(run: RunState, combat: CombatState): void {
  if (run.trueSpirit !== 'spirit-phoenix' || combat.phoenixTriggeredThisTurn) return;
  combat.phoenixTriggeredThisTurn = true;
  const worldMult = getWorldPowerMultiplier(run.act);
  const heal = Math.round(10 * worldMult);
  healPlayerInCombat(run, combat, heal);
  addPoisonToEnemy(run, combat, 5);
  combat.combatLog.unshift(`🔥【天凤真血】浴血激发：恢复 ${heal} 点气血并染上天凤毒焰！`);
}

function onCardsExhausted(run: RunState, combat: CombatState, count: number, rng?: SeededRng): void {
  if (count <= 0) return;
  const worldMult = getWorldPowerMultiplier(run.act);

  // 平行卷 3（坠魔昆吾·空间裂隙）：每回合首张消耗牌返还 1 点真元
  if (run.act === 3 && (combat.deadBranchCountThisTurn ?? 0) === 0) {
    combat.qi += 1;
    combat.combatLog.unshift('🌌【空间裂隙】首张消耗神通共鸣空间节点，返还 1 点真元！');
  }
  // 【玄光回响玉】（first-exhaust-echo）：每回合首次消耗回 1 真元并获 6 护体罡气
  const mirrorEchoBlk = hasRelicHook(run, 'first-exhaust-echo');
  if (mirrorEchoBlk > 0 && !combat.firstExhaustEchoDone) {
    combat.firstExhaustEchoDone = true;
    combat.qi += 1;
    addBlockToPlayer(run, combat, mirrorEchoBlk, false);
    combat.combatLog.unshift(`🪞【玄光回响玉】首次消耗共鸣：真元 +1，护体罡气 +${mirrorEchoBlk}！`);
  }
  // 平行卷 8（灰界斩尸·灰煞洗锋）：每消耗 1 张牌本场攻击伤害 +6%
  if (run.act === 8) {
    combat.damageBoostPct += 6 * count;
  }

  if (combat.enemy.trait?.id === 'blood-sacrifice-aura' && combat.enemy.hp > 0) {
    const bHeal = Math.round(14 * count * worldMult);
    combat.enemy.hp = Math.min(combat.enemy.maxHp, combat.enemy.hp + bHeal);
    combat.enemy.strength += 2 * count;
    combat.combatLog.unshift(`🩸【血海献祭域】汲取消耗残灵，恢复 ${bHeal} 气血且杀意 +${2 * count}！`);
  }
  if (hasSecondaryMethod(run, 'method-demon-furnace')) {
    const blk = Math.round(8 * count * worldMult);
    addBlockToPlayer(run, combat, blk, false);
    for (const arr of combat.arrays) arr.damagePerTurn += 2 * count;
    combat.combatLog.unshift(`《焚心炼阵功》响应消耗：罡气 +${blk}，全场阵盘伤害提升！`);
  }
  if (hasSecondaryMethod(run, 'method-plague-demon') && combat.enemy.hp > 0) {
    addPoisonToEnemy(run, combat, 5 * count);
    if (combat.enemy.poison > 0) {
      dealDamageToEnemy(run, combat, Math.max(2, Math.round(combat.enemy.poison * 0.5)), true);
    }
  }
  if (run.trueSpirit === 'spirit-luohou' && combat.enemy.hp > 0) {
    dealDamageToEnemy(run, combat, Math.round(13 * count * worldMult), true);
    healPlayerInCombat(run, combat, Math.round(4 * count * worldMult));
    combat.combatLog.unshift('🐉【太古罗睺噬魂相】吞噬残牌轰出穿甲煞光！');
  }

  const exQi = hasRelicHook(run, 'exhaust-qi');
  if (exQi > 0) combat.qi += exQi;

  if (run.supremeLaw === 'supreme-samsara') {
    if ((combat.samsaraQiTriggerCount ?? 0) < 2) {
      combat.samsaraQiTriggerCount = (combat.samsaraQiTriggerCount ?? 0) + 1;
      combat.qi += 1;
    }
    addBlockToPlayer(run, combat, 8);
    healPlayerInCombat(run, combat, Math.round(5 * worldMult));
    combat.combatLog.unshift('☯【轮回法则】化灭为生：恢复气血与护体罡气！');
  }

  // 【枯木逢春灵枝】：每消耗 1 张牌随机生成 1 张神通入手牌（每回合至多 4 次）
  const branchCap = hasRelicHook(run, 'dead-branch');
  if (branchCap > 0 && rng) {
    const pool = getUnlockedRewardCardPool().filter((c) => c.lineage === run.lineage || c.lineage === 'neutral');
    for (let i = 0; i < count; i++) {
      const used = combat.deadBranchCountThisTurn ?? 0;
      if (used >= branchCap || combat.hand.length >= HAND_LIMIT || pool.length === 0) break;
      combat.deadBranchCountThisTurn = used + 1;
      const genDef = rng.pick(pool);
      run.uidCounter += 1;
      const genInst: CardInstance = {
        uid: `branch-${run.uidCounter}`,
        defId: genDef.id,
        upgraded: run.stage >= 3,
      };
      if (hasRelicHook(run, 'chaos-eye') > 0 && !genDef.effect.xCost) {
        genInst.chaosCost = rng.int(0, 2);
      }
      combat.hand.push(genInst);
      combat.combatLog.unshift(`🌱【枯木逢春灵枝】化灰生新，凝出「${genDef.name}」入手牌！`);
    }
  } else {
    combat.deadBranchCountThisTurn = (combat.deadBranchCountThisTurn ?? 0) + count;
  }
}

function createBossMinion(enemyDefId: string, worldMult: number): MinionState | null {
  if (enemyDefId === 'e2-boss-demon') {
    const hp = Math.round(62 * worldMult);
    return { id: 'min-blood-shadow', name: '血煞魔影', title: '护法魔影', hp, maxHp: hp, block: 10, damage: Math.round(9 * worldMult), healBoss: Math.round(14 * worldMult) };
  }
  if (enemyDefId === 'e5-boss-nirvana') {
    const hp = Math.round(128 * worldMult);
    return { id: 'min-nirvana-flame', name: '涅槃魔焰', title: '护法圣火', hp, maxHp: hp, block: 18, damage: Math.round(12 * worldMult), shieldBoss: Math.round(22 * worldMult) };
  }
  if (enemyDefId === 'e7-boss-xiaojinhan') {
    const hp = Math.round(156 * worldMult);
    return { id: 'min-frost-puppet', name: '玄冰剑傀', title: '护法仙傀', hp, maxHp: hp, block: 24, damage: Math.round(13 * worldMult), applyVuln: 1 };
  }
  if (enemyDefId === 'e9-boss-guhuojin') {
    const hp = Math.round(190 * worldMult);
    return { id: 'min-time-guard', name: '岁月道兵', title: '护法道兵', hp, maxHp: hp, block: 28, damage: Math.round(15 * worldMult), buffBossStr: 2 };
  }
  return null;
}

function createEncounterMinion(
  act: ActNumber,
  nodeType: MapNodeType,
  enemyDefId: string,
  worldMult: number,
  nodeRow: number,
  rng: SeededRng,
): MinionState | null {
  const bossMinion = createBossMinion(enemyDefId, worldMult);
  if (bossMinion && (enemyDefId === 'e2-boss-demon' || enemyDefId === 'e9-boss-guhuojin')) {
    return bossMinion;
  }
  if (nodeType === 'boss') return null;
  // 常规战（中后段 32% 概率）与精英战（55% 概率）出现杀戮尖塔式双敌协同阵型！
  const chance = nodeType === 'elite' || nodeType === 'fury-elite' ? 0.55 : nodeRow >= 2 ? 0.32 : 0;
  if (chance <= 0 || rng.next() >= chance) return null;

  const stage = getStageByAct(act);
  if (stage === 1) {
    const hp = Math.round((26 + nodeRow * 3) * worldMult);
    return rng.next() < 0.5
      ? { id: 'min-mortal-wolf', name: '血禁妖狼', title: '协同妖兽', hp, maxHp: hp, block: 0, damage: Math.round(6 * worldMult) }
      : { id: 'min-mortal-corpse', name: '铁甲炼尸', title: '护法傀儡', hp: Math.round(hp * 1.1), maxHp: Math.round(hp * 1.1), block: 8, damage: Math.round(5 * worldMult), shieldBoss: 8 };
  }
  if (stage === 2) {
    const hp = Math.round((46 + nodeRow * 4) * worldMult);
    return rng.next() < 0.5
      ? { id: 'min-spirit-scout', name: '角蚩族斥候', title: '灵界先锋', hp, maxHp: hp, block: 10, damage: Math.round(8 * worldMult), applyVuln: 1 }
      : { id: 'min-spirit-flame', name: '魔焰小妖', title: '魔劫随从', hp, maxHp: hp, block: 6, damage: Math.round(9 * worldMult), buffBossStr: 1 };
  }
  const hp = Math.round((68 + nodeRow * 5) * worldMult);
  return rng.next() < 0.5
    ? { id: 'min-immortal-sword', name: '北寒剑侍', title: '仙宫护卫', hp, maxHp: hp, block: 16, damage: Math.round(10 * worldMult), shieldBoss: 16 }
    : { id: 'min-immortal-wraith', name: '灰界煞灵', title: '九幽随从', hp, maxHp: hp, block: 12, damage: Math.round(11 * worldMult), applyVuln: 1 };
}

function createSecondMinion(
  act: ActNumber,
  nodeType: MapNodeType,
  worldMult: number,
  firstMinion: MinionState | null,
  rng: SeededRng,
): MinionState | null {
  if (!firstMinion) return null;
  const allowThree = nodeType === 'elite' || nodeType === 'fury-elite' || nodeType === 'boss' || (act >= 2 && rng.next() < 0.25);
  if (!allowThree) return null;
  if (nodeType !== 'battle' && rng.next() >= 0.52) return null;
  const stage = getStageByAct(act);
  const hp = Math.round((stage === 1 ? 24 : stage === 2 ? 42 : 64) * worldMult);
  const roll = rng.next();
  if (roll < 0.28) {
    return { id: 'min2-healer', name: '青木疗伤灵', title: '后排巫祝', hp, maxHp: hp, block: 0, damage: Math.round(4 * worldMult), healBoss: Math.round(8 * worldMult) };
  }
  if (roll < 0.54) {
    return { id: 'min2-drummer', name: '血煞战鼓手', title: '后排增伤', hp, maxHp: hp, block: Math.round(6 * worldMult), damage: Math.round(5 * worldMult), buffBossStr: 1 };
  }
  if (roll < 0.78) {
    return { id: 'min2-warder', name: '玄甲护阵傀儡', title: '后排布盾', hp: Math.round(hp * 1.15), maxHp: Math.round(hp * 1.15), block: Math.round(10 * worldMult), damage: Math.round(4 * worldMult), shieldBoss: Math.round(10 * worldMult) };
  }
  return { id: 'min2-hexer', name: '毒蛊破甲巫祝', title: '后排施咒', hp, maxHp: hp, block: Math.round(4 * worldMult), damage: Math.round(6 * worldMult), applyVuln: 1 };
}

export function playCardOnTarget(run: RunState, cardUid: string, target?: CombatTargetId): RunState {
  const canTarget =
    (target === 'minion' && run.combat?.minion && run.combat.minion.hp > 0) ||
    (target === 'minion2' && run.combat?.minion2 && run.combat.minion2.hp > 0) ||
    target === 'boss';
  const targeted = target && canTarget ? switchCombatTarget(run, target) : run;
  return playCard(targeted, cardUid);
}

export function switchCombatTarget(run: RunState, target: CombatTargetId): RunState {
  if (!run.combat || run.combat.outcome !== 'ongoing') return run;
  if (target === 'minion' && (!run.combat.minion || run.combat.minion.hp <= 0)) return run;
  if (target === 'minion2' && (!run.combat.minion2 || run.combat.minion2.hp <= 0)) return run;
  return {
    ...run,
    combat: {
      ...run.combat,
      targetMode: target,
    },
  };
}

export function resolveCombatChoice(run: RunState, selectedUids: string[]): RunState {
  if (!run.combat || !run.combat.pendingChoice) return run;
  const nextRun: RunState = structuredClone(run);
  const combat = nextRun.combat!;
  const choice = combat.pendingChoice!;
  const rng = new SeededRng(nextRun.combatRngState ?? nextRun.rngState);
  const pickedSet = new Set(selectedUids.slice(0, choice.maxSelect));

  if (choice.kind === 'scry') {
    let discarded = 0;
    const kept: CardInstance[] = [];
    for (const c of combat.drawPile) {
      if (pickedSet.has(c.uid)) {
        combat.discardPile.push(c);
        discarded += 1;
      } else {
        kept.push(c);
      }
    }
    combat.drawPile = kept;
    combat.combatLog.unshift(
      discarded > 0
        ? `🔮【${choice.sourceCardName} · 预见】洞悉牌堆顶，弃置了 ${discarded} 张冗余神通！`
        : `🔮【${choice.sourceCardName} · 预见】确认牌堆顶次序，保留全部神通。`,
    );
  } else if (choice.kind === 'upgrade-hand') {
    let upCount = 0;
    for (const c of combat.hand) {
      if (pickedSet.has(c.uid) && !c.upgraded) {
        c.upgraded = true;
        upCount += 1;
      }
    }
    if (upCount > 0) {
      combat.combatLog.unshift(`✨【${choice.sourceCardName} · 淬炼】将 ${upCount} 张手牌本场升阶为【+】！`);
    }
  } else if (choice.kind === 'exhaust-hand') {
    let exhCount = 0;
    const remain: CardInstance[] = [];
    for (const c of combat.hand) {
      if (pickedSet.has(c.uid)) {
        combat.exhaustPile.push(c);
        exhCount += 1;
      } else {
        remain.push(c);
      }
    }
    combat.hand = remain;
    if (exhCount > 0) {
      onCardsExhausted(nextRun, combat, exhCount, rng);
      const b = choice.exhaustBonus;
      if (b?.gainQi) combat.qi += b.gainQi * exhCount;
      if (b?.block) addBlockToPlayer(nextRun, combat, b.block * exhCount);
      if (b?.draw) drawCards(nextRun, combat, b.draw * exhCount, rng);
      combat.combatLog.unshift(`🔥【${choice.sourceCardName} · 焚牌】炼化 ${exhCount} 张手牌，真元涌动！`);
    }
  } else if (choice.kind === 'copy-hand') {
    let copied = 0;
    for (const c of combat.hand) {
      if (pickedSet.has(c.uid) && combat.hand.length < HAND_LIMIT) {
        nextRun.uidCounter += 1;
        combat.hand.push({ ...c, uid: `copy-${nextRun.uidCounter}` });
        copied += 1;
      }
    }
    if (copied > 0) {
      combat.combatLog.unshift(`🪞【${choice.sourceCardName} · 幻影复制】成功复刻 ${copied} 张手牌入手！`);
    }
  }

  combat.pendingChoice = null;
  combat.combatLog = combat.combatLog.slice(0, 14);
  nextRun.combatRngState = rng.state;
  return nextRun;
}

export function initCombat(
  run: RunState,
  enemyDef: EnemyDef,
  nodeType: MapNodeType,
  opts?: { nodeRow?: number; anomaly?: NodeAnomalyId },
): RunState {
  const rng = new SeededRng(run.combatRngState ?? run.rngState);
  const root = getRootById(run.rootId);
  const muts = run.mutators ?? [];
  const worldMult = getWorldPowerMultiplier(run.act);
  const nodeRow = opts?.nodeRow ?? (nodeType === 'boss' ? 8 : 4);
  const anomaly = opts?.anomaly;

  const { hpFactor } = getParallelScrollFactors(run.act, nodeRow);
  const mutHpScale = muts.includes('mut-spirit-tide') ? 1.25 : 1;
  const anomalyHpScale = anomaly === 'ancient-fiend' ? 1.2 : 1;
  const pioneerScale = muts.includes('mut-pioneer-keys') && nodeType === 'boss' && run.stage === 1 ? 1.15 : 1;
  const chaosTrueBoss = enemyDef.id === 'e9-boss-guhuojin' && (run.heavenKeys?.length ?? 0) >= 3;
  const chaosHpScale = chaosTrueBoss ? 1.18 : 1;
  const ascScale = (1 + run.ascension * 0.14) * mutHpScale * anomalyHpScale * pioneerScale * chaosHpScale;
  const maxHp = Math.max(42, Math.round(enemyDef.maxHp * hpFactor * ascScale));

  const shuffled = rng.shuffle(run.deck.map((c) => ({ ...c, chaosCost: undefined })));
  const innateCards: CardInstance[] = [];
  const normalCards: CardInstance[] = [];
  for (const c of shuffled) {
    const def = getCardDef(c.defId);
    if (def.innate || c.enchant === 'innate') innateCards.push(c);
    else normalCards.push(c);
  }
  const drawPile = [...normalCards, ...innateCards];

  const mutQi =
    (muts.includes('mut-spirit-tide') ? 1 : 0) +
    (anomaly === 'spirit-gorge' ? 1 : 0) +
    (run.act === 10 ? 1 : 0);
  const bossEnergyQi =
    hasRelicHook(run, 'boss-energy-no-brew') +
    hasRelicHook(run, 'boss-energy-no-gold') +
    hasRelicHook(run, 'boss-energy-six-cap');
  const maxQi = run.baseQi + mutQi + bossEnergyQi;
  const dragonQi = run.trueSpirit === 'spirit-dragon' ? 1 : 0;
  const drumQi = hasRelicHook(run, 'opening-tempest') > 0 ? 2 : 0;
  const bonusStartQi = Math.min(3, (root.bonusQi ?? 0) + hasRelicHook(run, 'start-qi') + dragonQi + drumQi);
  let startQi = maxQi + bonusStartQi;
  let frostQiFrozen = false;

  const rocBlock = run.trueSpirit === 'spirit-roc' ? Math.round(14 * worldMult) : 0;
  const dragonBlock = run.trueSpirit === 'spirit-dragon' ? Math.round(12 * worldMult) : 0;
  const nirvanaRelicBlock = run.relics.includes('law-nirvana-body') ? 16 : 0;
  const turnStartBlock = Math.round(Math.min(16, hasRelicHook(run, 'turn-start-block')) * worldMult);
  const rawStartBlock =
    hasRelicHook(run, 'start-block') +
    rocBlock +
    dragonBlock +
    nirvanaRelicBlock +
    turnStartBlock +
    (enemyDef.tier === 'tribulation' || enemyDef.tier === 'boss' ? hasRelicHook(run, 'tribulation-ward') : 0);
  const cappedStartBlock = Math.min(Math.round(52 * worldMult), rawStartBlock);
  const startBlock =
    (enemyDef.trait?.id === 'styx-rot' && cappedStartBlock > 0
      ? Math.max(1, Math.round(cappedStartBlock * 0.8))
      : cappedStartBlock) + (run.relics.includes('rel-vansheng-heart') ? 14 : 0);

  const treasureCharges: Record<string, number> = {};
  for (const tid of run.treasures) treasureCharges[tid] = 0;

  const baseSealSlots = (run.trueSpirit === 'spirit-peacock' ? 4 : 3) + (muts.includes('mut-four-seals') ? 1 : 0);
  const maxSealSlots = enemyDef.trait?.id === 'seal-lock' ? Math.max(2, baseSealSlots - 1) : baseSealSlots;
  const glassSword = muts.includes('mut-glass-sword');
  const rocSword = run.trueSpirit === 'spirit-roc' ? 3 : 0;
  const drumSword = hasRelicHook(run, 'opening-tempest') > 0 ? 4 : 0;

  const combatLog: string[] = [
    chaosTrueBoss
      ? '🌌 三枚掌天秘钥共鸣天门！古或今显化【混沌万古时间真身】！'
      : `遭遇【${enemyDef.name}】${enemyDef.trait ? `（法则：${enemyDef.trait.name}）` : ''}！`,
  ];
  if (anomaly === 'spirit-gorge') {
    combatLog.unshift('⚡【灵脉异变 · 灵眼爆发】此地灵气井喷，本战每回合真元上限 +1！');
  } else if (anomaly === 'ancient-fiend') {
    combatLog.unshift('🩸【灵脉异变 · 古魔怨煞】强敌受古魔残魂加持（击败必掉古宝遗物）！');
  } else if (anomaly === 'hermit-trove') {
    combatLog.unshift('💰【灵脉异变 · 散修遗藏】击败强敌将爆出双倍灵石与额外丹符！');
  }

  if (enemyDef.trait?.id === 'qi-tax') {
    startQi = Math.max(2, startQi - 1);
    combatLog.unshift('⚡【化神灵压】首回合起始真元 -1！');
  } else if (enemyDef.trait?.id === 'frost-crystal-domain') {
    startQi = Math.max(1, startQi - 1);
    frostQiFrozen = true;
    combatLog.unshift('❄️【玄冰冻元仙域】首回合冻结 1 点仙灵力（打出 2 张牌即可破冰返还）！');
  }

  const discardPile: CardInstance[] = [];
  let nextUid = run.uidCounter + 1;
  if (run.stage >= 3 && (run.shaCorruption ?? 0) >= 50) {
    nextUid += 1;
    discardPile.push({ uid: `sha-${nextUid}`, defId: 'curse-whisper', upgraded: false });
    combatLog.unshift('☯【仙界煞气反噬】体内煞气 ≥50%，开战滋生 1 张心魔低语！可赴洞府洗煞池淬窍。');
  }

  const ascInitialShield =
    (run.ascension >= 2 || muts.includes('mut-bounty-fiend')) && enemyDef.tier !== 'normal'
      ? Math.round(16 * worldMult)
      : 0;
  const traitInitialShield =
    enemyDef.trait?.id === 'totian-rage'
      ? 22
      : enemyDef.trait?.id === 'armor-spikes'
        ? 28
        : enemyDef.trait?.id === 'golden-aegis'
          ? 38
          : 0;

  const initialArrays =
    run.supremeLaw === 'supreme-sword'
      ? [{ id: 'arr-supreme-qingyuan', name: '青元仙剑域', damagePerTurn: 26, blockPerTurn: 14, poisonPerTurn: 0 }]
      : [];

  // 跨幕因果孵化助战（啼魂兽/噬金虫王已破壳）
  const hatchedTihun = run.karmaSeeds?.some((k) => k.id === 'egg-tihun' && k.hatched);
  const hatchedBeetle = run.karmaSeeds?.some((k) => k.id === 'egg-beetle' && k.hatched);
  if (hatchedBeetle) {
    initialArrays.push({
      id: 'arr-hatched-beetles',
      name: '噬金虫王护主群',
      damagePerTurn: Math.round(10 * worldMult),
      blockPerTurn: Math.round(8 * worldMult),
      poisonPerTurn: 4,
    });
  }

  const firstMinion = createEncounterMinion(run.act, nodeType, enemyDef.id, worldMult, nodeRow, rng);
  const secondMinion = createSecondMinion(run.act, nodeType, worldMult, firstMinion, rng);

  const combat: CombatState = {
    enemy: {
      uid: `foe-${nextUid}`,
      defId: enemyDef.id,
      name: chaosTrueBoss ? '🌌混沌终极·时间道祖古或今' : enemyDef.name,
      title: chaosTrueBoss ? '掌天宿敌 · 万古天道吞噬态' : enemyDef.title,
      tier: enemyDef.tier,
      artStyle: enemyDef.artStyle,
      hp: maxHp,
      maxHp,
      block:
        traitInitialShield +
        ascInitialShield +
        (run.ascension >= 17 && nodeType === 'battle' ? 8 : 0) +
        (run.ascension >= 7 && (nodeType === 'elite' || nodeType === 'fury-elite') ? Math.round(maxHp * 0.12) : 0) +
        (run.ascension >= 18 && (nodeType === 'elite' || nodeType === 'fury-elite') ? Math.round(maxHp * 0.1) : 0) +
        (run.ascension >= 10 && nodeType === 'boss' ? Math.round(maxHp * 0.12) : 0) +
        (run.ascension >= 19 && nodeType === 'boss' ? Math.round(maxHp * 0.1) : 0),
      poison: hasRelicHook(run, 'start-poison'),
      vulnerable: hatchedTihun ? 2 : 0,
      weak: hatchedTihun ? 2 : 0,
      strength:
        Math.ceil(run.ascension * 0.8 * worldMult) +
        (run.ascension >= 17 && nodeType === 'battle' ? 2 : 0) +
        (run.ascension >= 12 && (nodeType === 'elite' || nodeType === 'fury-elite') ? 2 : 0) +
        (run.ascension >= 18 && (nodeType === 'elite' || nodeType === 'fury-elite') ? 2 : 0) +
        (run.ascension >= 8 && nodeType === 'boss' ? 2 : 0) +
        (run.ascension >= 10 && nodeType === 'boss' ? 2 : 0) +
        (run.ascension >= 19 && nodeType === 'boss' ? 3 : 0) +
        (glassSword ? 2 : 0) +
        (anomaly === 'ancient-fiend' ? 3 : 0) +
        (muts.includes('mut-bounty-fiend') && enemyDef.tier !== 'normal' ? 2 : 0) +
        (chaosTrueBoss ? 4 : 0),
      intentIdx: 0,
      trait: enemyDef.trait ? { ...enemyDef.trait } : undefined,
      phase2Triggered: false,
      phase2WardThisTurn: false,
      rebirthUsed: false,
      moltUsed: false,
      splitUsed: false,
      stolenCard: null,
      bombCountdown: enemyDef.trait?.id === 'countdown-bomb' ? 3 : undefined,
      firstHitTakenThisTurn: false,
      directHitsTakenThisTurn: 0,
      hpLostThisTurn: false,
      tribulationWave: enemyDef.tribulationWaves ? 1 : undefined,
      tribulationMaxWaves: enemyDef.tribulationWaves,
    },
    nodeType,
    nodeAnomaly: anomaly,
    minion: firstMinion,
    minion2: secondMinion,
    targetMode: 'boss',
    pendingChoice: null,
    turnDamageDealt: 0,
    bestTurnDamage: 0,
    turn: 1,
    qi: startQi,
    maxQi,
    block: startBlock,
    retainBlockThisTurn: false,
    swordIntent: (glassSword ? 3 : 0) + rocSword + drumSword + hasRelicHook(run, 'start-sword-intent'),
    counterAura: hasRelicHook(run, 'counter-start') + (run.lineage === 'body' ? 4 : 0),
    damageBoostPct: 0,
    nextResonanceDouble: false,
    enemyDmgWeakenPct: 0,
    maxSealSlots,
    vulnerable: 0,
    weak: 0,
    seals: glassSword ? ([root.initialSeal, 'thunder'] as SealType[]).slice(-maxSealSlots) : [root.initialSeal],
    arrays: initialArrays,
    drawPile,
    hand: [],
    discardPile,
    exhaustPile: [],
    treasureCharges,
    cardsPlayedThisTurn: 0,
    attacksPlayedThisTurn: 0,
    swordCardsPlayedThisTurn: 0,
    hpSacrificedInCombat: 0,
    phoenixTriggeredThisTurn: false,
    peacockQiTriggerCount: 0,
    samsaraQiTriggerCount: 0,
    deadBranchCountThisTurn: 0,
    qiSpentThisTurn: 0,
    staticOverloadTriggeredThisTurn: false,
    lastPlayedCardType: null,
    drawLockedThisTurn: false,
    frostQiFrozen,
    turnLocked: false,
    shackleTriggeredThisTurn: false,
    firstNonExhaustEchoDone: false,
    samsaraReviveUsed: false,
    foxDodgeUsed: false,
    lastResonance: null,
    phase2Banner: null,
    combatLog,
    outcome: 'ongoing',
  };

  if (run.supremeLaw === 'supreme-creation') {
    addPoisonToEnemy(run, combat, 9);
  }

  const spaceDraw = run.supremeLaw === 'supreme-space' ? 1 : 0;
  const chaosDraw = hasRelicHook(run, 'chaos-eye');
  const drumDraw = hasRelicHook(run, 'opening-tempest') > 0 ? 2 : 0;
  const act3Draw = run.act === 3 ? 1 : 0;
  const celestialLawDraw = run.relics.includes('law-celestial-qi') ? 2 : 0;
  const rawExtraDraw =
    hasRelicHook(run, 'start-draw') +
    (run.relics.includes('rel-shadowless-tassel') ? 1 : 0) +
    spaceDraw +
    chaosDraw +
    drumDraw +
    act3Draw +
    celestialLawDraw +
    (muts.includes('mut-fast-draw') ? 1 : 0);
  const nextRun: RunState = {
    ...run,
    combatRngState: rng.state,
    uidCounter: nextUid,
    phase: 'combat',
    combat,
  };
  drawCards(nextRun, combat, 5 + Math.min(4, rawExtraDraw), rng);

  const curseBonus = hasRelicHook(nextRun, 'curse-power');
  if (curseBonus > 0 && nextRun.deck.some((c) => getCardDef(c.defId).type === 'curse')) {
    combat.qi += curseBonus;
    combat.block += 6;
  }

  nextRun.combatRngState = rng.state;
  nextRun.turnSnapshot = captureTurnSnapshot(nextRun);
  return nextRun;
}

function captureTurnSnapshot(run: RunState): string {
  const copy: RunState = { ...run, turnSnapshot: null };
  return JSON.stringify(copy);
}

/** 掌天瓶 · 光阴回溯：退回本回合初刚抽完手牌的状态（纯净模式不可用） */
export function rewindCombatTurn(run: RunState): RunState {
  if (run.pureMode || (run.rewindsLeft ?? 0) <= 0 || !run.turnSnapshot || run.phase !== 'combat') {
    return run;
  }
  try {
    const restored = JSON.parse(run.turnSnapshot) as RunState;
    restored.rewindsLeft = Math.max(0, (run.rewindsLeft ?? 0) - 1);
    restored.turnSnapshot = captureTurnSnapshot(restored);
    if (restored.combat) {
      restored.combat.combatLog.unshift(`⏳【掌天瓶 · 光阴回溯】时光倒流至本回合初！（剩余 ${restored.rewindsLeft} 次）`);
    }
    return restored;
  } catch {
    return run;
  }
}

function checkEnemySurvivalAndPhase2(combat: CombatState, act: ActNumber): void {
  const foe = combat.enemy;
  const def = ENEMIES[foe.defId];
  const { hpFactor, intentFactor } = getParallelScrollFactors(act, 6);

  if (
    foe.hp <= 0 &&
    (foe.trait?.id === 'phoenix-rebirth' || foe.trait?.id === 'nirvana-body') &&
    !foe.rebirthUsed
  ) {
    foe.rebirthUsed = true;
    foe.hp = Math.max(1, Math.round((foe.maxHp * foe.trait.value) / 100));
    foe.vulnerable = 0;
    foe.weak = 0;
    foe.strength += foe.trait.id === 'nirvana-body' ? 5 : 3;
    combat.phase2Banner = `🔥 【${foe.name}】触发${foe.trait.name}，涅槃重生恢复 ${foe.hp} 气血！`;
    combat.combatLog.unshift(combat.phase2Banner);
    return;
  }

  if (
    foe.hp > 0 &&
    foe.trait?.id === 'molt-scales' &&
    !foe.moltUsed &&
    foe.hp <= Math.ceil(foe.maxHp * 0.55)
  ) {
    foe.moltUsed = true;
    foe.vulnerable = 0;
    foe.weak = 0;
    foe.block += foe.trait.value;
    combat.weak += 1;
    combat.phase2Banner = `🐍 【${foe.name}】蜕去旧鳞，凝结 ${foe.trait.value} 点蛟鳞盾并吐出毒雾！`;
    combat.combatLog.unshift(combat.phase2Banner);
  }

  const gateHp = Math.ceil(foe.maxHp * 0.5);
  if (foe.hp > 0 && def?.phase2 && !foe.phase2Triggered && foe.hp <= gateHp) {
    foe.phase2Triggered = true;
    foe.phase2WardThisTurn = true;
    foe.title = def.phase2.title;
    foe.vulnerable = 0;
    foe.weak = 0;
    foe.block += Math.max(20, Math.round(def.phase2.shieldGain * hpFactor));
    foe.strength += Math.max(2, Math.round(def.phase2.strengthGain * intentFactor));
    foe.intentIdx = 0;
    combat.phase2Banner = def.phase2.announcement;
    combat.combatLog.unshift(def.phase2.announcement);
    if (!combat.minion) {
      const summoned = createBossMinion(foe.defId, getWorldPowerMultiplier(act));
      if (summoned) {
        combat.minion = summoned;
        combat.combatLog.unshift(`👹【护法现世】${foe.name}召唤护法随从【${summoned.name}】助阵！`);
      }
    }
  }
}

function recordTurnDamage(combat: CombatState, dealt: number): void {
  if (dealt <= 0) return;
  combat.turnDamageDealt = (combat.turnDamageDealt ?? 0) + dealt;
  combat.bestTurnDamage = Math.max(combat.bestTurnDamage ?? 0, combat.turnDamageDealt);
}

function damageMinion(
  combat: CombatState,
  rawDmg: number,
  pierce = false,
  slot: 'minion' | 'minion2' = 'minion',
): number {
  const m = slot === 'minion2' ? combat.minion2 : combat.minion;
  if (!m || m.hp <= 0) return 0;
  let dmg = Math.max(1, rawDmg);
  if (!pierce && m.block > 0) {
    const abs = Math.min(m.block, dmg);
    m.block -= abs;
    dmg -= abs;
  }
  const actual = Math.min(m.hp, dmg);
  m.hp = Math.max(0, m.hp - actual);
  recordTurnDamage(combat, actual);
  if (m.hp <= 0) {
    combat.combatLog.unshift(`⚔️ 斩灭护法随从【${m.name}】！锁定自动切回主敌！`);
    if (slot === 'minion2') combat.minion2 = null;
    else combat.minion = null;
    if (combat.targetMode === slot) combat.targetMode = 'boss';
  }
  return actual;
}

function dealDamageToEnemy(
  run: RunState,
  combat: CombatState,
  rawDamage: number,
  pierce = false,
  isDirectHit = false,
  isAoe = false,
): number {
  let dmg = rawDamage;
  const { atkPct } = getLoneSwordAndWealthBonusPct(run);

  if (isDirectHit && run.trueSpirit === 'spirit-roc') {
    dmg = Math.round(dmg * 1.2);
  }
  if (isDirectHit && run.stage >= 3 && (run.shaCorruption ?? 0) < 50) {
    dmg = Math.round(dmg * 1.1);
  }
  if (isDirectHit && hasSecondaryMethod(run, 'method-blood-pill') && combat.enemy.poison >= 10) {
    const stacks = Math.min(5, Math.floor(combat.enemy.poison / 10));
    dmg = Math.round(dmg * (1 + stacks * 0.1));
  }
  const dyingFury = hasRelicHook(run, 'dying-fury');
  if (dyingFury > 0 && run.hp <= run.maxHp * 0.45) {
    dmg = Math.round(dmg * (1 + dyingFury / 100));
  }
  const totalBoost = combat.damageBoostPct + (isDirectHit ? atkPct : 0);
  if (totalBoost > 0) {
    dmg = Math.round(dmg * (1 + totalBoost / 100));
  }
  if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);

  // 群攻 AOE：先同步轰击所有护法随从，再继续轰击主敌！
  let minionDealt = 0;
  if (isAoe && combat.minion && combat.minion.hp > 0) {
    minionDealt += damageMinion(combat, dmg, pierce, 'minion');
  }
  if (isAoe && combat.minion2 && combat.minion2.hp > 0) {
    minionDealt += damageMinion(combat, dmg, pierce, 'minion2');
  }
  // 单体直击且锁定护法随从时，直接集火对应随从！
  if (!isAoe && isDirectHit && combat.targetMode === 'minion' && combat.minion && combat.minion.hp > 0) {
    return damageMinion(combat, dmg, pierce, 'minion');
  }
  if (!isAoe && isDirectHit && combat.targetMode === 'minion2' && combat.minion2 && combat.minion2.hp > 0) {
    return damageMinion(combat, dmg, pierce, 'minion2');
  }

  if (combat.enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);

  const foeTraitId = combat.enemy.trait?.id;
  const hasFirstHitHalf =
    foeTraitId === 'stone-shell' ||
    foeTraitId === 'frost-crystal-domain' ||
    foeTraitId === 'celestial-shackle';

  if (isDirectHit && hasFirstHitHalf && !combat.enemy.firstHitTakenThisTurn && run.supremeLaw !== 'supreme-space') {
    combat.enemy.firstHitTakenThisTurn = true;
    dmg = Math.max(1, Math.floor(dmg * 0.5));
    combat.combatLog.unshift(`【${combat.enemy.trait!.name}】抵消了首击一半威力！`);
  } else if (isDirectHit && foeTraitId === 'star-chain-lock' && !combat.enemy.firstHitTakenThisTurn && run.supremeLaw !== 'supreme-space') {
    combat.enemy.firstHitTakenThisTurn = true;
    dmg = Math.max(1, Math.floor(dmg * 0.6));
    combat.enemy.block += 35;
    combat.combatLog.unshift('✨【周天星锁】卸去首击四成锋芒，东方白凝结 35 点星盾！');
  } else if (isDirectHit && foeTraitId === 'seven-eyes-gaze' && !combat.enemy.firstHitTakenThisTurn) {
    combat.enemy.firstHitTakenThisTurn = true;
    dmg = Math.max(1, Math.floor(dmg * 0.6));
    combat.enemy.block += 20;
    combat.combatLog.unshift('👁【七目邪瞳】看破首击卸力 40%，并凝结 20 点妖罡！');
  }

  if (pierce && isDirectHit && foeTraitId === 'scale-reflect') {
    dmg = Math.max(1, Math.floor(dmg * 0.55));
    inflictTraitChipDamage(run, combat, 8);
    combat.combatLog.unshift('🪞【折空镜鳞】折射穿甲神通，减伤 45% 并反震 8 点伤害！');
  }

  if (combat.enemy.phase2WardThisTurn) {
    dmg = Math.max(1, Math.floor(dmg * 0.4));
  }

  dmg = Math.max(1, dmg);

  const spaceBonusPierce =
    isDirectHit && run.supremeLaw === 'supreme-space' ? Math.max(2, Math.round(dmg * 0.28)) : 0;

  if (!pierce && combat.enemy.block > 0) {
    const hadShield = combat.enemy.block > 0;
    const absorbed = Math.min(combat.enemy.block, dmg);
    combat.enemy.block -= absorbed;
    dmg -= absorbed;
    if (hadShield && combat.enemy.block === 0 && foeTraitId === 'totian-rage') {
      combat.enemy.strength += 2;
      inflictTraitChipDamage(run, combat, 5);
      combat.combatLog.unshift('🔥【托天金身】护盾崩裂震荡反击 5 点，莽胡子杀意 +2！');
    }
    if (hadShield && combat.enemy.block === 0 && combat.enemy.stolenCard) {
      const reclaimed = { ...combat.enemy.stolenCard, freeThisTurn: true };
      combat.enemy.stolenCard = null;
      if (combat.hand.length < HAND_LIMIT) combat.hand.push(reclaimed);
      else combat.discardPile.push(reclaimed);
      combat.combatLog.unshift(`🎉 破盾夺回被窃神通【${getCardDisplayName(reclaimed)}】（本回合 0 费）！`);
    }
  }

  let totalHpDealt = dmg + spaceBonusPierce;
  if (isDirectHit && foeTraitId === 'thunder-scales' && totalHpDealt > 110) {
    totalHpDealt = 110 + Math.floor((totalHpDealt - 110) * 0.5);
    inflictTraitChipDamage(run, combat, 8);
    combat.combatLog.unshift('⚡【紫电逆鳞】卸去超额重击一半威力并反劈 8 点紫电！');
  }

  const foe = combat.enemy;
  if (isDirectHit) {
    foe.directHitsTakenThisTurn = (foe.directHitsTakenThisTurn ?? 0) + 1;
    if (foeTraitId === 'myriad-blade-wheel' && foe.hp > 0) {
      foe.strength += 1;
      combat.block = Math.max(0, combat.block - 5);
    }
    if (hasSecondaryMethod(run, 'method-blood-pill') && totalHpDealt > 0) {
      healPlayerInCombat(run, combat, Math.min(6, Math.max(1, Math.floor(totalHpDealt * 0.2))));
    }
  }

  const def = ENEMIES[foe.defId];
  const gateHp = Math.ceil(foe.maxHp * 0.5);
  const wardFloorHp = Math.ceil(foe.maxHp * 0.22);

  if (def?.phase2 && !foe.phase2Triggered && foe.hp > gateHp && foe.hp - totalHpDealt <= gateHp) {
    totalHpDealt = foe.hp - gateHp;
    foe.hp = gateHp;
  } else if (foe.phase2WardThisTurn && foe.hp > wardFloorHp && foe.hp - totalHpDealt < wardFloorHp) {
    totalHpDealt = foe.hp - wardFloorHp;
    foe.hp = wardFloorHp;
  } else {
    foe.hp = Math.max(0, foe.hp - totalHpDealt);
  }

  // v22.0.0 STS2 机制怪：半血分裂（slime-split）& 斩杀夺回被窃神通
  if (foeTraitId === 'slime-split' && !foe.splitUsed && foe.hp > 0 && foe.hp <= Math.floor(foe.maxHp * 0.5)) {
    foe.splitUsed = true;
    foe.maxHp = foe.hp;
    const splitClone: MinionState = {
      id: `split-${foe.uid}`,
      name: `${foe.name.split('·').pop()?.trim() ?? foe.name}·分身`,
      title: '半血分裂体',
      hp: foe.hp,
      maxHp: foe.hp,
      block: 0,
      damage: Math.max(6, Math.round(10 * getWorldPowerMultiplier(run.act))),
    };
    if (!combat.minion) combat.minion = splitClone;
    else if (!combat.minion2) combat.minion2 = splitClone;
    combat.combatLog.unshift(`🩸【血煞分裂】${foe.name} 受创轰然一分为二，分裂出 ${splitClone.hp} 血分身协同夹击！`);
  }
  if (foe.hp <= 0 && foe.stolenCard) {
    const reclaimed = { ...foe.stolenCard, freeThisTurn: true };
    foe.stolenCard = null;
    if (combat.hand.length < HAND_LIMIT) combat.hand.push(reclaimed);
    else combat.discardPile.push(reclaimed);
    combat.combatLog.unshift(`🎉 斩敌夺回被窃神通【${getCardDisplayName(reclaimed)}】！`);
  }
  recordTurnDamage(combat, totalHpDealt);

  if (totalHpDealt > 0 && foe.hp > 0 && foeTraitId === 'undying-marrow' && !foe.hpLostThisTurn) {
    foe.hpLostThisTurn = true;
    foe.hp = Math.min(foe.maxHp, foe.hp + 38);
    foe.block += 28;
    combat.combatLog.unshift('🦴【不灭仙髓】首伤激发：回补 38 气血并凝结 28 点寒玉护盾！');
  }

  if (isDirectHit && foeTraitId === 'thorns') {
    inflictTraitChipDamage(run, combat, foe.trait!.value);
  }
  if (isDirectHit && foeTraitId === 'nirvana-body' && foe.hp > 0 && foe.hp <= foe.maxHp * 0.5) {
    inflictTraitChipDamage(run, combat, 4);
  }

  checkEnemySurvivalAndPhase2(combat, run.act);
  return totalHpDealt + minionDealt;
}

function addBlockToPlayer(run: RunState, combat: CombatState, amount: number, applyWorldScale = true): void {
  if (amount <= 0) return;
  const worldMult = applyWorldScale ? getWorldPowerMultiplier(run.act) : 1;
  const { blkPct } = getLoneSwordAndWealthBonusPct(run);
  const arrayBonus = run.lineage === 'array' ? combat.arrays.length : 0;
  const swordBlkBonus = hasSecondaryMethod(run, 'method-array-sword') ? combat.swordIntent : 0;
  let gained = Math.round(amount * worldMult) + arrayBonus + swordBlkBonus;
  if (blkPct > 0) gained = Math.round(gained * (1 + blkPct / 100));
  if (combat.enemy.trait?.id === 'styx-rot' && combat.enemy.hp > 0) {
    gained = Math.max(1, Math.round(gained * 0.8));
  }
  combat.block += gained;
  run.stats.maxBlockReached = Math.max(run.stats.maxBlockReached ?? 0, combat.block);

  if (combat.enemy.trait?.id === 'gold-puppet-armor' && combat.enemy.hp > 0) {
    combat.enemy.block += 16;
  }
  if (run.trueSpirit === 'spirit-giant-ape' && gained >= 10 && combat.enemy.hp > 0) {
    combat.swordIntent += 1;
    dealDamageToEnemy(run, combat, Math.round(12 * getWorldPowerMultiplier(run.act)), false);
  }
}

function addPoisonToEnemy(run: RunState, combat: CombatState, amount: number): void {
  if (amount <= 0) return;
  const worldMult = getWorldPowerMultiplier(run.act);
  const creationMult = run.supremeLaw === 'supreme-creation' ? 1.45 : 1;
  const boost =
    hasRelicHook(run, 'poison-boost') + (run.relics.includes('rel-shennong-whip') ? 2 : 0);
  combat.enemy.poison += Math.round((amount + boost) * worldMult * creationMult);
  run.stats.maxPoisonApplied = Math.max(run.stats.maxPoisonApplied ?? 0, combat.enemy.poison);
}

function tryAutoRevivePlayer(run: RunState, combat: CombatState): boolean {
  if (run.hp > 0) return false;
  if (run.supremeLaw === 'supreme-samsara' && !combat.samsaraReviveUsed) {
    combat.samsaraReviveUsed = true;
    run.hp = Math.max(1, Math.round(run.maxHp * 0.45));
    combat.block += 28;
    combat.combatLog.unshift('☯ 【轮回法则 · 六道逆转】勘破生死，恢复 45% 气血并凝结 28 点仙罡！');
    return true;
  }
  const dollIdx = run.consumables.indexOf('con-revive-doll');
  if (dollIdx >= 0) {
    run.consumables.splice(dollIdx, 1);
    run.hp = Math.max(1, Math.round(run.maxHp * 0.3));
    combat.combatLog.unshift('🪵 【替死木偶符】咔嚓碎裂，替你挡下必死一劫并恢复 30% 气血！');
    return true;
  }
  return false;
}

function triggerVenomSiphonIfAny(run: RunState, combat: CombatState, poisonDealt: number): void {
  if (poisonDealt <= 0) return;
  const pct = hasRelicHook(run, 'venom-siphon');
  if (pct > 0) {
    healPlayerInCombat(run, combat, Math.min(12, Math.max(1, Math.round((poisonDealt * pct) / 100))));
  }
}

function applyEffectBundle(
  run: RunState,
  combat: CombatState,
  effect: CardEffect,
  rng: SeededRng,
  sourceElement: ElementTag,
  opts: { isCard?: boolean; xValue?: number; enchant?: CardInstance['enchant']; sourceName: string; isEcho?: boolean },
): void {
  const root = getRootById(run.rootId);
  const worldMult = getWorldPowerMultiplier(run.act);
  let damageMultiplier = 1;
  const xVal = opts.xValue ?? 0;

  const triggerSelfSacrificeHooks = (amount: number) => {
    combat.hpSacrificedInCombat += amount;
    run.stats.hpSacrificed += amount;
    if (combat.enemy.trait?.id === 'blood-sacrifice-aura' && combat.enemy.hp > 0) {
      combat.enemy.hp = Math.min(combat.enemy.maxHp, combat.enemy.hp + 16);
      combat.enemy.strength += 2;
      combat.combatLog.unshift('🩸【血海献祭域】感应燃血精气，恢复 16 气血且杀意 +2！');
    }
    if (run.lineage === 'demon') addBlockToPlayer(run, combat, 4);
    if (run.act === 5) addBlockToPlayer(run, combat, 6);
    if (hasSecondaryMethod(run, 'method-plague-demon') && combat.enemy.hp > 0) {
      addPoisonToEnemy(run, combat, 5);
    }
    triggerPhoenixBloodlineIfReady(run, combat);
    if (run.supremeLaw === 'supreme-samsara') {
      if ((combat.samsaraQiTriggerCount ?? 0) < 2) {
        combat.samsaraQiTriggerCount = (combat.samsaraQiTriggerCount ?? 0) + 1;
        combat.qi += 1;
      }
      addBlockToPlayer(run, combat, 8);
      healPlayerInCombat(run, combat, Math.round(5 * worldMult));
    }
    if (hasSecondaryMethod(run, 'method-blood-blade')) {
      combat.swordIntent += 2;
      if (combat.hand.length < HAND_LIMIT) {
        run.uidCounter += 1;
        combat.hand.push({ uid: `gen-${run.uidCounter}`, defId: 'sw-flying', upgraded: run.stage >= 2 });
      }
      combat.combatLog.unshift('《血神经·拔剑篇》触发：剑意 +2，拔出 1 道御剑术！');
    }
  };

  if (!opts.isEcho) {
    if (effect.selfHpCost && effect.selfHpCost > 0) {
      run.hp = Math.max(1, run.hp - effect.selfHpCost);
      triggerSelfSacrificeHooks(effect.selfHpCost);
    }
    if (effect.maxHpCost && effect.maxHpCost > 0) {
      run.maxHp = Math.max(15, run.maxHp - effect.maxHpCost);
      run.hp = Math.min(run.hp, run.maxHp);
      triggerSelfSacrificeHooks(effect.maxHpCost);
    }
  }

  if (effect.exhaustRandomHand && effect.exhaustRandomHand > 0 && combat.hand.length > 0) {
    let exhausted = 0;
    for (let i = 0; i < effect.exhaustRandomHand && combat.hand.length > 0; i++) {
      const rIdx = rng.int(0, combat.hand.length - 1);
      const victim = combat.hand.splice(rIdx, 1)[0];
      combat.exhaustPile.push(victim);
      exhausted += 1;
    }
    onCardsExhausted(run, combat, exhausted, rng);
  }

  const sealToInject: ElementTag = sourceElement !== 'none' ? sourceElement : (effect.extraSeal ?? 'none');
  if (sealToInject !== 'none') {
    const res = previewResonance(combat.seals, sealToInject, Boolean(root.mixedFiveBonus));
    if (res) {
      for (const s of res.consumes) {
        const idx = combat.seals.indexOf(s);
        if (idx >= 0) combat.seals.splice(idx, 1);
      }
      combat.lastResonance = { name: res.name, detail: res.detail, seals: [...res.consumes, sealToInject] };
      run.stats.resonancesTriggered += 1;
      combat.enemy.directHitsTakenThisTurn = (combat.enemy.directHitsTakenThisTurn ?? 0) + 1;
      combat.combatLog.unshift(`✦ 触发【${res.name}】！${res.detail}`);

      if (combat.enemy.trait?.id === 'lotus-charm' && combat.enemy.hp > 0) {
        combat.enemy.block += 20;
        inflictTraitChipDamage(run, combat, 5);
        combat.combatLog.unshift('🌸【忘忧幻花域】迷乱共鸣，震伤你 5 点并替宝花凝结 20 点花盾！');
      }

      if (combat.nextResonanceDouble) {
        combat.nextResonanceDouble = false;
        dealDamageToEnemy(run, combat, Math.round((run.lineage === 'alchemy' ? 28 : 14) * worldMult), true);
      }

      if (res.name.startsWith('五行混元')) {
        combat.seals = [];
        combat.qi += 2;
        drawCards(run, combat, 2, rng);
        dealDamageToEnemy(run, combat, Math.round(14 * worldMult), true);
      } else if (res.name.startsWith('木火相生')) {
        damageMultiplier = 1.5;
        if (combat.enemy.poison > 0) {
          const pd = dealDamageToEnemy(run, combat, combat.enemy.poison, true);
          triggerVenomSiphonIfAny(run, combat, pd);
        }
        if (run.lineage === 'alchemy') {
          addPoisonToEnemy(run, combat, 3);
          healPlayerInCombat(run, combat, Math.round(3 * worldMult));
        }
      } else if (res.name.startsWith('金雷引煞')) {
        dealDamageToEnemy(run, combat, Math.round(10 * worldMult), true);
        combat.swordIntent += 1;
      } else if (res.name.startsWith('厚土孕剑')) {
        addBlockToPlayer(run, combat, 8);
        drawCards(run, combat, 1, rng);
      } else if (res.name.startsWith('寒泉滋荣')) {
        healPlayerInCombat(run, combat, Math.round(6 * worldMult));
        combat.qi += 1;
      } else if (res.name.startsWith('山泽通气')) {
        addBlockToPlayer(run, combat, 7);
        combat.retainBlockThisTurn = true;
      } else if (res.name.startsWith('魔威滔天')) {
        combat.qi += 1;
        dealDamageToEnemy(run, combat, Math.round(10 * worldMult), true);
      }

      if (run.trueSpirit === 'spirit-peacock' && combat.enemy.hp > 0) {
        if ((combat.peacockQiTriggerCount ?? 0) < 1) {
          combat.peacockQiTriggerCount = (combat.peacockQiTriggerCount ?? 0) + 1;
          combat.qi += 1;
        }
        dealDamageToEnemy(run, combat, Math.round(15 * worldMult), true);
        combat.combatLog.unshift('🦚【五色孔雀法相】响应共鸣：轰出五色神光！');
      }

      if (root.mixedFiveBonus) drawCards(run, combat, 1, rng);
      const resAmp = hasRelicHook(run, 'resonance-amp');
      if (resAmp > 0 && combat.enemy.hp > 0) {
        dealDamageToEnemy(run, combat, Math.round(resAmp * worldMult), true);
        addBlockToPlayer(run, combat, 5);
      }
    } else {
      pushSeal(combat, sealToInject);
    }
  }

  if (effect.extraSeal && effect.extraSeal !== sealToInject) {
    pushSeal(combat, effect.extraSeal);
  }

  if (effect.block) {
    const blockAmt = effect.xCost && !effect.damage ? (xVal + 1) * effect.block : effect.block;
    addBlockToPlayer(run, combat, blockAmt);
    if (opts.enchant === 'double-cast' && !effect.damage && !effect.damagePerBlock) {
      addBlockToPlayer(run, combat, Math.round(blockAmt * 0.6));
    }
  }
  if (effect.doubleBlock && combat.block > 0) {
    const capAdd = Math.min(combat.block, Math.round(90 * worldMult));
    combat.block += capAdd;
    combat.combatLog.unshift(`🛡️ 乾坤叠嶂激发：护体罡气倍增 +${capAdd}！`);
  }
  if (effect.retainBlock) combat.retainBlockThisTurn = true;

  let extraDmg = 0;
  if (effect.exhaustCursesInHand) {
    const curses = combat.hand.filter((c) => getCardDef(c.defId).type === 'curse');
    combat.hand = combat.hand.filter((c) => getCardDef(c.defId).type !== 'curse');
    combat.exhaustPile.push(...curses);
    onCardsExhausted(run, combat, curses.length, rng);
    extraDmg += curses.length * (effect.damagePerExhaustedCurse ?? 14);
  }
  if (effect.damagePerExhausted) {
    extraDmg += combat.exhaustPile.length * effect.damagePerExhausted;
  }
  if (effect.damagePerCardPlayed) {
    extraDmg += Math.max(0, combat.cardsPlayedThisTurn - 1) * effect.damagePerCardPlayed;
  }
  if (effect.detonateAllArrays && combat.arrays.length > 0) {
    const count = combat.arrays.length;
    combat.arrays = [];
    extraDmg += count * effect.detonateAllArrays;
    combat.qi += count;
    combat.combatLog.unshift(`💥 引爆 ${count} 座阵盘，返还 ${count} 点真元！`);
  }

  const intentScale = run.supremeLaw === 'supreme-sword' ? 2 : 1;
  let baseDmg = Math.round(((effect.damage ?? 0) + extraDmg) * worldMult);
  if (effect.damagePerBlock) {
    baseDmg += Math.floor(combat.block * effect.damagePerBlock);
  }
  if (effect.consumeSwordIntent && combat.swordIntent > 0) {
    baseDmg += Math.round(combat.swordIntent * (effect.damagePerSwordIntent ?? 6) * intentScale * worldMult);
    combat.swordIntent = 0;
  } else if (!effect.consumeSwordIntent && effect.damagePerSwordIntent && combat.swordIntent > 0) {
    baseDmg += Math.round(combat.swordIntent * effect.damagePerSwordIntent * intentScale * worldMult);
  } else if (baseDmg > 0 && (sourceElement === 'metal' || sourceElement === 'thunder')) {
    baseDmg += Math.round(combat.swordIntent * intentScale * worldMult);
  }
  if (effect.lowHpBonusMult && run.hp <= run.maxHp * 0.5) {
    baseDmg = Math.round(baseDmg * effect.lowHpBonusMult);
  }

  const hits = effect.xCost && effect.xHitsBase !== undefined
    ? xVal + effect.xHitsBase
    : (effect.hits ?? (baseDmg > 0 ? 1 : 0));

  if (baseDmg > 0 && hits > 0) {
    const scaled = Math.round(baseDmg * damageMultiplier);
    let totalDealt = 0;
    for (let h = 0; h < hits; h++) {
      if (combat.enemy.hp <= 0) break;
      totalDealt += dealDamageToEnemy(run, combat, scaled, Boolean(effect.pierce), true, Boolean(effect.aoe));
      if (hasSecondaryMethod(run, 'method-venom-sword') && (sourceElement === 'metal' || sourceElement === 'thunder')) {
        addPoisonToEnemy(run, combat, 2);
      }
    }
    if (opts.enchant === 'double-cast' && combat.enemy.hp > 0) {
      totalDealt += dealDamageToEnemy(run, combat, Math.max(2, Math.round(scaled * 0.6)), Boolean(effect.pierce), true, Boolean(effect.aoe));
    }
    run.stats.maxSingleHit = Math.max(run.stats.maxSingleHit ?? 0, totalDealt);
    combat.combatLog.unshift(`【${opts.sourceName}】造成 ${totalDealt} 点伤害。`);
  }

  if (effect.counterAura) combat.counterAura += Math.round(effect.counterAura * worldMult);
  if (effect.heal && !effect.xPoisonDetonate) {
    healPlayerInCombat(run, combat, Math.round(effect.heal * worldMult));
  }
  if (effect.gainQi) combat.qi += effect.gainQi;
  if (effect.draw) drawCards(run, combat, effect.draw, rng, true);
  if (effect.swordIntent) combat.swordIntent += effect.swordIntent;
  if (effect.doubleSwordIntent && combat.swordIntent > 0) {
    combat.swordIntent = Math.min(40, combat.swordIntent * 2);
    combat.combatLog.unshift(`⚔️ 藏锋出鞘：剑意翻倍暴涨至 ${combat.swordIntent} 层！`);
  }

  if (effect.poison) addPoisonToEnemy(run, combat, effect.poison);
  if (effect.multiplyPoison && combat.enemy.poison > 0) {
    combat.enemy.poison = Math.min(999, Math.round(combat.enemy.poison * effect.multiplyPoison));
    run.stats.maxPoisonApplied = Math.max(run.stats.maxPoisonApplied ?? 0, combat.enemy.poison);
    combat.combatLog.unshift(`🧪 百蛊催毒：敌方丹毒倍增至 ${combat.enemy.poison} 层！`);
  }
  if (effect.xPoisonDetonate) {
    const times = xVal + 1;
    for (let i = 0; i < times && combat.enemy.hp > 0; i++) {
      if (combat.enemy.poison > 0) {
        const pd = dealDamageToEnemy(run, combat, combat.enemy.poison, true);
        triggerVenomSiphonIfAny(run, combat, pd);
      }
      if (effect.heal) healPlayerInCombat(run, combat, Math.round(effect.heal * worldMult));
    }
    combat.combatLog.unshift(`🔥 焚天丹炉连爆 ${times} 转！`);
  } else if (effect.detonatePoison && combat.enemy.poison > 0) {
    for (let i = 0; i < effect.detonatePoison && combat.enemy.hp > 0; i++) {
      const pDmg = dealDamageToEnemy(run, combat, combat.enemy.poison, true);
      triggerVenomSiphonIfAny(run, combat, pDmg);
      combat.combatLog.unshift(`丹毒引爆！造成 ${pDmg} 点剧毒穿甲伤。`);
    }
  }

  if (effect.vulnerable) combat.enemy.vulnerable += effect.vulnerable;
  if (effect.weak) combat.enemy.weak += effect.weak;

  if (effect.arrayPower) {
    const dpt = Math.round((effect.arrayPower.damagePerTurn ?? 0) * worldMult);
    const bpt = Math.round((effect.arrayPower.blockPerTurn ?? 0) * worldMult);
    const ppt = effect.arrayPower.poisonPerTurn ?? 0;
    const existing = combat.arrays.find((a) => a.id === effect.arrayPower!.id);
    if (existing) {
      existing.damagePerTurn += dpt;
      existing.blockPerTurn += bpt;
      existing.poisonPerTurn += ppt;
    } else {
      const maxArrays = hasRelicHook(run, 'array-overclock') > 0 ? 2 : 6;
      if (combat.arrays.length >= maxArrays) {
        combat.arrays.shift();
      }
      combat.arrays.push({
        id: effect.arrayPower.id,
        name: effect.arrayPower.name,
        damagePerTurn: dpt,
        blockPerTurn: bpt,
        poisonPerTurn: ppt,
      });
    }
    if (hasSecondaryMethod(run, 'method-array-sword')) {
      combat.swordIntent += 3;
    }
    combat.combatLog.unshift(`阵成！【${effect.arrayPower.name}】开始运转。`);
  }

  if (effect.addCardsToHand) {
    for (const defId of effect.addCardsToHand) {
      if (combat.hand.length >= HAND_LIMIT) break;
      run.uidCounter += 1;
      combat.hand.push({ uid: `gen-${run.uidCounter}`, defId, upgraded: run.stage >= 2 });
    }
  }
  if (effect.addCurseToHand && !opts.isEcho) {
    for (let i = 0; i < 2; i++) {
      run.uidCounter += 1;
      const curInst: CardInstance = { uid: `curh-${run.uidCounter}`, defId: effect.addCurseToHand, upgraded: false };
      if (tryIncinerateCurse(run, combat, curInst, rng)) {
        drawCards(run, combat, 1, rng);
      } else if (combat.hand.length < HAND_LIMIT) {
        combat.hand.push(curInst);
      } else {
        combat.discardPile.push(curInst);
      }
    }
  }
  if (effect.addCurseToDiscard && !opts.isEcho) {
    run.uidCounter += 1;
    const curInst: CardInstance = { uid: `cur-${run.uidCounter}`, defId: effect.addCurseToDiscard, upgraded: false };
    if (!tryIncinerateCurse(run, combat, curInst, rng)) {
      combat.discardPile.push(curInst);
    }
  }

  if (opts.enchant === 'leech-life') healPlayerInCombat(run, combat, Math.round(4 * worldMult));
  if (opts.enchant === 'toxic-edge') addPoisonToEnemy(run, combat, 4);
  if (opts.enchant === 'innate') drawCards(run, combat, 1, rng);
  if (opts.enchant === 'spirit-surge') combat.qi += 1;
  if (opts.enchant === 'shield-echo') addBlockToPlayer(run, combat, 8);
  if (opts.enchant === 'thunder-mark') {
    if (combat.enemy.hp > 0) dealDamageToEnemy(run, combat, Math.round(6 * worldMult), true);
    pushSeal(combat, 'thunder');
  }

  if (effect.gainMaxHp && combat.enemy.hp <= 0) {
    run.maxHp += effect.gainMaxHp;
    run.hp = Math.min(run.maxHp, run.hp + effect.gainMaxHp);
    combat.combatLog.unshift(`夺元斩杀！最大气血永久 +${effect.gainMaxHp}。`);
  } else if (effect.gainMaxHp && !baseDmg) {
    run.maxHp += effect.gainMaxHp;
    run.hp = Math.min(run.maxHp, run.hp + effect.gainMaxHp);
  }

  if (combat.enemy.hp <= 0 && !opts.isEcho) {
    if (opts.enchant === 'leech-life') {
      run.maxHp += 2;
      run.hp = Math.min(run.maxHp, run.hp + 2);
    }
    if (run.lineage === 'demon') {
      if (combat.enemy.tier !== 'normal') {
        run.maxHp += 2;
      }
      run.hp = Math.min(run.maxHp, run.hp + 5);
    }
    const beads = hasRelicHook(run, 'maxhp-leech-kill');
    if (beads > 0) {
      run.maxHp += beads;
      run.hp = Math.min(run.maxHp, run.hp + beads);
    }
  }

  // v18.0.0 STS2 深度交互：预见（Scry）/ 自选手牌淬炼升阶 / 自选手牌焚牌炼元
  if (!opts.isEcho && !combat.pendingChoice && combat.enemy.hp > 0) {
    if (effect.scry && effect.scry > 0) {
      if (combat.drawPile.length < effect.scry && combat.discardPile.length > 0) {
        combat.drawPile = [...combat.drawPile, ...rng.shuffle(combat.discardPile)];
        combat.discardPile = [];
      }
      const peek = combat.drawPile.slice(0, effect.scry);
      if (peek.length > 0) {
        combat.pendingChoice = {
          kind: 'scry',
          title: `🔮 天机预见 · 窥视牌堆顶 ${peek.length} 张`,
          subtitle: '点击勾选想要弃置的冗余神通，其余将保留在牌堆顶',
          minSelect: 0,
          maxSelect: peek.length,
          cards: peek,
          sourceCardName: opts.sourceName,
        };
      }
    } else if (effect.upgradeHandPick && effect.upgradeHandPick > 0) {
      const cands = combat.hand.filter((c) => !c.upgraded && getCardDef(c.defId).type !== 'curse');
      if (cands.length > 0) {
        combat.pendingChoice = {
          kind: 'upgrade-hand',
          title: '✨ 灵火淬炼 · 自选手牌升阶',
          subtitle: '选择 1 张手牌，本场战斗立即升阶为【+】强化版',
          minSelect: 1,
          maxSelect: Math.min(effect.upgradeHandPick, cands.length),
          cards: cands,
          sourceCardName: opts.sourceName,
        };
      }
    } else if (effect.copyHandPick && effect.copyHandPick > 0 && combat.hand.length > 0 && combat.hand.length < HAND_LIMIT) {
      combat.pendingChoice = {
        kind: 'copy-hand',
        title: '🪞 两仪幻影 · 自选手牌复制',
        subtitle: '任选 1 张手牌，立即复制 1 份完全相同的神通入手牌',
        minSelect: 1,
        maxSelect: Math.min(effect.copyHandPick, combat.hand.length),
        cards: [...combat.hand],
        sourceCardName: opts.sourceName,
      };
    } else if (effect.exhaustHandPick && combat.hand.length > 0) {
      combat.pendingChoice = {
        kind: 'exhaust-hand',
        title: '🔥 焚牌炼元 · 自选手牌消耗',
        subtitle: '任选 1 张手牌焚毁化灰，立即换取真元与补牌收益（可跳过）',
        minSelect: 0,
        maxSelect: 1,
        cards: [...combat.hand],
        sourceCardName: opts.sourceName,
        exhaustBonus: effect.exhaustHandPick,
      };
    }
  }
}

export function playCard(run: RunState, cardUid: string): RunState {
  if (!run.combat || run.combat.outcome !== 'ongoing' || run.combat.turnLocked) return run;
  if (hasRelicHook(run, 'boss-energy-six-cap') > 0 && run.combat.cardsPlayedThisTurn >= 6) return run;
  const nextRun: RunState = structuredClone(run);
  const combat = nextRun.combat!;
  combat.phase2Banner = null;
  const idx = combat.hand.findIndex((c) => c.uid === cardUid);
  if (idx < 0) return run;

  const inst = combat.hand[idx];
  const def = getCardDef(inst.defId);
  const rawEffect = getCardEffect(inst);
  const retainedBonus = inst.retainedBonusDmg ?? 0;
  const effect =
    retainedBonus > 0 && rawEffect.damage
      ? { ...rawEffect, damage: rawEffect.damage + retainedBonus }
      : rawEffect;
  inst.retainedBonusDmg = 0;
  inst.freeThisTurn = false;
  const isX = Boolean(effect.xCost);
  const cost = getCardCost(inst, nextRun);
  if (!isX && combat.qi < cost) return run;

  const rng = new SeededRng(nextRun.combatRngState ?? nextRun.rngState);
  const worldMult = getWorldPowerMultiplier(nextRun.act);
  const xSpent = isX ? combat.qi : 0;
  const spentQi = isX ? xSpent : cost;
  combat.qi = isX ? 0 : combat.qi - cost;
  const prevSpent = combat.qiSpentThisTurn ?? 0;
  combat.qiSpentThisTurn = prevSpent + spentQi;

  combat.hand.splice(idx, 1);
  combat.cardsPlayedThisTurn += 1;
  nextRun.stats.cardsPlayed += 1;
  nextRun.stats.maxCardsInSingleTurn = Math.max(
    nextRun.stats.maxCardsInSingleTurn ?? 0,
    combat.cardsPlayedThisTurn,
  );

  // 吞噬大道：每回合首张 ≥2 费牌返还 2 点仙灵力并吸敌 18 血化盾
  if (nextRun.supremeLaw === 'supreme-devour' && spentQi >= 2 && prevSpent < 2 && combat.enemy.hp > 0) {
    combat.qi += 2;
    dealDamageToEnemy(nextRun, combat, 18, true);
    addBlockToPlayer(nextRun, combat, 18, false);
    combat.combatLog.unshift('🌀【吞噬大道】首张重招吞界：返还 2 点仙灵力并吞噬 18 点敌血化罡！');
  }

  // 0费牌响应辅修《百草御剑真解》
  if (spentQi === 0 && !isX && hasSecondaryMethod(nextRun, 'method-pill-sword') && combat.enemy.hp > 0) {
    combat.swordIntent += 1;
    dealDamageToEnemy(nextRun, combat, Math.round(5 * worldMult), true);
  }

  const fTrait = combat.enemy.trait;
  if ((fTrait?.id === 'anti-skill' || fTrait?.id === 'time-river-lord') && def.type === 'skill') {
    combat.enemy.strength += fTrait.value;
    combat.combatLog.unshift(`【${fTrait.name}】感应运转术式，杀意 +${fTrait.value}！`);
  }
  if ((fTrait?.id === 'sword-guard' || fTrait?.id === 'thunder-temper') && combat.cardsPlayedThisTurn >= 4) {
    combat.enemy.block += fTrait.value;
  }
  if (fTrait?.id === 'heavenly-edict') {
    if (combat.lastPlayedCardType && combat.lastPlayedCardType === def.type) {
      combat.enemy.block += fTrait.value;
      combat.combatLog.unshift(`⚖【天庭律令】连施同系招式，巡察使凝结 ${fTrait.value} 点仙罡！`);
    }
    combat.lastPlayedCardType = def.type;
  }
  if (fTrait?.id === 'spirit-eye-pierce' && def.type === 'defense') {
    combat.enemy.strength += fTrait.value;
    combat.block = Math.max(0, combat.block - 10);
    combat.combatLog.unshift('👁【灵目破防】看破守势，奇摩子杀意提升并震散 10 点护盾！');
  }
  if (fTrait?.id === 'nine-suns-scorch' && spentQi >= 2) {
    inflictTraitChipDamage(nextRun, combat, fTrait.value);
    combat.combatLog.unshift(`☀️【九阳焚仙域】重招引燃九阳真火，灼伤 ${fTrait.value} 点！`);
  }
  if (fTrait?.id === 'static-overload' && (combat.qiSpentThisTurn ?? 0) >= 4 && !combat.staticOverloadTriggeredThisTurn) {
    combat.staticOverloadTriggeredThisTurn = true;
    combat.enemy.block += 18;
    inflictTraitChipDamage(nextRun, combat, 5);
    combat.combatLog.unshift('⚡【狂雷感电】夔牛感电获 18 点雷盾并反劈 5 点雷伤！');
  }
  if (fTrait?.id === 'frost-crystal-domain' && combat.frostQiFrozen && combat.cardsPlayedThisTurn >= 2) {
    combat.frostQiFrozen = false;
    combat.qi += 1;
    combat.combatLog.unshift('❄️ 剑气冲破玄冰！解冻返还 1 点仙灵力！');
  }

  for (const tid of nextRun.treasures) {
    const tDef = TREASURES[tid];
    if (tDef) {
      const cap = getTreasureEffectiveMaxCharge(nextRun, tDef);
      combat.treasureCharges[tid] = Math.min(cap, (combat.treasureCharges[tid] ?? 0) + 1);
    }
  }

  applyEffectBundle(nextRun, combat, effect, rng, def.element, {
    isCard: true,
    xValue: xSpent,
    enchant: inst.enchant,
    sourceName: getCardDisplayName(inst),
  });
  if (nextRun.lineage === 'body' && (effect.block || effect.doubleBlock)) {
    combat.counterAura += 1;
  }
  if (hasSecondaryMethod(nextRun, 'method-iron-body') && def.type === 'defense') {
    combat.block += 3;
    combat.counterAura += 3;
  }

  if (def.type === 'attack') {
    combat.attacksPlayedThisTurn = (combat.attacksPlayedThisTurn ?? 0) + 1;
    const firstAtkBonus = hasRelicHook(nextRun, 'first-atk-bonus');
    if (combat.attacksPlayedThisTurn === 1 && firstAtkBonus > 0 && combat.enemy.hp > 0) {
      const bonusDmg = Math.round(firstAtkBonus * worldMult);
      dealDamageToEnemy(nextRun, combat, bonusDmg, true);
      combat.combatLog.unshift(`⚡ 灵宝锋芒触发：首击追加 ${bonusDmg} 点穿甲真伤！`);
    }
  }

  // 毁灭雷道（supreme-thunder）：每次打出攻击或阵盘引落 20 点穿甲仙雷
  if (nextRun.supremeLaw === 'supreme-thunder' && (def.type === 'attack' || def.type === 'array') && combat.enemy.hp > 0) {
    dealDamageToEnemy(nextRun, combat, 20, true);
    if ((combat.attacksPlayedThisTurn ?? 0) <= 2) combat.enemy.vulnerable += 1;
    combat.combatLog.unshift('⚡【九天都篆雷道】引落 20 点穿甲仙雷！');
  }

  // 摩诃雷海地域天道（act === 6）：每第 4 张牌引落 18 点狂雷并获 6 护罡
  if (nextRun.act === 6 && combat.cardsPlayedThisTurn % 4 === 0 && combat.enemy.hp > 0) {
    dealDamageToEnemy(nextRun, combat, 18, true);
    addBlockToPlayer(nextRun, combat, 6);
    combat.combatLog.unshift('🌩️【摩诃雷海 · 狂雷淬道】轰落 18 点狂雷并凝结雷罡！');
  }

  // 【九霄引雷鼓】（fourth-card-thunder）：每回合第 4 张牌对全体降下 12 点穿甲雷劫！
  const thunderDrumDmg = hasRelicHook(nextRun, 'fourth-card-thunder');
  if (thunderDrumDmg > 0 && combat.cardsPlayedThisTurn === 4 && combat.enemy.hp > 0) {
    dealDamageToEnemy(nextRun, combat, thunderDrumDmg, true, false, true);
    combat.combatLog.unshift(`⚡【九霄引雷鼓】第 4 牌引动天雷，对全体轰出 ${thunderDrumDmg} 点穿甲雷伤！`);
  }

  // 【万宝乾坤连环囊】（fifth-card-echo）：每回合第 5 张牌回 1 真元并追加结算 1 次！
  if (
    hasRelicHook(nextRun, 'fifth-card-echo') > 0 &&
    combat.cardsPlayedThisTurn === 5 &&
    def.type !== 'curse' &&
    combat.enemy.hp > 0
  ) {
    combat.qi += 1;
    combat.combatLog.unshift(`🎒【万宝乾坤连环囊】第 5 牌连环激发：真元 +1 并重演「${getCardDisplayName(inst)}」！`);
    applyEffectBundle(nextRun, combat, effect, rng, def.element, {
      isCard: true,
      xValue: xSpent,
      enchant: inst.enchant,
      sourceName: `乾坤重影·${getCardDisplayName(inst)}`,
      isEcho: true,
    });
  }

  const corruptedSkillExhaust = def.type === 'skill' && hasRelicHook(nextRun, 'corrupt-skills') > 0;

  if (
    nextRun.supremeLaw === 'supreme-time' &&
    combat.turn % 2 === 1 &&
    !combat.firstNonExhaustEchoDone &&
    !def.exhaust &&
    !corruptedSkillExhaust &&
    def.type !== 'array' &&
    def.type !== 'curse' &&
    combat.enemy.hp > 0
  ) {
    combat.firstNonExhaustEchoDone = true;
    combat.combatLog.unshift(`⏳【时间法则 · 光阴重影】重演「${getCardDisplayName(inst)}」！`);
    applyEffectBundle(nextRun, combat, effect, rng, def.element, {
      isCard: true,
      xValue: xSpent,
      enchant: inst.enchant,
      sourceName: `光阴幻影·${getCardDisplayName(inst)}`,
      isEcho: true,
    });
  }

  if (nextRun.lineage === 'sword' && (def.element === 'metal' || def.element === 'thunder')) {
    combat.swordCardsPlayedThisTurn += 1;
    if (combat.swordCardsPlayedThisTurn % 3 === 0) {
      combat.swordIntent += 1;
      addBlockToPlayer(nextRun, combat, 5);
      drawCards(nextRun, combat, 1, rng);
      combat.combatLog.unshift('《青元剑诀》感应：剑意 +1、罡气护体，抽 1 牌！');
    }
  }

  const cascade = hasRelicHook(nextRun, 'sword-cascade');
  if (cascade > 0 && def.type === 'attack' && combat.cardsPlayedThisTurn % 3 === 0 && combat.enemy.hp > 0) {
    const casDmg = Math.round(cascade * worldMult);
    dealDamageToEnemy(nextRun, combat, casDmg, true);
    combat.combatLog.unshift(`天道法则【一剑生万法】降下 ${casDmg} 点穿甲飞剑！`);
  }

  if (def.exhaust || corruptedSkillExhaust || def.type === 'array') {
    combat.exhaustPile.push(inst);
    if (def.exhaust || corruptedSkillExhaust) onCardsExhausted(nextRun, combat, 1, rng);
  } else {
    combat.discardPile.push(inst);
  }

  if (combat.enemy.hp > 0 && fTrait?.id === 'purple-thunder-chain' && combat.cardsPlayedThisTurn === 5) {
    combat.drawLockedThisTurn = true;
    inflictTraitChipDamage(nextRun, combat, 10);
    combat.combatLog.unshift('⛓️【紫霄锁神链】第 5 牌引落 10 点紫雷，本回合额外抽牌已封锁！');
  }
  if (combat.enemy.hp > 0 && fTrait?.id === 'time-stasis' && combat.cardsPlayedThisTurn >= fTrait.value) {
    combat.turnLocked = true;
    combat.combatLog.unshift(`⏳【光阴六限】已满 ${fTrait.value} 张神通，本回合光阴彻底凝滞！`);
  }

  if (combat.enemy.hp <= 0) {
    combat.outcome = 'victory';
    if (combat.enemy.tier === 'tribulation') {
      nextRun.stats.tribulationsSlain = (nextRun.stats.tribulationsSlain ?? 0) + 1;
    }
    combat.combatLog.unshift(`斩落【${combat.enemy.name}】！`);
  }

  combat.combatLog = combat.combatLog.slice(0, 14);
  nextRun.combatRngState = rng.state;
  return nextRun;
}

export function useConsumable(run: RunState, slotIdx: number): RunState {
  if (!run.combat || run.combat.outcome !== 'ongoing') return run;
  const cid = run.consumables[slotIdx];
  const def = cid ? CONSUMABLES[cid] : undefined;
  if (!def || def.passiveRevive) return run;

  const nextRun: RunState = structuredClone(run);
  const combat = nextRun.combat!;
  const rng = new SeededRng(nextRun.combatRngState ?? nextRun.rngState);
  const worldMult = getWorldPowerMultiplier(nextRun.act);
  nextRun.consumables.splice(slotIdx, 1);

  if (combat.enemy.trait?.id === 'celestial-shackle' && !combat.shackleTriggeredThisTurn) {
    combat.shackleTriggeredThisTurn = true;
    inflictTraitChipDamage(nextRun, combat, 12);
    combat.combatLog.unshift('⚖【镇狱禁宝律】动用丹符引落 12 点镇狱雷罚！');
  }

  const pillAmp =
    def.kind === 'pill' && (nextRun.lineage === 'alchemy' || hasRelicHook(nextRun, 'pill-master') > 0)
      ? 1.5
      : 1;

  switch (def.id) {
    case 'con-wind-redraw': {
      combat.discardPile.push(...combat.hand);
      combat.hand = [];
      combat.qi += 1;
      drawCards(nextRun, combat, 5, rng);
      combat.combatLog.unshift('🍃 祭出【神行换影符】：换取 5 张新手牌并回 1 真元！');
      break;
    }
    case 'con-seal-pill': {
      pushSeal(combat, 'wood');
      pushSeal(combat, 'metal');
      combat.nextResonanceDouble = true;
      combat.combatLog.unshift('🔮 服下【五行聚印丹】：注入木/金双印，下次相生威力暴涨！');
      break;
    }
    case 'con-berserk-pill': {
      nextRun.hp = Math.max(1, nextRun.hp - 6);
      nextRun.stats.hpSacrificed += 6;
      triggerPhoenixBloodlineIfReady(nextRun, combat);
      combat.qi += 2;
      combat.damageBoostPct += Math.round(50 * pillAmp);
      combat.combatLog.unshift('🔥 服下【暴血燃魂丹】：燃血 6 点，真元 +2，本回合伤害暴涨！');
      break;
    }
    case 'con-frost-talisman': {
      combat.enemyDmgWeakenPct = 45;
      combat.enemy.weak += 2;
      combat.combatLog.unshift('❄️ 祭出【玄冰敛息符】：敌方本回合伤害降低 45%！');
      break;
    }
    case 'con-heal-pill': {
      const heal = Math.round(22 * pillAmp * worldMult);
      healPlayerInCombat(nextRun, combat, heal);
      combat.hand = combat.hand.filter((c) => getCardDef(c.defId).type !== 'curse');
      combat.combatLog.unshift(`💊 服下【百草回春丹】：恢复 ${heal} 点气血并涤净手牌心魔！`);
      break;
    }
    case 'con-venom-powder': {
      const tox = Math.round(10 * pillAmp);
      addPoisonToEnemy(nextRun, combat, tox);
      if (combat.enemy.poison > 0) {
        const pd = dealDamageToEnemy(nextRun, combat, combat.enemy.poison, true);
        triggerVenomSiphonIfAny(nextRun, combat, pd);
      }
      combat.combatLog.unshift('🧪 撒出【九幽腐骨散】：叠毒并引爆毒伤！');
      break;
    }
    case 'con-sword-pellet': {
      combat.swordIntent += Math.round(3 * pillAmp);
      for (let i = 0; i < 2 && combat.hand.length < HAND_LIMIT; i++) {
        nextRun.uidCounter += 1;
        combat.hand.push({ uid: `gen-${nextRun.uidCounter}`, defId: 'sw-flying', upgraded: true });
      }
      combat.combatLog.unshift('⚔️ 吞吐【太白剑丸】：剑意暴涨并唤出 2 道御剑术+！');
      break;
    }
    case 'con-earth-aegis': {
      addBlockToPlayer(nextRun, combat, 20);
      combat.retainBlockThisTurn = true;
      combat.combatLog.unshift('🛡️ 祭出【戊土金刚符】：获得不灭护体罡气！');
      break;
    }
    case 'con-shatter-spike': {
      combat.enemy.block = 0;
      dealDamageToEnemy(nextRun, combat, Math.round(12 * worldMult), true);
      combat.enemy.vulnerable += 2;
      combat.combatLog.unshift('⚡ 射出【破障碎盾锥】：震碎敌方护盾并造成穿甲重创！');
      break;
    }
  }

  if (combat.enemy.hp <= 0) {
    combat.outcome = 'victory';
    if (combat.enemy.tier === 'tribulation') {
      nextRun.stats.tribulationsSlain = (nextRun.stats.tribulationsSlain ?? 0) + 1;
    }
  }

  nextRun.combatRngState = rng.state;
  return nextRun;
}

export function activateTreasure(run: RunState, treasureId: string): RunState {
  if (!run.combat || run.combat.outcome !== 'ongoing') return run;
  const tDef = TREASURES[treasureId];
  if (!tDef) return run;
  const maxChg = getTreasureEffectiveMaxCharge(run, tDef);
  if ((run.combat.treasureCharges[treasureId] ?? 0) < maxChg) return run;

  const nextRun: RunState = structuredClone(run);
  const combat = nextRun.combat!;
  const rng = new SeededRng(nextRun.combatRngState ?? nextRun.rngState);

  combat.treasureCharges[treasureId] = 0;
  if (combat.enemy.trait?.id === 'celestial-shackle' && !combat.shackleTriggeredThisTurn) {
    combat.shackleTriggeredThisTurn = true;
    inflictTraitChipDamage(nextRun, combat, 12);
    combat.combatLog.unshift('⚖【镇狱禁宝律】祭出法宝引落 12 点镇狱雷罚！');
  }
  const tierMult = 1 + (nextRun.treasureTier ?? 0) * 0.35;
  const scaledEffect: CardEffect = {
    ...tDef.effect,
    damage: tDef.effect.damage ? Math.round(tDef.effect.damage * tierMult) : undefined,
    block: tDef.effect.block ? Math.round(tDef.effect.block * tierMult) : undefined,
    poison: tDef.effect.poison ? Math.round(tDef.effect.poison * tierMult) : undefined,
    heal: tDef.effect.heal ? Math.round(tDef.effect.heal * tierMult) : undefined,
  };
  applyEffectBundle(nextRun, combat, scaledEffect, rng, scaledEffect.extraSeal ?? 'none', {
    sourceName: `法宝·${tDef.name}${(nextRun.treasureTier ?? 0) > 0 ? `+${nextRun.treasureTier}` : ''}`,
  });

  if (nextRun.act === 9) {
    drawCards(nextRun, combat, 1, rng);
    combat.combatLog.unshift('✨【金源仙器共鸣】法宝余韵额外抽取 1 张牌！');
  }

  if (combat.enemy.hp <= 0) {
    combat.outcome = 'victory';
    if (combat.enemy.tier === 'tribulation') {
      nextRun.stats.tribulationsSlain = (nextRun.stats.tribulationsSlain ?? 0) + 1;
    }
    combat.combatLog.unshift(`法宝镇杀【${combat.enemy.name}】！`);
  }

  combat.combatLog = combat.combatLog.slice(0, 14);
  nextRun.combatRngState = rng.state;
  return nextRun;
}

export function endPlayerTurn(run: RunState): RunState {
  if (!run.combat || run.combat.outcome !== 'ongoing') return run;
  const nextRun: RunState = structuredClone(run);
  const combat = nextRun.combat!;
  combat.phase2Banner = null;
  const rng = new SeededRng(nextRun.combatRngState ?? nextRun.rngState);
  const worldMult = getWorldPowerMultiplier(nextRun.act);

  const arrayAmp = 1 + hasRelicHook(nextRun, 'array-echo') / 100;
  const arrayLoops = hasRelicHook(nextRun, 'array-overclock') > 0 ? 2 : 1;
  for (let loop = 0; loop < arrayLoops; loop++) {
    for (const arr of combat.arrays) {
      if (arr.blockPerTurn > 0) addBlockToPlayer(nextRun, combat, Math.round(arr.blockPerTurn * arrayAmp), false);
      if (arr.damagePerTurn > 0 && combat.enemy.hp > 0) {
        dealDamageToEnemy(nextRun, combat, Math.round(arr.damagePerTurn * arrayAmp), false);
      }
      if (arr.poisonPerTurn > 0 && combat.enemy.hp > 0) {
        addPoisonToEnemy(nextRun, combat, Math.round(arr.poisonPerTurn * arrayAmp));
      }
      if (hasSecondaryMethod(nextRun, 'method-thunder-array') && combat.enemy.hp > 0) {
        dealDamageToEnemy(nextRun, combat, Math.round(7 * worldMult), true);
        pushSeal(combat, 'thunder');
      }
      if (hasSecondaryMethod(nextRun, 'method-fortress-alchemy') && combat.enemy.hp > 0) {
        healPlayerInCombat(nextRun, combat, Math.round(3 * worldMult));
        addPoisonToEnemy(nextRun, combat, 3);
      }
    }
  }

  const foeTrait = combat.enemy.trait;
  const unspentQiBeforeEnd = combat.qi;
  if (combat.enemy.hp > 0 && foeTrait?.id === 'forge-heat-wave') {
    inflictTraitChipDamage(nextRun, combat, foeTrait.value);
    combat.enemy.strength += 3;
    combat.combatLog.unshift(`🔥【天工炉火】仙傀喷发熔火热浪灼烧 ${foeTrait.value} 点且杀意 +3！`);
  }
  if (combat.enemy.hp > 0 && foeTrait?.id === 'nine-suns-scorch' && combat.qi > 0) {
    inflictTraitChipDamage(nextRun, combat, foeTrait.value);
    combat.combatLog.unshift(`☀️【九阳焚仙域】残留未用仙灵力引火灼烧 ${foeTrait.value} 点！`);
  }
  if (combat.enemy.hp > 0 && foeTrait?.id === 'pack-howl' && combat.block === 0) {
    combat.enemy.strength += foeTrait.value;
    combat.combatLog.unshift(`🐺【群狼嗜血】见你毫无护盾，狼王杀意 +${foeTrait.value}！`);
  }
  let postResetEnemyBlock = 0;
  if (combat.enemy.hp > 0 && foeTrait?.id === 'soul-parasite') {
    const leftCards = combat.hand.filter((c) => getCardDef(c.defId).type !== 'curse').length;
    if (leftCards > 0) {
      const sHeal = leftCards * 4;
      postResetEnemyBlock += leftCards * 3;
      combat.enemy.hp = Math.min(combat.enemy.maxHp, combat.enemy.hp + sHeal);
      combat.combatLog.unshift(`👻【玄骨附魂】吸摄 ${leftCards} 张残牌灵气，恢复 ${sHeal} 气血并凝魔盾！`);
    }
  }
  if (combat.enemy.hp > 0 && foeTrait?.id === 'twin-heads' && (combat.enemy.directHitsTakenThisTurn ?? 0) < 2) {
    combat.enemy.hp = Math.min(combat.enemy.maxHp, combat.enemy.hp + 10);
    combat.combatLog.unshift('👹【双首同心】受击未满 2 次，古魔双首自愈恢复 10 气血！');
  }
  if (combat.enemy.hp > 0 && foeTrait?.id === 'black-wind-seal' && combat.seals.length > 0) {
    combat.seals.pop();
    combat.combatLog.unshift('🌪️【黑风泯印】跨界黑风吹散了你最右侧的 1 枚灵印！');
  }

  if (combat.enemy.hp > 0 && foeTrait?.id === 'golden-aegis' && combat.enemy.poison > 0) {
    combat.enemy.poison = Math.max(0, combat.enemy.poison - 3);
  }
  if (combat.enemy.hp > 0 && combat.enemy.poison > 0) {
    const pDmg = dealDamageToEnemy(nextRun, combat, combat.enemy.poison, true);
    triggerVenomSiphonIfAny(nextRun, combat, pDmg);
    combat.enemy.poison = Math.max(0, combat.enemy.poison - 1);
    combat.combatLog.unshift(`【丹毒】发作，蚀去敌方 ${pDmg} 点气血。`);
  }

  if (combat.enemy.hp <= 0) {
    combat.outcome = 'victory';
    nextRun.combatRngState = rng.state;
    return nextRun;
  }

  const hadArmorSpikes = foeTrait?.id === 'armor-spikes' && combat.enemy.block > 0;
  combat.enemy.block = postResetEnemyBlock;
  combat.enemy.firstHitTakenThisTurn = false;
  combat.enemy.directHitsTakenThisTurn = 0;
  combat.enemy.hpLostThisTurn = false;
  combat.enemy.phase2WardThisTurn = false;

  if (foeTrait?.id === 'swarm-brood') {
    combat.enemy.hp = Math.min(combat.enemy.maxHp, combat.enemy.hp + 26);
    combat.enemy.block += 22;
    combat.combatLog.unshift('🪲【虫海繁衍】虫母吞吸元气恢复 26 气血并凝结 22 点新生虫甲！');
  }

  const intent = getEnemyCurrentIntent(
    combat.enemy.defId,
    combat.enemy.intentIdx,
    combat.enemy.phase2Triggered,
    nextRun.act,
  );
  if (intent) {
    if (intent.block) combat.enemy.block += intent.block;
    if (intent.strengthGain) combat.enemy.strength += intent.strengthGain;
    if (intent.damage && foeTrait?.id === 'devour-ward' && combat.block > 0) {
      const eaten = Math.ceil(combat.block * (foeTrait.value / 100));
      combat.block = Math.max(0, combat.block - eaten);
      combat.enemy.block += eaten;
      combat.combatLog.unshift(`🪲【噬金吞盾】噬金虫王啃食了你 ${eaten} 点护盾化为虫甲！`);
    }
    if (intent.shredBlockPct && combat.block > 0) {
      const shredded = Math.floor(combat.block * (intent.shredBlockPct / 100));
      if (shredded > 0) {
        combat.block = Math.max(0, combat.block - shredded);
        combat.combatLog.unshift(`⚡「${intent.label}」法则破罡，震散了 ${shredded} 点护体罡气！`);
      }
    }
    if (intent.damage) {
      const hits = intent.hits ?? 1;
      let totalTaken = 0;
      const ascDmgBonus = Math.ceil(nextRun.ascension * 1.4 * worldMult);
      const wavePressureBonus =
        foeTrait?.id === 'celestial-pressure' && combat.enemy.tribulationWave
          ? (combat.enemy.tribulationWave - 1) * 4
          : 0;
      for (let h = 0; h < hits; h++) {
        let incoming = intent.damage + combat.enemy.strength + ascDmgBonus + wavePressureBonus;
        if (hadArmorSpikes) incoming = Math.round(incoming * 1.25);
        if (foeTrait?.id === 'sha-erosion' && (nextRun.shaCorruption ?? 0) >= 50) {
          incoming = Math.round(incoming * 1.2);
        }
        if (combat.enemy.weak > 0) incoming = Math.floor(incoming * 0.75);
        if (combat.enemyDmgWeakenPct > 0) {
          incoming = Math.floor(incoming * (1 - combat.enemyDmgWeakenPct / 100));
        }
        if (combat.vulnerable > 0) incoming = Math.floor(incoming * 1.5);
        incoming = Math.max(1, incoming);

        const blocked = Math.min(combat.block, incoming);
        combat.block -= blocked;
        if (blocked > 0 && hasSecondaryMethod(nextRun, 'method-thorns-poison')) {
          addPoisonToEnemy(nextRun, combat, 5);
        }

        const hpLoss = incoming - blocked;
        if (hpLoss > 0) {
          // 九尾天狐幻相：每战首次遭受直接实伤时完全闪避免伤！
          if (nextRun.trueSpirit === 'spirit-sky-fox' && !combat.foxDodgeUsed) {
            combat.foxDodgeUsed = true;
            combat.enemy.weak += 2;
            combat.enemy.vulnerable += 2;
            drawCards(nextRun, combat, 2, rng);
            combat.combatLog.unshift('🦊【九尾天狐幻相】幻影移形避开致命一击，令敌陷入破绽与虚弱！');
          } else {
            nextRun.hp = Math.max(0, nextRun.hp - hpLoss);
            totalTaken += hpLoss;
            if (nextRun.hp > 0) triggerPhoenixBloodlineIfReady(nextRun, combat);
          }
        }

        if (combat.counterAura > 0 && combat.enemy.hp > 0) {
          dealDamageToEnemy(nextRun, combat, combat.counterAura, true);
        }

        if (nextRun.hp <= 0) {
          tryAutoRevivePlayer(nextRun, combat);
          break;
        }
      }
      if (foeTrait?.id === 'sha-erosion') {
        nextRun.shaCorruption = Math.min(100, (nextRun.shaCorruption ?? 0) + foeTrait.value);
      }
      if (totalTaken > 0 && foeTrait?.id === 'blood-leech' && combat.enemy.hp > 0) {
        combat.enemy.hp = Math.min(combat.enemy.maxHp, combat.enemy.hp + foeTrait.value);
      }
      if (totalTaken === 0 && foeTrait?.id === 'sunder-fang' && combat.enemy.hp > 0) {
        combat.enemy.strength += 3;
        combat.combatLog.unshift('💢【狂战嗜怒】攻势被护盾完封，魔尊暴怒杀意 +3！');
      }
      combat.combatLog.unshift(
        `【${combat.enemy.name}】施展「${intent.label}」${totalTaken > 0 ? `，造成 ${totalTaken} 点实伤！` : '，被你的护体罡气尽数挡下！'}`,
      );
    } else {
      combat.combatLog.unshift(`【${combat.enemy.name}】施展「${intent.label}」。`);
    }
    if (intent.vulnerable) combat.vulnerable += intent.vulnerable;
    if (intent.weak) combat.weak += intent.weak;
    if (intent.addCurse) {
      nextRun.uidCounter += 1;
      const curInst: CardInstance = { uid: `cur-${nextRun.uidCounter}`, defId: intent.addCurse, upgraded: false };
      if (!tryIncinerateCurse(nextRun, combat, curInst, rng)) {
        combat.discardPile.push(curInst);
      }
    }
  }
  if (foeTrait?.id === 'void-turbulence' && combat.turn % 2 === 0 && combat.enemy.hp > 0) {
    nextRun.uidCounter += 1;
    const curInst: CardInstance = { uid: `cur-${nextRun.uidCounter}`, defId: 'curse-whisper', upgraded: false };
    if (!tryIncinerateCurse(nextRun, combat, curInst, rng)) {
      combat.discardPile.push(curInst);
      combat.combatLog.unshift('🌀【空间乱流】界面坍缩卷入 1 张【心魔低语】！');
    }
  }

  // 护法随从回合行动（支持最多 2 名护法随从 + 1 名主敌 = 3 敌协同！）
  combat.pendingChoice = null;
  const activeMinions: Array<{ slot: 'minion' | 'minion2'; m: MinionState }> = [];
  if (combat.minion && combat.minion.hp > 0) activeMinions.push({ slot: 'minion', m: combat.minion });
  if (combat.minion2 && combat.minion2.hp > 0) activeMinions.push({ slot: 'minion2', m: combat.minion2 });
  for (const { slot, m } of activeMinions) {
    if (combat.enemy.hp <= 0 || combat.isSandbox) break;
    if (m.damage > 0) {
      let md = m.damage;
      if (combat.vulnerable > 0) md = Math.floor(md * 1.5);
      if (combat.block >= md) {
        combat.block -= md;
      } else {
        const rem = md - combat.block;
        combat.block = 0;
        nextRun.hp = Math.max(0, nextRun.hp - rem);
      }
      if (combat.counterAura > 0) {
        damageMinion(combat, combat.counterAura, true, slot);
      }
    }
    if (m.healBoss && combat.enemy.hp > 0) {
      combat.enemy.hp = Math.min(combat.enemy.maxHp, combat.enemy.hp + m.healBoss);
    }
    if (m.shieldBoss && combat.enemy.hp > 0) {
      combat.enemy.block += m.shieldBoss;
    }
    if (m.buffBossStr && combat.enemy.hp > 0) {
      combat.enemy.strength += m.buffBossStr;
    }
    if (m.applyVuln) {
      combat.vulnerable += m.applyVuln;
    }
    combat.combatLog.unshift(`👹【护法·${m.name}】协同出手造成 ${m.damage} 伤${m.healBoss ? `并为主敌回血 ${m.healBoss}` : m.shieldBoss ? `并为主敌叠盾 ${m.shieldBoss}` : m.buffBossStr ? `并为主敌+${m.buffBossStr}杀意` : ''}！`);
  }

  if (combat.enemy.hp <= 0) {
    combat.outcome = 'victory';
    combat.combatLog.unshift(`剑罡反震斩杀【${combat.enemy.name}】！`);
    nextRun.combatRngState = rng.state;
    return nextRun;
  }

  if (nextRun.hp <= 0 && !tryAutoRevivePlayer(nextRun, combat)) {
    combat.outcome = 'defeat';
    nextRun.deathCause = `陨落于【${combat.enemy.name}】手下`;
    nextRun.combatRngState = rng.state;
    return nextRun;
  }

  if (combat.enemy.tier === 'tribulation' && combat.enemy.tribulationWave && combat.enemy.tribulationMaxWaves) {
    if (combat.enemy.tribulationWave >= combat.enemy.tribulationMaxWaves) {
      combat.outcome = 'tribulation-survived';
      combat.combatLog.unshift('九霄雷散，仙霞贯顶！你硬生生扛过了全部破境劫雷！');
      nextRun.combatRngState = rng.state;
      return nextRun;
    }
    combat.enemy.tribulationWave += 1;
  }

  // v22.0.0 STS2 机制怪：顺手偷牌（steal-card）与三息自爆（countdown-bomb）
  if (combat.enemy.hp > 0 && !combat.isSandbox) {
    if (combat.enemy.trait?.id === 'steal-card' && !combat.enemy.stolenCard && intent?.damage) {
      const pool = combat.drawPile.length > 0 ? combat.drawPile : combat.discardPile;
      const stealIdx = pool.findIndex((c) => getCardDef(c.defId).type !== 'curse');
      if (stealIdx >= 0) {
        const stolen = pool.splice(stealIdx, 1)[0];
        combat.enemy.stolenCard = stolen;
        combat.combatLog.unshift(`🦝【顺手牵羊】${combat.enemy.name} 偷走了你的【${getCardDisplayName(stolen)}】（破盾或斩杀立即 0 费夺回）！`);
      }
    }
    if (combat.enemy.trait?.id === 'countdown-bomb' && combat.enemy.bombCountdown !== undefined) {
      combat.enemy.bombCountdown -= 1;
      if (combat.enemy.bombCountdown <= 0) {
        const boomDmg = Math.round(combat.enemy.trait.value * worldMult);
        if (combat.block >= boomDmg) {
          combat.block -= boomDmg;
        } else {
          const rem = boomDmg - combat.block;
          combat.block = 0;
          nextRun.hp = Math.max(0, nextRun.hp - rem);
        }
        combat.enemy.hp = 0;
        combat.combatLog.unshift(`💥【三息自爆】${combat.enemy.name} 引爆焚天真火造成 ${boomDmg} 伤并灰飞烟灭！`);
        if (nextRun.hp <= 0 && !tryAutoRevivePlayer(nextRun, combat)) {
          combat.outcome = 'defeat';
          nextRun.deathCause = `陨落于【${combat.enemy.name}】自爆真火`;
          nextRun.combatRngState = rng.state;
          return nextRun;
        }
        combat.outcome = 'victory';
        nextRun.combatRngState = rng.state;
        return nextRun;
      }
    }
  }

  combat.enemy.intentIdx = nextIntentIndex(combat.enemy.defId, combat.enemy.intentIdx, combat.enemy.phase2Triggered);

  const retainedHand: CardInstance[] = [];
  for (const c of combat.hand) {
    const cDef = getCardDef(c.defId);
    c.freeThisTurn = false;
    if (cDef.ethereal) {
      combat.exhaustPile.push(c);
      onCardsExhausted(nextRun, combat, 1, rng);
    } else if (cDef.retain) {
      const cEff = getCardEffect(c);
      if (cEff.retainGrowthDmg) {
        c.retainedBonusDmg = (c.retainedBonusDmg ?? 0) + cEff.retainGrowthDmg;
      }
      retainedHand.push(c);
    } else {
      combat.discardPile.push(c);
    }
  }
  combat.hand = retainedHand;

  combat.turn += 1;
  combat.turnDamageDealt = 0;
  combat.cardsPlayedThisTurn = 0;
  combat.attacksPlayedThisTurn = 0;
  combat.swordCardsPlayedThisTurn = 0;
  combat.phoenixTriggeredThisTurn = false;
  combat.peacockQiTriggerCount = 0;
  combat.samsaraQiTriggerCount = 0;
  combat.deadBranchCountThisTurn = 0;
  combat.qiSpentThisTurn = 0;
  combat.staticOverloadTriggeredThisTurn = false;
  combat.lastPlayedCardType = null;
  combat.drawLockedThisTurn = false;
  combat.turnLocked = false;
  combat.shackleTriggeredThisTurn = false;
  combat.frostQiFrozen = false;
  const blockCarryBonus =
    combat.block >= 15 && hasRelicHook(nextRun, 'block-carry-draw') > 0
      ? hasRelicHook(nextRun, 'block-carry-draw')
      : 0;
  combat.firstNonExhaustEchoDone = false;
  combat.firstExhaustEchoDone = false;
  if (nextRun.act !== 8) {
    combat.damageBoostPct = 0;
  }
  combat.enemyDmgWeakenPct = 0;
  combat.counterAura = Math.floor(combat.counterAura * 0.5);

  const conserveCap = hasRelicHook(nextRun, 'conserve-qi');
  const conservedQi = conserveCap > 0 ? Math.min(conserveCap, unspentQiBeforeEnd) : 0;
  combat.qi = combat.maxQi + conservedQi;

  combat.vulnerable = Math.max(0, combat.vulnerable - 1);
  combat.weak = Math.max(0, combat.weak - 1);
  combat.enemy.vulnerable = Math.max(0, combat.enemy.vulnerable - 1);
  combat.enemy.weak = Math.max(0, combat.enemy.weak - 1);

  // 北寒冥寒地域法则（act === 7）：上回合每留 1 点仙灵力凝结 14 点护罡
  if (nextRun.act === 7 && unspentQiBeforeEnd > 0) {
    addBlockToPlayer(nextRun, combat, unspentQiBeforeEnd * 14, false);
    combat.combatLog.unshift(`❄️【玄冰仙窍】留存仙灵力化为 ${unspentQiBeforeEnd * 14} 点寒晶护罡！`);
  }
  // 凌霄天庭混沌天道（act === 10）：每回合初恢复 8 气血
  if (nextRun.act === 10) {
    healPlayerInCombat(nextRun, combat, 8);
  }

  if (foeTrait?.id === 'frost-crystal-domain') {
    combat.qi = Math.max(1, combat.qi - 1);
    combat.frostQiFrozen = true;
  }

  if (combat.turn >= 4 && combat.turn % 2 === 0 && combat.enemy.tier !== 'normal') {
    const enrage = Math.max(2, Math.round(2 * worldMult));
    combat.enemy.strength += enrage;
    combat.combatLog.unshift(`🔥 久战道威攀升：【${combat.enemy.name}】杀意永久 +${enrage}！`);
  }

  if (!combat.retainBlockThisTurn) {
    const retainHalf = hasRelicHook(nextRun, 'block-retain-half') > 0 || nextRun.trueSpirit === 'spirit-xuanwu';
    if (retainHalf) {
      combat.block = Math.min(Math.round(40 * worldMult), Math.floor(combat.block * 0.5));
    } else if (nextRun.lineage === 'array') {
      combat.block = Math.min(Math.round(9 * worldMult), combat.block);
    } else {
      combat.block = 0;
    }
  } else {
    combat.block = Math.min(Math.round(70 * worldMult), combat.block);
  }
  combat.retainBlockThisTurn = false;

  // 北冥玄武真灵：回合初按当前护罡 30% 震击敌方
  if (nextRun.trueSpirit === 'spirit-xuanwu' && combat.block > 0 && combat.enemy.hp > 0) {
    const xwDmg = Math.max(2, Math.round(combat.block * 0.3));
    dealDamageToEnemy(nextRun, combat, xwDmg, false);
    combat.combatLog.unshift(`🐢【北冥玄武圣甲】护罡震荡轰出 ${xwDmg} 点玄冰冲击！`);
  }
  // 五爪金龙皇血：第 3、5 回合额外元气与护罡
  if (nextRun.trueSpirit === 'spirit-dragon' && (combat.turn === 3 || combat.turn === 5)) {
    combat.qi += 1;
    addBlockToPlayer(nextRun, combat, 12);
    combat.combatLog.unshift('🐉【五爪金龙皇血】龙威勃发：元气 +1，护罡 +12！');
  }
  // 造化大道：每回合初施加 9 丹毒并回 8 血
  if (nextRun.supremeLaw === 'supreme-creation' && combat.enemy.hp > 0) {
    addPoisonToEnemy(nextRun, combat, 9);
    healPlayerInCombat(nextRun, combat, 8);
  }

  const perTurnBlk = Math.min(16, hasRelicHook(nextRun, 'turn-start-block'));
  if (perTurnBlk > 0) addBlockToPlayer(nextRun, combat, perTurnBlk);

  if (foeTrait?.id === 'corpse-miasma' && combat.block === 0) {
    combat.vulnerable += 1;
    combat.combatLog.unshift('☠【阴冥尸毒】回合初无盾护身，尸气入脉令你暴露 1 层破绽！');
  }
  if (foeTrait?.id === 'nether-siphon' && (combat.block > 0 || combat.counterAura > 0)) {
    const dBlk = Math.floor(combat.block * 0.5);
    const dCnt = Math.floor(combat.counterAura * 0.5);
    combat.block -= dBlk;
    combat.counterAura -= dCnt;
    const sHeal = (dBlk + dCnt) * 2;
    if (sHeal > 0) {
      combat.enemy.hp = Math.min(combat.enemy.maxHp, combat.enemy.hp + sHeal);
      combat.combatLog.unshift(`👻【九幽夺魄引】吸摄残余罡气，冥帝恢复 ${sHeal} 点气血！`);
    }
  }
  if (foeTrait?.id === 'abyss-vortex' && combat.turn % 2 === 0) {
    for (const tid of nextRun.treasures) {
      combat.treasureCharges[tid] = Math.max(0, (combat.treasureCharges[tid] ?? 0) - 2);
    }
    combat.combatLog.unshift('🌀【黑洞吞宝】元魇黑洞吞吸法宝灵光，本命法宝充能 -2！');
  }
  if (foeTrait?.id === 'gale-inversion' && combat.turn % 3 === 0) {
    if (combat.arrays.length > 0) {
      const blown = combat.arrays.shift()!;
      combat.combatLog.unshift(`🌪️【扶摇掀阵】鲲鹏飓风掀毁了你的阵盘「${blown.name}」！`);
    } else if (combat.swordIntent > 0) {
      combat.swordIntent = Math.floor(combat.swordIntent * 0.5);
      combat.combatLog.unshift('🌪️【扶摇掀阵】鲲鹏飓风吹散了你一半剑意！');
    }
  }
  if (foeTrait?.id === 'time-river-lord' && combat.turn % 3 === 0) {
    combat.enemy.hp = Math.min(combat.enemy.maxHp, combat.enemy.hp + 180);
    combat.enemy.vulnerable = Math.max(0, combat.enemy.vulnerable - 2);
    combat.enemy.weak = Math.max(0, combat.enemy.weak - 2);
    combat.combatLog.unshift('⏳【万古光阴逆流】古或今倒流自身时间，回溯恢复 180 气血并洗去负面！');
  }

  if (combat.turn % 2 === 0) {
    const evenQi = hasRelicHook(nextRun, 'even-turn-qi');
    if (evenQi > 0) combat.qi += evenQi;

    if (nextRun.stage === 2) {
      combat.qi += 1;
      for (const tid of nextRun.treasures) {
        const tDef = TREASURES[tid];
        if (tDef) {
          const cap = getTreasureEffectiveMaxCharge(nextRun, tDef);
          combat.treasureCharges[tid] = Math.min(cap, (combat.treasureCharges[tid] ?? 0) + 1);
        }
      }
      combat.enemy.block += Math.round(16 * worldMult);
      combat.enemy.strength += 2;
      combat.combatLog.unshift('🌌【灵界元气潮汐】涌动：我方元气 +1、法宝充能 +1，敌方凝结灵障且杀意 +2！');
    }
  }

  if (nextRun.supremeLaw === 'supreme-time' && combat.turn % 3 === 0) {
    combat.enemy.vulnerable += 2;
    combat.enemy.weak += 2;
    combat.combatLog.unshift('⏳【时间法则】光阴迟滞降临：敌方陷入 2 层破绽与虚弱！');
  }

  if (combat.enemy.tier === 'tribulation' || combat.enemy.tier === 'boss') {
    const ward = hasRelicHook(nextRun, 'tribulation-ward');
    if (ward > 0) combat.block += Math.round(ward * worldMult);
  }

  const curseBonus = hasRelicHook(nextRun, 'curse-power');
  if (
    curseBonus > 0 &&
    [...combat.hand, ...combat.drawPile, ...combat.discardPile].some((c) => getCardDef(c.defId).type === 'curse')
  ) {
    combat.qi += curseBonus;
    combat.block += 6;
  }

  // 【不死涅槃羽】（crisis-revive-burst）：每战首次气血跌破 35% 立即回血并叠盾！
  const phoenixHeal = hasRelicHook(nextRun, 'crisis-revive-burst');
  if (
    phoenixHeal > 0 &&
    !combat.phoenixBurstUsed &&
    nextRun.hp > 0 &&
    nextRun.hp <= Math.floor(nextRun.maxHp * 0.35)
  ) {
    combat.phoenixBurstUsed = true;
    healPlayerInCombat(nextRun, combat, phoenixHeal);
    addBlockToPlayer(nextRun, combat, 16, false);
    combat.combatLog.unshift(`🔥【不死涅槃羽】绝境涅槃！恢复 ${phoenixHeal} 气血并凝结 16 点护体罡气！`);
  }

  const drumPenalty = combat.turn >= 4 && hasRelicHook(nextRun, 'opening-tempest') > 0 ? -1 : 0;
  const turnDraw = Math.max(
    3,
    5 +
      (nextRun.supremeLaw === 'supreme-space' ? 1 : 0) +
      (nextRun.mutators?.includes('mut-fast-draw') ? 1 : 0) +
      hasRelicHook(nextRun, 'chaos-eye') +
      blockCarryBonus +
      drumPenalty,
  );
  drawCards(nextRun, combat, turnDraw, rng);
  combat.combatLog = combat.combatLog.slice(0, 14);
  nextRun.combatRngState = rng.state;
  nextRun.turnSnapshot = captureTurnSnapshot(nextRun);
  return nextRun;
}

export function getEnemyCurrentIntent(
  enemyDefId: string,
  intentIdx: number,
  phase2Triggered?: boolean,
  actOverride?: ActNumber,
): EnemyIntent | null {
  const def = ENEMIES[enemyDefId];
  if (!def) return null;
  const list = phase2Triggered && def.phase2 ? def.phase2.intents : def.intents;
  if (list.length === 0) return null;
  const raw = list[intentIdx % list.length];
  const act = actOverride ?? def.act;
  const { intentFactor, hpFactor } = getParallelScrollFactors(act, 4);
  return {
    ...raw,
    damage: raw.damage ? Math.max(4, Math.round(raw.damage * intentFactor)) : undefined,
    block: raw.block ? Math.max(5, Math.round(raw.block * hpFactor)) : undefined,
    strengthGain: raw.strengthGain ? Math.max(1, Math.round(raw.strengthGain * intentFactor)) : undefined,
  };
}

function nextIntentIndex(enemyDefId: string, intentIdx: number, phase2Triggered?: boolean): number {
  const def = ENEMIES[enemyDefId];
  if (!def) return 0;
  const list = phase2Triggered && def.phase2 ? def.phase2.intents : def.intents;
  if (list.length === 0) return 0;
  return (intentIdx + 1) % list.length;
}

export interface CardDamagePreview {
  totalDamage: number;
  hits: number;
  willBreakShield: boolean;
  willKill: boolean;
}

/** 战中牌佬实时伤害 / 破盾 / 斩杀预演（纯函数，无副作用，支持三目标各自独立血条预扣） */
export function previewCardDamage(
  run: RunState,
  inst: CardInstance,
  targetOverride?: CombatTargetId,
): CardDamagePreview | null {
  const combat = run.combat;
  if (!combat || combat.outcome !== 'ongoing') return null;
  const def = getCardDef(inst.defId);
  const eff = getCardEffect(inst);
  const worldMult = getWorldPowerMultiplier(run.act);
  const root = getRootById(run.rootId);
  const enemy = combat.enemy;
  const resolvedTarget = targetOverride ?? combat.targetMode ?? 'boss';
  const targetMinion =
    resolvedTarget === 'minion'
      ? combat.minion
      : resolvedTarget === 'minion2'
        ? combat.minion2
        : null;
  const aimMinion = Boolean(!eff.aoe && targetMinion && targetMinion.hp > 0);

  let baseDmg = 0;
  let hits = eff.hits ?? 1;
  if (eff.xCost) {
    const x = Math.max(0, combat.qi);
    if (eff.damage) {
      baseDmg = Math.round(eff.damage * worldMult);
      hits = Math.max(1, x + (eff.xHitsBase ?? 0));
    }
  } else {
    if (eff.damage) baseDmg += Math.round((eff.damage + (inst.retainedBonusDmg ?? 0)) * worldMult);
    if (eff.damagePerBlock) baseDmg += Math.round(combat.block * eff.damagePerBlock);
    if (eff.damagePerSwordIntent) baseDmg += Math.round(combat.swordIntent * eff.damagePerSwordIntent * worldMult);
    if (eff.damagePerCardPlayed) baseDmg += Math.round(combat.cardsPlayedThisTurn * eff.damagePerCardPlayed * worldMult);
    if (eff.detonateAllArrays && combat.arrays.length > 0) {
      baseDmg += Math.round(combat.arrays.length * eff.detonateAllArrays * worldMult);
    }
    if (eff.detonatePoison && enemy.poison > 0) baseDmg += Math.round(enemy.poison * eff.detonatePoison);
  }
  if (baseDmg <= 0) return null;

  let perHit = baseDmg;
  if (def.type === 'attack' || def.type === 'forbidden') {
    perHit += combat.swordIntent;
  }
  if (eff.lowHpBonusMult && run.hp <= run.maxHp * 0.5) {
    perHit = Math.round(perHit * eff.lowHpBonusMult);
  }
  const boostPct =
    combat.damageBoostPct +
    (run.trueSpirit === 'spirit-roc' ? 20 : 0) +
    (run.supremeLaw === 'supreme-sword' && def.type === 'attack' ? 25 : 0) +
    (root.elements.includes(def.element as never) ? 10 : 0);
  perHit = Math.round(perHit * (1 + boostPct / 100));
  if (combat.weak > 0) perHit = Math.floor(perHit * 0.75);
  if (!aimMinion && enemy.vulnerable > 0) perHit = Math.floor(perHit * 1.5);
  if (!aimMinion && enemy.phase2WardThisTurn) perHit = Math.max(1, Math.floor(perHit * 0.5));
  if (inst.enchant === 'double-cast') hits *= 2;
  if (run.supremeLaw === 'supreme-time' && !combat.firstNonExhaustEchoDone && !def.exhaust) {
    hits *= 2;
  }

  const totalDamage = Math.max(1, perHit) * Math.max(1, hits);
  const tBlock = aimMinion ? targetMinion!.block : enemy.block;
  const tHp = aimMinion ? targetMinion!.hp : enemy.hp;
  const willBreakShield = !eff.pierce && tBlock > 0 && totalDamage >= tBlock;
  const hpDmg = eff.pierce ? totalDamage : Math.max(0, totalDamage - tBlock);
  const willKill =
    hpDmg >= tHp &&
    (aimMinion || !(enemy.tier === 'boss' && !enemy.phase2Triggered && ENEMIES[enemy.defId]?.phase2));

  return { totalDamage, hits: Math.max(1, hits), willBreakShield, willKill };
}

/** v34.0.0 悬停出牌护盾预演：精准计算打出此牌预计获得的护体罡气（含界域倍率、附魔、双发与虚弱/破盾修正） */
export function previewCardBlock(run: RunState, inst: CardInstance): number {
  const combat = run.combat;
  if (!combat || combat.outcome !== 'ongoing') return 0;
  const def = getCardDef(inst.defId);
  const eff = getCardEffect(inst);
  const worldMult = getWorldPowerMultiplier(run.act);
  let baseBlock = 0;
  if (eff.xCost) {
    const x = Math.max(0, combat.qi);
    if (eff.block) baseBlock += Math.round(eff.block * worldMult * Math.max(1, x));
  } else {
    if (eff.block) baseBlock += Math.round(eff.block * worldMult);
  }
  if (eff.doubleBlock) baseBlock += combat.block;
  if (baseBlock <= 0) return 0;

  let mult = 1;
  if (inst.enchant === 'double-cast') mult *= 2;
  if (run.supremeLaw === 'supreme-time' && !combat.firstNonExhaustEchoDone && !def.exhaust) mult *= 2;
  let total = Math.round(baseBlock * mult);
  if (combat.enemy.trait?.id === 'styx-rot') total = Math.max(1, Math.round(total * 0.8));
  return total;
}
