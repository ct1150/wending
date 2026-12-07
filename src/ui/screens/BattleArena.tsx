import { useEffect, useRef, useState } from 'preact/hooks';
import {
  ALL_SEAL_RECIPES,
  describeStatusTag,
  extractCardGlossary,
} from '../../content/glossary';
import { getRootById, getWorldByAct, LINEAGES, WORLD_INFO } from '../../content/lineages';
import { getEnemyBark } from '../../content/story';
import { ENCHANTS, RELICS, TREASURES } from '../../content/treasures';
import {
  getCardCost,
  getCardDef,
  getCardDisplayName,
  getCardEffect,
  getDynamicCardDescription,
  getEnemyCurrentIntent,
  getTreasureEffectiveMaxCharge,
  previewCardBlock,
  previewCardDamage,
  previewResonance,
  SEAL_LABELS,
} from '../../core/combat-engine';
import type { CombatTargetId, ElementTag, RunState } from '../../core/types';
import { getArenaStageBackdrop } from '../components/ArenaBackdrops';
import {
  BattleParticleCanvas,
  type ParticleBurstSignal,
  type ProjectileSignal,
} from '../components/BattleParticleCanvas';
import { CardView, ELEMENT_COLORS } from '../components/CardView';
import { IntentIcon, resolveIntentKind } from '../components/IntentIcons';
import { EnemyPortrait, MinionSprite, PlayerPortrait } from '../components/Portraits';
import { getVisualPrefs, sfx } from '../sfx';

const TIP_SEEN_KEY = 'baishi-wending-tip-v92';

interface FloatText {
  id: number;
  side: 'player' | 'enemy';
  text: string;
  tone: 'dmg' | 'crit' | 'shield' | 'shield-break' | 'heal' | 'poison' | 'life';
}

interface ActiveVfx {
  id: number;
  kind:
    | 'slash'
    | 'thunder'
    | 'fire'
    | 'water'
    | 'earth'
    | 'poison'
    | 'shield'
    | 'sha'
    | 'enemy-hit'
    | 'shatter'
    | 'power-absorb'
    | 'exhaust-ash';
  xPct?: number;
  yPct?: number;
}

interface ActiveTip {
  title: string;
  body: string;
  recipes?: typeof ALL_SEAL_RECIPES;
}

interface BattleArenaProps {
  run: RunState;
  fastPlay?: boolean;
  onPlayCard: (cardUid: string, target?: CombatTargetId) => void;
  onActivateTreasure: (treasureId: string) => void;
  onEndTurn: () => void;
  onRewindTurn?: () => void;
  onSwitchTarget?: (target: CombatTargetId) => void;
  onResolveChoice?: (selectedUids: string[]) => void;
  onClaimVictory: () => void;
  onAcceptDefeat: () => void;
}

export function BattleArena({
  run,
  fastPlay,
  onPlayCard,
  onActivateTreasure,
  onEndTurn,
  onRewindTurn,
  onSwitchTarget,
  onResolveChoice,
  onClaimVictory,
  onAcceptDefeat,
}: BattleArenaProps) {
  const combat = run.combat!;
  const enemy = combat.enemy;
  const root = getRootById(run.rootId);
  const lineage = LINEAGES[run.lineage];
  const worldId = getWorldByAct(run.act);
  const worldEnergyName = WORLD_INFO[worldId].energyName;
  const intent = getEnemyCurrentIntent(enemy.defId, enemy.intentIdx, enemy.phase2Triggered, run.act);

  const playerHpPct = Math.max(0, Math.min(100, Math.round((run.hp / run.maxHp) * 100)));
  const enemyHpPct = Math.max(0, Math.min(100, Math.round((enemy.hp / enemy.maxHp) * 100)));

  const [playerAnim, setPlayerAnim] = useState<'idle' | 'lunge' | 'hurt' | 'shield'>('idle');
  const [enemyAnim, setEnemyAnim] = useState<'idle' | 'hit' | 'lunge'>('idle');
  const [stageShake, setStageShake] = useState(false);
  const [hitStop, setHitStop] = useState(false);
  const [impactTier, setImpactTier] = useState<'none' | 'medium' | 'large'>('none');
  const hitStopIdRef = useRef(0);
  const [playerHitFlash, setPlayerHitFlash] = useState(false);
  const [enemyHitFlash, setEnemyHitFlash] = useState(false);
  const [playerGhostPct, setPlayerGhostPct] = useState(playerHpPct);
  const [enemyGhostPct, setEnemyGhostPct] = useState(enemyHpPct);
  const [particleBurst, setParticleBurst] = useState<ParticleBurstSignal | null>(null);
  const [projectileSignal, setProjectileSignal] = useState<ProjectileSignal | null>(null);
  const [phase2Cutscene, setPhase2Cutscene] = useState<string | null>(null);
  const [bossIntroVisible, setBossIntroVisible] = useState(false);
  const [enemyBark, setEnemyBark] = useState<string | null>(null);
  const [vfx, setVfx] = useState<ActiveVfx | null>(null);
  const [resonanceBanner, setResonanceBanner] = useState<string | null>(null);
  const [floats, setFloats] = useState<FloatText[]>([]);
  const [enemyTurnBusy, setEnemyTurnBusy] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [inspectPile, setInspectPile] = useState<'draw' | 'discard' | 'exhaust' | null>(null);
  const [turnBanner, setTurnBanner] = useState<string | null>(null);
  const [deckFlight, setDeckFlight] = useState<{ id: number; dir: 'draw' | 'discard'; count: number } | null>(null);
  const deckFlightIdRef = useRef(0);
  const [dragPlay, setDragPlay] = useState<{
    uid: string;
    isTargeted: boolean;
    startX: number;
    startY: number;
    curX: number;
    curY: number;
    hoverTarget: CombatTargetId | null;
  } | null>(null);
  const [hoveredCardIdx, setHoveredCardIdx] = useState<number | null>(null);
  const [flyingCard, setFlyingCard] = useState<{
    id: number;
    name: string;
    kind: 'discard' | 'exhaust' | 'power';
    startX: number;
    startY: number;
  } | null>(null);
  const [projectile, setProjectile] = useState<{
    id: number;
    element: ElementTag;
  } | null>(null);
  const [ultimateCutIn, setUltimateCutIn] = useState<{
    id: number;
    name: string;
    subtitle: string;
  } | null>(null);
  const [choicePicked, setChoicePicked] = useState<string[]>([]);
  const cardNodeMapRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const bossHitRef = useRef<HTMLDivElement | null>(null);
  const minionHitRef = useRef<HTMLButtonElement | null>(null);
  const minion2HitRef = useRef<HTMLButtonElement | null>(null);
  const pointerDownRef = useRef<{ uid: string; isTargeted: boolean; startX: number; startY: number; playable: boolean } | null>(null);
  const suppressNextClickRef = useRef(false);
  const visualPrefs = getVisualPrefs();
  const [selectedCardUid, setSelectedCardUid] = useState<string | null>(null);
  const [activeTip, setActiveTip] = useState<ActiveTip | null>(null);
  const [showOnboardTip, setShowOnboardTip] = useState<boolean>(() => {
    try {
      return localStorage.getItem(TIP_SEEN_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const vfxIdRef = useRef(1);
  const seenBossIntroRef = useRef<string | null>(null);
  const prevStatsRef = useRef({
    enemyId: enemy.defId,
    turn: combat.turn,
    pHp: run.hp,
    pBlock: combat.block,
    eHp: enemy.hp,
    eBlock: enemy.block,
    ePoison: enemy.poison,
  });

  const pushFloat = (side: 'player' | 'enemy', text: string, tone: FloatText['tone']) => {
    const id = ++vfxIdRef.current;
    setFloats((prev) => [...prev.slice(-7), { id, side, text, tone }]);
    setTimeout(() => {
      setFloats((prev) => prev.filter((f) => f.id !== id));
    }, 980);
  };

  const emitBurst = (
    side: ParticleBurstSignal['side'],
    element: ParticleBurstSignal['element'],
    intensity = 1,
  ) => {
    setParticleBurst({ id: ++vfxIdRef.current, side, element, intensity });
  };

  const emitProjectile = (
    from: 'player' | 'enemy',
    to: 'player' | 'enemy',
    element: ProjectileSignal['element'],
    style: ProjectileSignal['style'],
    count = 1,
  ) => {
    setProjectileSignal({ id: ++vfxIdRef.current, from, to, element, style, count });
  };

  useEffect(() => {
    if (combat.outcome !== 'ongoing') {
      setSelectedCardUid(null);
      setActiveTip(null);
    }
  }, [combat.outcome]);

  // 镇关首领 / 狂暴护道强敌 水墨金印登场横幅（不阻挡点击交互）
  useEffect(() => {
    const key = `${run.act}-${enemy.defId}-${combat.nodeType}`;
    const isBossOrFury = combat.nodeType === 'boss' || combat.nodeType === 'fury-elite';
    if (
      isBossOrFury &&
      combat.turn === 1 &&
      combat.cardsPlayedThisTurn === 0 &&
      seenBossIntroRef.current !== key
    ) {
      seenBossIntroRef.current = key;
      setBossIntroVisible(true);
      emitBurst('enemy', 'gold-surge', 1.25);
      const t = setTimeout(() => setBossIntroVisible(false), 1400);
      return () => clearTimeout(t);
    }
  }, [run.act, enemy.defId, combat.nodeType, combat.turn, combat.cardsPlayedThisTurn]);

  // 3A 残影缓降血条（我方）
  useEffect(() => {
    if (playerHpPct >= playerGhostPct) {
      setPlayerGhostPct(playerHpPct);
      return;
    }
    const t = setTimeout(() => setPlayerGhostPct(playerHpPct), 185);
    return () => clearTimeout(t);
  }, [playerHpPct]);

  // 3A 残影缓降血条（敌方）
  useEffect(() => {
    if (enemyHpPct >= enemyGhostPct) {
      setEnemyGhostPct(enemyHpPct);
      return;
    }
    const t = setTimeout(() => setEnemyGhostPct(enemyHpPct), 185);
    return () => clearTimeout(t);
  }, [enemyHpPct, enemy.defId]);

  // 实时精准数值差值飘字 + 破盾迸射 + 重击顿帧白闪
  useEffect(() => {
    const prev = prevStatsRef.current;
    prevStatsRef.current = {
      enemyId: enemy.defId,
      turn: combat.turn,
      pHp: run.hp,
      pBlock: combat.block,
      eHp: enemy.hp,
      eBlock: enemy.block,
      ePoison: enemy.poison,
    };
    if (prev.enemyId !== enemy.defId) {
      setEnemyGhostPct(enemyHpPct);
      return;
    }

    // game-feel Pattern 2: 重叠安全的分级打击顿帧与 Trauma 冲击镜头
    const triggerImpact = (tier: 'medium' | 'large') => {
      const id = ++hitStopIdRef.current;
      const stopMs = tier === 'large' ? 88 : 42;
      const shakeMs = tier === 'large' ? 300 : 190;
      setHitStop(true);
      setStageShake(true);
      setImpactTier(tier);
      setTimeout(() => {
        if (hitStopIdRef.current === id) setHitStop(false);
      }, stopMs);
      setTimeout(() => {
        if (hitStopIdRef.current === id) {
          setStageShake(false);
          setImpactTier('none');
        }
      }, shakeMs);
    };

    // 敌方血盾毒结算飘字
    const eHpDrop = prev.eHp - enemy.hp;
    const eBlkDrop = prev.eBlock - enemy.block;
    const shieldBroken = prev.eBlock > 0 && enemy.block === 0 && (eBlkDrop > 0 || eHpDrop > 0) && prev.turn === combat.turn;
    if (shieldBroken) {
      pushFloat('enemy', '💎 破盾！', 'shield-break');
      sfx.shieldShatter();
      triggerVfx('shatter');
      emitBurst('enemy', 'shield-break', 1.35);
      triggerImpact('large');
    }
    if (eHpDrop > 0) {
      const isCrit = eHpDrop >= 26;
      pushFloat('enemy', isCrit ? `💥 -${eHpDrop}!` : `-${eHpDrop}`, isCrit ? 'crit' : 'dmg');
      setEnemyHitFlash(true);
      setTimeout(() => setEnemyHitFlash(false), isCrit ? 170 : 115);
      triggerImpact(isCrit ? 'large' : 'medium');
    } else if (eBlkDrop > 0 && !shieldBroken && prev.turn === combat.turn) {
      pushFloat('enemy', `🛡 -${eBlkDrop}`, 'shield');
    }
    if (enemy.block > prev.eBlock) {
      pushFloat('enemy', `🛡 +${enemy.block - prev.eBlock}`, 'shield');
    }
    if (enemy.poison > prev.ePoison) {
      pushFloat('enemy', `☠ +${enemy.poison - prev.ePoison}毒`, 'poison');
    }
    if (enemy.hp > prev.eHp) {
      pushFloat('enemy', `💚 +${enemy.hp - prev.eHp}`, 'heal');
    }

    // 我方血盾结算飘字
    const pHpDrop = prev.pHp - run.hp;
    const pBlkDrop = prev.pBlock - combat.block;
    if (pHpDrop > 0) {
      const heavy = pHpDrop >= 24;
      pushFloat('player', heavy ? `💥 -${pHpDrop}!` : `-${pHpDrop}`, heavy ? 'crit' : 'dmg');
      setPlayerHitFlash(true);
      setTimeout(() => setPlayerHitFlash(false), 145);
      emitBurst('player', 'sha', heavy ? 1.25 : 0.9);
    } else if (pBlkDrop > 0 && prev.turn !== combat.turn && intent?.damage) {
      pushFloat('player', `🛡 格挡 -${pBlkDrop}`, 'shield');
      emitBurst('player', 'water', 0.9);
    }
    if (run.hp > prev.pHp) {
      pushFloat('player', `💚 +${run.hp - prev.pHp}`, 'heal');
    }
    if (combat.block > prev.pBlock) {
      pushFloat('player', `🛡 +${combat.block - prev.pBlock}`, 'shield');
    }
  }, [enemy.defId, run.hp, combat.block, enemy.hp, enemy.block, enemy.poison, combat.turn]);

  useEffect(() => {
    setChoicePicked([]);
  }, [combat.pendingChoice?.kind, combat.pendingChoice?.sourceCardName, combat.turn]);

  useEffect(() => {
    if (combat.outcome !== 'ongoing') return;
    setTurnBanner(`第 ${combat.turn} 回合 · 你的回合`);
    const t = setTimeout(() => setTurnBanner(null), 1050);
    const fid = ++deckFlightIdRef.current;
    setDeckFlight({ id: fid, dir: 'draw', count: Math.max(3, Math.min(5, combat.hand.length)) });
    const ft = setTimeout(() => setDeckFlight((cur) => (cur?.id === fid ? null : cur)), 560);
    if (combat.turn > 1) {
      sfx.cardDraw(4);
    }
    return () => {
      clearTimeout(t);
      clearTimeout(ft);
    };
  }, [combat.turn, enemy.defId]);

  useEffect(() => {
    const line = getEnemyBark(enemy.defId, enemy.tier, 'intro', run.lineage);
    if (!line) {
      setEnemyBark(null);
      return;
    }
    setEnemyBark(line);
    const t = setTimeout(() => setEnemyBark((cur) => (cur === line ? null : cur)), 4600);
    return () => clearTimeout(t);
  }, [enemy.defId, enemy.tier, run.lineage]);

  useEffect(() => {
    if (combat.outcome === 'victory' || combat.outcome === 'tribulation-survived') {
      const line = getEnemyBark(enemy.defId, enemy.tier, 'defeat', run.lineage);
      if (line) setEnemyBark(line);
    }
  }, [combat.outcome, enemy.defId, enemy.tier, run.lineage]);

  useEffect(() => {
    if (combat.phase2Banner) {
      sfx.phase2Roar();
      emitBurst('enemy', 'gold-surge', 1.6);
      setPhase2Cutscene(combat.phase2Banner);
      setResonanceBanner(combat.phase2Banner);
      const p2Bark = getEnemyBark(enemy.defId, enemy.tier, 'phase2', run.lineage);
      if (p2Bark) setEnemyBark(p2Bark);
      setStageShake(true);
      const t1 = setTimeout(() => setStageShake(false), 380);
      const t2 = setTimeout(() => setResonanceBanner(null), 1550);
      const t3 = setTimeout(() => setEnemyBark((cur) => (cur === p2Bark ? null : cur)), 4600);
      const t4 = setTimeout(() => setPhase2Cutscene(null), 960);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
      };
    }
  }, [combat.phase2Banner]);

  const dismissOnboardTip = () => {
    setShowOnboardTip(false);
    try {
      localStorage.setItem(TIP_SEEN_KEY, '1');
    } catch {}
  };

  const openTip = (tip: ActiveTip) => {
    sfx.click();
    setSelectedCardUid(null);
    setActiveTip(tip);
  };

  const worldMult = WORLD_INFO[worldId].powerMult;
  const waveBonus =
    enemy.trait?.id === 'celestial-pressure' && enemy.tribulationWave
      ? (enemy.tribulationWave - 1) * 4
      : 0;
  const armorSpikeMult = enemy.trait?.id === 'armor-spikes' && enemy.block > 0 ? 1.25 : 1;
  const shaErodeMult = enemy.trait?.id === 'sha-erosion' && (run.shaCorruption ?? 0) >= 50 ? 1.2 : 1;
  const intentDamage = intent?.damage
    ? Math.max(
        1,
        Math.floor(
          Math.round(
            (intent.damage + enemy.strength + Math.ceil(run.ascension * 1.4 * worldMult) + waveBonus) *
              armorSpikeMult *
              shaErodeMult,
          ) *
            (enemy.weak > 0 ? 0.75 : 1) *
            (combat.enemyDmgWeakenPct > 0 ? 1 - combat.enemyDmgWeakenPct / 100 : 1) *
            (combat.vulnerable > 0 ? 1.5 : 1),
        ),
      )
    : 0;

  // v33.0.0 STS2 级本回合总来袭伤害与护盾/致死实时预判
  const totalIncomingDmg =
    (enemy.hp > 0 && intentDamage > 0 ? intentDamage * (intent?.hits ?? 1) : 0) +
    (combat.minion && combat.minion.hp > 0 ? combat.minion.damage : 0) +
    (combat.minion2 && combat.minion2.hp > 0 ? combat.minion2.damage : 0);
  const netIncomingDmg = Math.max(0, totalIncomingDmg - combat.block);

  const arenaRef = useRef<HTMLElement | null>(null);
  const triggerVfx = (kind: ActiveVfx['kind'], side?: 'player' | 'enemy') => {
    const id = ++vfxIdRef.current;
    let xPct: number | undefined;
    let yPct: number | undefined;
    const arenaEl = arenaRef.current;
    if (arenaEl) {
      const ar = arenaEl.getBoundingClientRect();
      if (ar.width > 0 && ar.height > 0) {
        const isPlayerHit = side === 'player' || kind === 'shield' || kind === 'enemy-hit' || kind === 'power-absorb';
        if (isPlayerHit) {
          xPct = 24;
          yPct = 48;
        } else {
          const targetEl =
            combat.targetMode === 'minion' && minionHitRef.current
              ? minionHitRef.current
              : combat.targetMode === 'minion2' && minion2HitRef.current
                ? minion2HitRef.current
                : bossHitRef.current;
          if (targetEl) {
            const tr = targetEl.getBoundingClientRect();
            xPct = Math.max(15, Math.min(88, ((tr.left + tr.width * 0.5 - ar.left) / ar.width) * 100));
            yPct = Math.max(18, Math.min(78, ((tr.top + tr.height * 0.45 - ar.top) / ar.height) * 100));
          } else {
            xPct = 76;
            yPct = 46;
          }
        }
      }
    }
    setVfx({ id, kind, xPct, yPct });
    setTimeout(() => {
      setVfx((prev) => (prev?.id === id ? null : prev));
    }, 520);
  };

  const triggerEffectVisuals = (
    element: ElementTag,
    isAttack: boolean,
    isDefense: boolean,
    isPoison: boolean,
    resName: string | null,
    hpBurnText?: string,
    skipBaseSfx = false,
  ) => {
    if (!skipBaseSfx) {
      sfx.playElemental(element, isAttack, isDefense, isPoison);
    }
    if (resName) {
      sfx.resonance();
      emitBurst('center', 'gold-surge', 1.4);
      setResonanceBanner(resName);
      setStageShake(true);
      setTimeout(() => setStageShake(false), 300);
      setTimeout(() => setResonanceBanner(null), 1100);
    }

    if (hpBurnText) pushFloat('player', hpBurnText, 'life');

    if (isAttack || isPoison) {
      setPlayerAnim('lunge');
      setEnemyAnim('hit');
      const projEl = isPoison && element === 'none' ? 'wood' : element;
      const projStyle: ProjectileSignal['style'] =
        element === 'thunder' ? 'bolt' : element === 'metal' || run.lineage === 'sword' ? 'sword' : 'orb';
      emitProjectile('player', 'enemy', projEl, projStyle, resName ? 3 : 1);
      emitBurst('enemy', projEl, resName ? 1.35 : 1.05);
      setTimeout(() => setPlayerAnim('idle'), 260);
      setTimeout(() => setEnemyAnim('idle'), 300);
      if (element === 'thunder') {
        triggerVfx('thunder');
        setStageShake(true);
        setTimeout(() => setStageShake(false), 240);
      } else if (element === 'sha') {
        triggerVfx('sha');
      } else if (isPoison || element === 'wood') {
        triggerVfx('poison');
      } else if (element === 'fire') {
        triggerVfx('fire');
      } else if (element === 'water') {
        triggerVfx('water');
      } else if (element === 'earth') {
        triggerVfx('earth');
        setStageShake(true);
        setTimeout(() => setStageShake(false), 200);
      } else {
        triggerVfx('slash');
      }
    } else if (isDefense) {
      setPlayerAnim('shield');
      triggerVfx('shield');
      emitBurst('player', element === 'none' ? 'water' : element, 0.95);
      setTimeout(() => setPlayerAnim('idle'), 320);
    } else {
      setPlayerAnim('shield');
      emitBurst('player', element === 'none' ? 'gold-surge' : element, 0.85);
      pushFloat('player', '✦ 运转', 'heal');
      setTimeout(() => setPlayerAnim('idle'), 240);
    }
  };

  const canPlayInstance = (uid: string): boolean => {
    if (enemyTurnBusy || combat.outcome !== 'ongoing' || combat.turnLocked) return false;
    if (run.relics.includes('rel-boss-choker') && combat.cardsPlayedThisTurn >= 6) return false;
    const inst = combat.hand.find((c) => c.uid === uid);
    if (!inst) return false;
    const cost = getCardCost(inst, run);
    return combat.qi >= cost;
  };

  const executePlayCard = (uid: string, targetOverride?: CombatTargetId) => {
    if (!canPlayInstance(uid)) return;
    const inst = combat.hand.find((c) => c.uid === uid);
    if (!inst) return;
    const def = getCardDef(inst.defId);
    const eff = getCardEffect(inst);
    const res = previewResonance(combat.seals, def.element, Boolean(root.mixedFiveBonus));
    const burnText = eff.maxHpCost
      ? `🩸 -${eff.maxHpCost}上限`
      : eff.selfHpCost
        ? `🩸 -${eff.selfHpCost}气血`
        : undefined;

    const hits =
      eff.xCost && eff.xHitsBase !== undefined
        ? combat.qi + eff.xHitsBase
        : (eff.hits ?? (eff.damage || eff.damagePerBlock || eff.detonateAllArrays ? 1 : 0));

    sfx.playCardSignature({
      element: def.element,
      type: def.type,
      hits,
      comboCount: combat.cardsPlayedThisTurn + 1,
      isHeavy: def.rarity === 'mythic' || def.rarity === 'supreme' || getCardCost(inst, run) >= 2,
      selfHpBurn: Boolean(eff.selfHpCost || eff.maxHpCost),
    });

    setSelectedCardUid(null);
    setHoveredCardIdx(null);
    setActiveTip(null);
    const flyKind: 'discard' | 'exhaust' | 'power' =
      def.type === 'array' ? 'power' : def.exhaust ? 'exhaust' : 'discard';
    const flyId = ++vfxIdRef.current;
    const cardEl = cardNodeMapRef.current.get(uid);
    const rect = cardEl?.getBoundingClientRect();
    const startX = rect ? rect.left + rect.width / 2 : window.innerWidth * 0.5;
    const startY = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.78;
    setFlyingCard({ id: flyId, name: getCardDisplayName(inst), kind: flyKind, startX, startY });
    setTimeout(() => setFlyingCard((cur) => (cur?.id === flyId ? null : cur)), 560);

    const isAtkCard =
      def.type === 'attack' ||
      def.type === 'forbidden' ||
      Boolean(eff.damage || eff.damagePerBlock || eff.detonateAllArrays);
    if (isAtkCard) {
      const projId = ++vfxIdRef.current;
      setProjectile({ id: projId, element: def.element });
      setTimeout(() => setProjectile((cur) => (cur?.id === projId ? null : cur)), 360);
    }

    if (def.cost >= 3 || def.rarity === 'supreme') {
      const ultId = ++vfxIdRef.current;
      sfx.ultimateCast();
      setUltimateCutIn({
        id: ultId,
        name: getCardDisplayName(inst),
        subtitle: def.rarity === 'supreme' ? '❖ 玄天钻晶 · 绝世奥义 ❖' : '✦ 三费大核 · 大道显化 ✦',
      });
      setTimeout(() => setUltimateCutIn((cur) => (cur?.id === ultId ? null : cur)), 780);
    }

    if (flyKind === 'exhaust') {
      sfx.cardExhaust();
      triggerVfx('exhaust-ash');
    } else if (flyKind === 'power') {
      sfx.powerAbsorb();
      triggerVfx('power-absorb');
    }
    triggerEffectVisuals(
      def.element,
      isAtkCard,
      def.type === 'defense' || Boolean(eff.block),
      Boolean(eff.poison || eff.detonatePoison || eff.xPoisonDetonate),
      res ? res.name : null,
      burnText,
      true,
    );
    onPlayCard(uid, targetOverride);
  };

  const handleCardTap = (uid: string) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (enemyTurnBusy || combat.outcome !== 'ongoing') return;
    setActiveTip(null);
    if (fastPlay && canPlayInstance(uid)) {
      executePlayCard(uid);
      return;
    }
    if (selectedCardUid === uid) {
      if (canPlayInstance(uid)) {
        executePlayCard(uid);
      }
      return;
    }
    sfx.cardSelect();
    setSelectedCardUid(uid);
  };

  const handleTreasureClick = (tid: string, ready: boolean, charge: number, maxChg: number) => {
    if (enemyTurnBusy) return;
    const tDef = TREASURES[tid];
    if (!tDef) return;
    if (!ready) {
      openTip({
        title: `🏺 本命法宝 · ${tDef.name}${(run.treasureTier ?? 0) > 0 ? `+${run.treasureTier}` : ''}（充能 ${charge}/${maxChg}）`,
        body: `${tDef.description} —— 每打出 1 张神通牌自动充能 +1${(run.treasureTier ?? 0) > 0 ? `（百造山淬炼 +${(run.treasureTier ?? 0) * 35}% 威能）` : ''}，充满后点击即可 0 真元释放！`,
      });
      return;
    }
    setSelectedCardUid(null);
    setActiveTip(null);
    sfx.treasure();
    triggerEffectVisuals(
      tDef.effect.extraSeal ?? 'thunder',
      Boolean(tDef.effect.damage),
      Boolean(tDef.effect.block),
      Boolean(tDef.effect.poison),
      `法宝 · ${tDef.name}`,
    );
    onActivateTreasure(tid);
  };

  const handleEndTurnClick = () => {
    if (enemyTurnBusy || combat.outcome !== 'ongoing') return;
    setSelectedCardUid(null);
    setActiveTip(null);
    setTurnBanner('敌方回合');
    setTimeout(() => setTurnBanner((cur) => (cur === '敌方回合' ? null : cur)), 820);
    if (combat.hand.length > 0) {
      const fid = ++deckFlightIdRef.current;
      setDeckFlight({ id: fid, dir: 'discard', count: Math.min(5, combat.hand.length) });
      setTimeout(() => setDeckFlight((cur) => (cur?.id === fid ? null : cur)), 480);
    }
    sfx.endTurnStamp();
    setEnemyTurnBusy(true);
    setEnemyAnim('lunge');
    if (intent?.damage) {
      const hits = intent.hits ?? 1;
      triggerVfx(enemy.artStyle === 'thunder' ? 'thunder' : 'enemy-hit');
      setPlayerAnim('hurt');
      setStageShake(true);
      const totalIn = intentDamage * hits;
      const fullyBlocked = combat.block >= totalIn;
      if (fullyBlocked && totalIn > 0) {
        pushFloat('player', `🛡 完封 ${totalIn}`, 'shield');
      }
      if (enemy.artStyle === 'thunder') sfx.thunder();
      // 多段敌方攻击依次迸发金铁格挡或受击重锤声效！
      const soundHits = Math.min(4, hits);
      for (let h = 0; h < soundHits; h++) {
        setTimeout(() => {
          if (fullyBlocked) sfx.blockHit();
          else sfx.hurt();
        }, h * 80);
      }
    } else {
      sfx.shield();
      pushFloat('enemy', `✦ ${intent?.label ?? '蓄势'}`, 'shield');
    }

    setTimeout(() => {
      setEnemyAnim('idle');
      setPlayerAnim('idle');
      setStageShake(false);
      onEndTurn();
      setEnemyTurnBusy(false);
    }, 340);
  };

  // PC 端全键盘战斗热键：1~9/0 选出牌，E 结束回合，Q/W 祭出法宝，Esc 关闭浮窗
  const kbRef = useRef({
    handleCardTap,
    executePlayCard,
    handleEndTurnClick,
    handleTreasureClick,
    onRewindTurn,
    onSwitchTarget,
    combat,
    run,
    logOpen,
    activeTip,
    selectedCardUid,
  });
  kbRef.current = {
    handleCardTap,
    executePlayCard,
    handleEndTurnClick,
    handleTreasureClick,
    onRewindTurn,
    onSwitchTarget,
    combat,
    run,
    logOpen,
    activeTip,
    selectedCardUid,
  };

  // 杀戮尖塔 2 核心交互：全局指针拖拽出牌 & 实时瞄准主敌/护法随从（鼠标+触屏通用，右键取消）
  useEffect(() => {
    const hitRect = (el: HTMLElement | null, x: number, y: number, pad = 18): boolean => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
    };
    const onMove = (e: PointerEvent) => {
      const pd = pointerDownRef.current;
      if (!pd || !pd.playable) return;
      const dy = pd.startY - e.clientY;
      const dist = Math.hypot(e.clientX - pd.startX, dy);
      if (dist > 18 && dy > 16) {
        let hoverTarget: CombatTargetId | null = null;
        if (hitRect(minionHitRef.current, e.clientX, e.clientY, 16)) hoverTarget = 'minion';
        else if (hitRect(minion2HitRef.current, e.clientX, e.clientY, 16)) hoverTarget = 'minion2';
        else if (hitRect(bossHitRef.current, e.clientX, e.clientY, 22)) hoverTarget = 'boss';
        setDragPlay({
          uid: pd.uid,
          isTargeted: pd.isTargeted,
          startX: pd.startX,
          startY: pd.startY,
          curX: e.clientX,
          curY: e.clientY,
          hoverTarget,
        });
      }
    };
    const onUp = (e: PointerEvent) => {
      const pd = pointerDownRef.current;
      pointerDownRef.current = null;
      if (!pd) return;
      const dy = pd.startY - e.clientY;
      const inStage = e.clientY < window.innerHeight * 0.68;
      if (pd.playable && dy > 36 && inStage) {
        let target: CombatTargetId | undefined;
        if (hitRect(minionHitRef.current, e.clientX, e.clientY, 16)) target = 'minion';
        else if (hitRect(minion2HitRef.current, e.clientX, e.clientY, 16)) target = 'minion2';
        else if (hitRect(bossHitRef.current, e.clientX, e.clientY, 22)) target = 'boss';
        suppressNextClickRef.current = true;
        setDragPlay(null);
        kbRef.current.executePlayCard(pd.uid, target);
        return;
      }
      setDragPlay(null);
    };
    const onCancel = () => {
      pointerDownRef.current = null;
      setDragPlay(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('contextmenu', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('contextmenu', onCancel);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const cur = kbRef.current;

      if (e.key === 'Escape') {
        if (cur.logOpen) {
          setLogOpen(false);
          return;
        }
        if (cur.activeTip) {
          setActiveTip(null);
          return;
        }
        if (cur.selectedCardUid) {
          setSelectedCardUid(null);
          return;
        }
      }

      // 若有全局弹窗（词条表/牌库/战报）开启则不响应出牌热键
      if (document.querySelector('.modal-backdrop')) return;
      if (cur.combat.outcome !== 'ongoing') return;

      if (e.code.startsWith('Digit')) {
        const digit = Number(e.code.slice(5));
        const idx = digit === 0 ? 9 : digit - 1;
        if (idx >= 0 && idx < cur.combat.hand.length) {
          e.preventDefault();
          cur.handleCardTap(cur.combat.hand[idx].uid);
        }
        return;
      }

      if (e.code === 'KeyE') {
        e.preventDefault();
        cur.handleEndTurnClick();
        return;
      }

      if (e.code === 'Tab' && cur.combat.minion && cur.combat.minion.hp > 0 && cur.onSwitchTarget) {
        e.preventDefault();
        sfx.cardSelect();
        cur.onSwitchTarget(cur.combat.targetMode === 'minion' ? 'boss' : 'minion');
        return;
      }

      if (
        e.code === 'KeyR' &&
        cur.onRewindTurn &&
        !cur.run.pureMode &&
        (cur.run.rewindsLeft ?? 0) > 0 &&
        cur.run.turnSnapshot &&
        cur.combat.cardsPlayedThisTurn > 0
      ) {
        e.preventDefault();
        sfx.resonance();
        setSelectedCardUid(null);
        cur.onRewindTurn();
        return;
      }

      if (e.code === 'KeyQ' || e.code === 'KeyW') {
        const tIdx = e.code === 'KeyQ' ? 0 : 1;
        const tid = cur.run.treasures[tIdx];
        if (!tid) return;
        const tDef = TREASURES[tid];
        if (!tDef) return;
        const maxChg = getTreasureEffectiveMaxCharge(cur.run, tDef);
        const charge = cur.combat.treasureCharges[tid] ?? 0;
        const ready = charge >= maxChg && cur.combat.outcome === 'ongoing';
        e.preventDefault();
        cur.handleTreasureClick(tid, ready, charge, maxChg);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handLen = combat.hand.length;
  const selectedInst = selectedCardUid ? combat.hand.find((c) => c.uid === selectedCardUid) ?? null : null;
  const selectedDef = selectedInst ? getCardDef(selectedInst.defId) : null;
  const selectedPlayable = selectedInst ? canPlayInstance(selectedInst.uid) : false;
  const selectedRes =
    selectedInst && selectedDef
      ? previewResonance(combat.seals, selectedDef.element, Boolean(root.mixedFiveBonus))
      : null;
  const selectedGlossary = selectedInst ? extractCardGlossary(selectedInst) : null;
  const selectedEnchant = selectedInst?.enchant ? ENCHANTS[selectedInst.enchant] : null;
  const selectedDmgPreview = selectedInst ? previewCardDamage(run, selectedInst) : null;
  const hoverInst =
    hoveredCardIdx !== null && hoveredCardIdx >= 0 && hoveredCardIdx < combat.hand.length
      ? combat.hand[hoveredCardIdx]
      : null;
  const hoverGlossary = hoverInst && !dragPlay && !selectedCardUid ? extractCardGlossary(hoverInst) : null;
  const aimInst =
    (dragPlay ? combat.hand.find((c) => c.uid === dragPlay.uid) ?? null : null) ??
    hoverInst ??
    selectedInst;
  const aimDef = aimInst ? getCardDef(aimInst.defId) : null;
  const aimEff = aimInst ? getCardEffect(aimInst) : null;
  const aimPlayable = aimInst ? canPlayInstance(aimInst.uid) : false;
  // v34.0.0 出牌前全息战术预览：预计护盾增量、完防/致死翻转、剩余真元、即将触发的灵印共鸣
  const aimBlockGain = aimInst && aimPlayable ? previewCardBlock(run, aimInst) : 0;
  const aimResonance =
    aimInst && aimPlayable && aimDef
      ? previewResonance(combat.seals, aimDef.element, Boolean(root.mixedFiveBonus))
      : null;
  const aimCost = aimInst && aimPlayable ? getCardCost(aimInst, run) : null;
  const aimQiAfter =
    aimCost !== null && aimEff
      ? aimEff.xCost
        ? 0
        : Math.max(0, combat.qi - aimCost + (aimEff.gainQi ?? 0))
      : null;
  const projectedNetDmg = Math.max(0, totalIncomingDmg - (combat.block + aimBlockGain));
  const willFlipThreat = aimBlockGain > 0 && netIncomingDmg > 0 && projectedNetDmg < netIncomingDmg;
  const aimTarget: CombatTargetId = dragPlay?.hoverTarget ?? combat.targetMode ?? 'boss';
  const bossPreview =
    aimInst && (aimEff?.aoe || aimTarget === 'boss')
      ? previewCardDamage(run, aimInst, 'boss')
      : null;
  const minionPreview =
    aimInst && combat.minion && combat.minion.hp > 0 && (aimEff?.aoe || aimTarget === 'minion')
      ? previewCardDamage(run, aimInst, 'minion')
      : null;
  const minion2Preview =
    aimInst && combat.minion2 && combat.minion2.hp > 0 && (aimEff?.aoe || aimTarget === 'minion2')
      ? previewCardDamage(run, aimInst, 'minion2')
      : null;
  const bossLossPct = bossPreview
    ? Math.min(enemyHpPct, Math.round((Math.max(0, bossPreview.totalDamage - (aimEff?.pierce ? 0 : enemy.block)) / enemy.maxHp) * 100))
    : 0;
  const bossRemainPct = Math.max(0, enemyHpPct - bossLossPct);
  const stageBackdrop = getArenaStageBackdrop(run.act, worldId);
  const showTargetArc =
    Boolean(selectedInst && selectedDef && selectedPlayable && combat.outcome === 'ongoing') &&
    (selectedDef!.type === 'attack' || selectedDef!.type === 'forbidden' || Boolean(selectedDmgPreview));

  return (
    <main
      class={`battle-one-screen sts2-stage${!visualPrefs.reducedShake && stageShake ? ' stage-shake' : ''}${!visualPrefs.reducedShake && hitStop ? ' hit-stop' : ''}${!visualPrefs.reducedShake && impactTier !== 'none' ? ` impact-${impactTier}` : ''}`}
      style={{ '--stage-bg': `url(${stageBackdrop})` } as Record<string, string>}
    >
      <section ref={arenaRef} class={`duel-arena one-screen-arena sts2-arena world-${worldId}`}>
        {/* 60FPS 三界环境灵尘与元素迸射粒子画布（省电模式可关闭，零布局占用） */}
        {!visualPrefs.lowPowerParticles && (
          <BattleParticleCanvas world={worldId} burst={particleBurst} projectile={projectileSignal} />
        )}

        {/* v35.0.0 Boss 二阶段狂化全屏水墨裂屏过场（pointer-events:none 绝不阻挡操作） */}
        {phase2Cutscene && combat.outcome === 'ongoing' && (
          <div class="v35-phase2-cutscene" aria-hidden="true">
            <div class="v35-p2-slash" />
            <div class="v35-p2-card">
              <span class="v35-p2-kicker">— 二 阶 段 法 相 觉 醒 —</span>
              <strong>{enemy.name}</strong>
              <small>{phase2Cutscene}</small>
            </div>
          </div>
        )}

        {/* 杀戮尖塔 2 顶栏下方独立遗物（古宝）展示条：带实时触发计数角标与点击详情 */}
        {run.relics.length > 0 && (
          <div class="sts2-relic-strip" aria-label="持有古宝遗物">
            {run.relics.map((rid) => {
              const rDef = RELICS[rid];
              if (!rDef) return null;
              let counter: string | null = null;
              if (rDef.hook === 'fifth-card-echo') counter = `${Math.min(5, combat.cardsPlayedThisTurn)}/5`;
              else if (rDef.hook === 'sword-cascade') counter = `${combat.cardsPlayedThisTurn % 3}/3`;
              else if (rDef.hook === 'dead-branch') counter = `${combat.deadBranchCountThisTurn ?? 0}/2`;
              else if (rDef.hook === 'first-atk-bonus') counter = (combat.attacksPlayedThisTurn ?? 0) === 0 ? '✦' : '✓';
              else if (rDef.hook === 'opening-tempest') counter = combat.turn === 1 ? '✦' : null;
              return (
                <button
                  key={rid}
                  type="button"
                  class={`sts2-relic-chip${counter === '✦' || counter === '5/5' ? ' is-active' : ''}`}
                  title={`${rDef.name}：${rDef.description}`}
                  onClick={() =>
                    openTip({
                      title: `🏺 古宝遗物 · ${rDef.name}`,
                      body: rDef.description,
                    })
                  }
                >
                  <span class="sts2-relic-icon">{rDef.name.slice(0, 1)}</span>
                  {counter && <span class="sts2-relic-badge">{counter}</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* 抽牌堆→手牌 / 手牌→弃牌堆 实体牌背物理飞行闭环 */}
        {deckFlight && (
          <div key={deckFlight.id} class={`sts2-deck-flight-layer dir-${deckFlight.dir}`} aria-hidden="true">
            {Array.from({ length: deckFlight.count }, (_, idx) => (
              <span
                key={idx}
                class="sts2-cardback-flyer"
                style={{ '--fly-idx': String(idx) } as Record<string, string>}
              >
                ☯
              </span>
            ))}
          </div>
        )}

        {/* 真实卡牌坐标起飞的物理飞牌演出 */}
        {flyingCard && (
          <div
            key={flyingCard.id}
            class={`sts2-flying-card kind-${flyingCard.kind}`}
            style={{ left: `${flyingCard.startX}px`, top: `${flyingCard.startY}px` }}
            aria-hidden="true"
          >
            <span>{flyingCard.name}</span>
          </div>
        )}

        {/* 实体元素投射物飞行轨迹（主角武器 ➔ 敌方命中） */}
        {projectile && (
          <div key={projectile.id} class={`sts2-projectile el-${projectile.element}`} aria-hidden="true" />
        )}

        {/* 三费构筑大核 / 玄天钻晶卡全屏奥义特写横幅 */}
        {ultimateCutIn && (
          <div key={ultimateCutIn.id} class="sts2-ultimate-cutin" aria-hidden="true">
            <small>{ultimateCutIn.subtitle}</small>
            <strong>{ultimateCutIn.name}</strong>
          </div>
        )}

        {/* 杀戮尖塔 2 回合切换水墨横幅 */}
        {turnBanner && combat.outcome === 'ongoing' && (
          <div class="sts2-turn-banner" aria-hidden="true">
            <span>{turnBanner}</span>
          </div>
        )}

        {/* 杀戮尖塔 2 标志性：拖拽实时跟随指针的动态贝塞尔瞄准箭矢 / 选牌指向弧箭 */}
        {dragPlay ? (
          <svg class="sts2-live-arrow" aria-hidden="true">
            <defs>
              <marker id="sts2-live-head" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="8" markerHeight="8" orient="auto">
                <path d="M1 1 L11 6 L1 11 L3.5 6 Z" fill={dragPlay.hoverTarget ? '#ff6e82' : '#ffe285'} />
              </marker>
            </defs>
            <path
              d={`M ${dragPlay.startX} ${dragPlay.startY} Q ${(dragPlay.startX + dragPlay.curX) / 2} ${Math.min(dragPlay.startY, dragPlay.curY) - 120} ${dragPlay.curX} ${dragPlay.curY}`}
              fill="none"
              stroke={dragPlay.hoverTarget ? '#ff6e82' : '#ffe285'}
              stroke-width="4.5"
              stroke-dasharray="14 10"
              stroke-linecap="round"
              marker-end="url(#sts2-live-head)"
              class="sts2-arc-path"
            />
          </svg>
        ) : showTargetArc ? (
          <svg class="sts2-target-arc" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <marker id="sts2-arrow" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M1 1 L11 6 L1 11 L3.5 6 Z" fill={selectedDmgPreview?.willKill ? '#ff6e82' : '#ffe285'} />
              </marker>
            </defs>
            <path
              d={
                combat.targetMode === 'minion' && combat.minion
                  ? 'M 500 410 Q 535 160 660 150'
                  : 'M 500 410 Q 600 130 785 185'
              }
              fill="none"
              stroke={selectedDmgPreview?.willKill ? '#ff6e82' : '#ffe285'}
              stroke-width="4"
              stroke-dasharray="14 10"
              stroke-linecap="round"
              marker-end="url(#sts2-arrow)"
              class="sts2-arc-path"
            />
          </svg>
        ) : null}

        {combat.isSandbox && (
          <div class="sandbox-dps-bar">
            <span>🪵 试炼木桩</span>
            <span>本回合总伤 <strong>{combat.turnDamageDealt ?? 0}</strong></span>
            <span>最高单回合 <strong>{combat.bestTurnDamage ?? 0}</strong></span>
            <span>最高一击 <strong>{run.stats.maxSingleHit ?? 0}</strong></span>
          </div>
        )}

        {/* 镇关大修 / 首领 水墨金印降临横幅 */}
        {bossIntroVisible && combat.outcome === 'ongoing' && (
          <div class="boss-intro-banner" aria-hidden="true">
            <span class="boss-intro-sub">
              — {combat.nodeType === 'boss' ? '镇卷首领 · 法相降临' : '秘境凶煞 · 威压降临'} —
            </span>
            <strong class="boss-intro-name">{enemy.name}</strong>
            <span class="boss-intro-title">{enemy.title}</span>
          </div>
        )}

        {/* 首战三步互动高亮引导（零阻塞，随操作自动推进，随时可跳过） */}
        {showOnboardTip && combat.outcome === 'ongoing' && (
          <div class="onboard-banner">
            <span>
              {combat.turn === 1 && combat.cardsPlayedThisTurn === 0
                ? '📘 新手引导 1/3：轻触手牌（或按 1~9）预览白话词条，再点一次打出！凑对五行灵印可触发强力共鸣。'
                : combat.turn === 1 && combat.block === 0
                  ? '📘 新手引导 2/3：留意右上角敌方红色意图！先打【守御】神通叠护体罡气，再按 E 或「结束回合」。'
                  : '📘 新手引导 3/3：每次出牌都会为右下角【本命法宝】充能，满能后免费祭出扭转战局！'}
            </span>
            <button type="button" class="btn btn-sm" onClick={dismissOnboardTip}>
              {combat.turn >= 2 || combat.block > 0 ? '我已掌握' : '跳过引导'}
            </button>
          </div>
        )}

        {/* 轻触状态/灵印/敌方意图白话气泡层（绝对定位，绝不撑高页面） */}
        {activeTip && (
          <div class="tip-popover panel" onClick={() => setActiveTip(null)}>
            <div class="tip-popover-head">
              <strong>{activeTip.title}</strong>
              <button type="button" class="btn btn-sm" onClick={() => setActiveTip(null)}>
                关闭
              </button>
            </div>
            <div class="tip-popover-body">{activeTip.body}</div>
            {activeTip.recipes && (
              <div class="tip-recipe-list">
                {activeTip.recipes.map((r) => (
                  <div key={r.name} class="tip-recipe-row">
                    <strong>{r.combo}【{r.name}】</strong>：{r.effect}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 选中手牌：放大详情 + 全词条白话注释 + 确认打出浮层 */}
        {selectedInst && selectedDef && selectedGlossary && combat.outcome === 'ongoing' && (
          <div class="card-preview-overlay panel">
            <div class="preview-top-row">
              <div class="preview-title-group">
                <strong class="preview-card-name">{getCardDisplayName(selectedInst)}</strong>
                <span class="preview-cost-pill">
                  {selectedDef.effect.xCost ? 'X 费' : `${getCardCost(selectedInst, run)} 真元`}
                </span>
                {selectedRes && (
                  <span class="preview-res-pill" title={selectedRes.detail}>
                    ✦ {selectedRes.name}：{selectedRes.detail}
                  </span>
                )}
                {selectedDmgPreview && (
                  <span class={`preview-dmg-pill${selectedDmgPreview.willKill ? ' is-lethal' : ''}`}>
                    {selectedDmgPreview.willKill
                      ? `💀 预计 ${selectedDmgPreview.totalDamage} 伤 · 直接斩杀！`
                      : `⚔️ 预计 ${selectedDmgPreview.totalDamage} 伤${selectedDmgPreview.hits > 1 ? `(${selectedDmgPreview.hits}段)` : ''}${selectedDmgPreview.willBreakShield ? ' · 破盾' : ''}`}
                  </span>
                )}
              </div>
              <div class="preview-actions">
                <button
                  type="button"
                  class="btn btn-sm btn-primary confirm-play-btn"
                  disabled={!selectedPlayable}
                  onClick={() => executePlayCard(selectedInst.uid)}
                >
                  {selectedPlayable ? (selectedDef.type === 'curse' ? '☯ 耗元驱散' : '⚡ 立即打出') : '真元不足'}
                </button>
                <button type="button" class="btn btn-sm" onClick={() => setSelectedCardUid(null)}>
                  ✕
                </button>
              </div>
            </div>

            <div class="preview-desc-line">
              {getDynamicCardDescription(selectedInst, undefined, run).text}
              {selectedEnchant ? ` ｜ ❖ ${selectedEnchant.name}：${selectedEnchant.description}` : ''}
            </div>

            {(selectedGlossary.entries.length > 0 || selectedGlossary.comboTip) && (
              <div class="preview-glossary-box">
                {selectedGlossary.entries.map((g) => (
                  <div key={g.plainTitle} class="preview-glossary-line">
                    <strong>{g.plainTitle}：</strong>
                    <span>{g.desc}</span>
                  </div>
                ))}
                {selectedGlossary.comboTip && (
                  <div class="preview-glossary-line combo">
                    <span>{selectedGlossary.comboTip}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {vfx && (
          <div
            key={vfx.id}
            class={`vfx-layer vfx-${vfx.kind}${vfx.xPct !== undefined ? ' is-anchored' : ''}`}
            style={vfx.xPct !== undefined ? { left: `${vfx.xPct}%`, top: `${vfx.yPct}%` } : undefined}
            aria-hidden="true"
          >
            {vfx.kind === 'slash' && (
              <svg viewBox="0 0 320 180" class="vfx-svg">
                <path d="M50 150 Q160 20 280 50" fill="none" stroke="#fae0ae" stroke-width="10" stroke-linecap="round" class="vfx-slash-path" />
                <path d="M80 160 Q180 40 290 70" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" class="vfx-slash-path" />
              </svg>
            )}
            {vfx.kind === 'thunder' && (
              <svg viewBox="0 0 320 200" class="vfx-svg">
                <path d="M180 0 L140 72 L186 72 L134 190" fill="none" stroke="#f2e6ff" stroke-width="9" stroke-linejoin="round" />
                <path d="M180 0 L140 72 L186 72 L134 190" fill="none" stroke="#b68cff" stroke-width="4" stroke-linejoin="round" />
              </svg>
            )}
            {(vfx.kind === 'poison' || vfx.kind === 'fire' || vfx.kind === 'sha' || vfx.kind === 'water' || vfx.kind === 'earth') && (
              <div class={`vfx-burst burst-${vfx.kind}`} />
            )}
            {vfx.kind === 'shield' && <div class="vfx-shield-ring" />}
            {vfx.kind === 'enemy-hit' && <div class="vfx-enemy-slash" />}
            {vfx.kind === 'shatter' && <div class="vfx-shatter-burst" />}
            {vfx.kind === 'power-absorb' && <div class="vfx-power-absorb" />}
            {vfx.kind === 'exhaust-ash' && <div class="vfx-exhaust-ash" />}
          </div>
        )}

        {resonanceBanner && (
          <div class="resonance-flash-banner">✦ {resonanceBanner} ✦</div>
        )}

        {combat.outcome !== 'ongoing' && (
          <div class="outcome-overlay">
            <div class="panel outcome-card">
              {combat.outcome === 'defeat' ? (
                <>
                  <h2 style={{ margin: '0 0 6px', color: 'var(--red)' }}>道消身陨 · 此世终结</h2>
                  <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: '13px' }}>{run.deathCause}</p>
                  <button type="button" class="btn btn-danger" onClick={onAcceptDefeat}>
                    步入轮回结算
                  </button>
                </>
              ) : (
                <>
                  <h2 style={{ margin: '0 0 8px', color: 'var(--gold-bright)' }}>
                    {combat.outcome === 'tribulation-survived' ? '九霄雷散 · 渡劫成功！' : '斗法大胜 · 斩获机缘！'}
                  </h2>
                  <button
                    type="button"
                    class="btn btn-primary"
                    onClick={() => {
                      sfx.victory();
                      onClaimVictory();
                    }}
                  >
                    收取战利品与机缘
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* 左侧：我方修士（头顶悬浮 STS2 充能球式五行灵印弧槽 + 脚下变色护盾血槽） */}
        <div class={`combatant player-side anim-${playerAnim}`}>
          <div class="float-layer">
            {floats.filter((f) => f.side === 'player').map((f) => (
              <span key={f.id} class={`float-num tone-${f.tone}`}>{f.text}</span>
            ))}
          </div>

          <button
            type="button"
            class={`sts2-orb-arc${aimResonance ? ' is-resonance-ready' : ''}`}
            title={`☯ 五行灵印充能位（上限 ${combat.maxSealSlots} 格）· 点击查看相生配方`}
            onClick={() =>
              openTip({
                title: `☯ 五行灵印槽（上限 ${combat.maxSealSlots} 格）`,
                body: '打出带属性的神通牌会留下灵印，凑对前后两枚灵印即可免费爆发强力连招：',
                recipes: ALL_SEAL_RECIPES,
              })
            }
          >
            {aimResonance && (
              <span class="sts2-seal-preview-tag" aria-hidden="true">
                ✦ {aimResonance.name}
              </span>
            )}
            {Array.from({ length: Math.max(3, combat.maxSealSlots) }, (_, idx) => {
              const locked = idx >= combat.maxSealSlots;
              const seal = combat.seals[idx];
              return (
                <span
                  key={idx}
                  class={`sts2-seal-orb${seal ? ' filled' : ''}`}
                  style={
                    locked
                      ? { opacity: 0.35, borderColor: 'var(--red)', color: 'var(--red)' }
                      : seal
                        ? { color: ELEMENT_COLORS[seal], borderColor: ELEMENT_COLORS[seal], boxShadow: `0 0 12px ${ELEMENT_COLORS[seal]}` }
                        : undefined
                  }
                >
                  {locked ? '封' : seal ? SEAL_LABELS[seal] : '·'}
                </span>
              );
            })}
          </button>

          <div class="portrait-wrap">
            <PlayerPortrait
              lineage={run.lineage}
              hasBlock={combat.block > 0}
              swordIntent={combat.swordIntent}
              arrayCount={combat.arrays.length}
              hasTrueSpirit={Boolean(run.trueSpirit)}
              hasSupremeLaw={Boolean(run.supremeLaw)}
              hitFlash={playerHitFlash}
            />
          </div>

          <div class="fighter-plate">
            <div class="fighter-name">
              <strong>{run.name}</strong>
              {totalIncomingDmg > 0 && combat.outcome === 'ongoing' ? (
                <span
                  class={`sts2-threat-pill ${
                    willFlipThreat && projectedNetDmg === 0
                      ? 'is-safe is-preview-flip'
                      : willFlipThreat
                        ? 'is-warn is-preview-flip'
                        : netIncomingDmg === 0
                          ? 'is-safe'
                          : netIncomingDmg >= run.hp
                            ? 'is-lethal'
                            : 'is-warn'
                  }`}
                  title={`本回合敌方合计攻势 ${totalIncomingDmg}，当前护盾 ${combat.block}${aimBlockGain > 0 ? `（出牌预计 +${aimBlockGain}）` : ''}，预计穿盾净伤 ${willFlipThreat ? projectedNetDmg : netIncomingDmg}`}
                >
                  {willFlipThreat
                    ? projectedNetDmg === 0
                      ? '🛡→完防'
                      : `⚠-${netIncomingDmg}→-${projectedNetDmg}`
                    : netIncomingDmg === 0
                      ? '🛡完防'
                      : netIncomingDmg >= run.hp
                        ? `☠致死-${netIncomingDmg}`
                        : `⚠净伤-${netIncomingDmg}`}
                </span>
              ) : (
                <small>{lineage.sect}</small>
              )}
            </div>
            <div
              class={`bar-track sts2-embed-bar${combat.block > 0 ? ' has-shield-bar' : ''}`}
              onClick={() => openTip(describeStatusTag('player-block', combat.block))}
              style={{ cursor: 'pointer' }}
            >
              {combat.block > 0 && (
                <span class="sts2-bar-shield-badge">
                  🛡{combat.block}{combat.retainBlockThisTurn ? '留' : ''}
                </span>
              )}
              <div class="bar-fill ghost" style={{ width: `${playerGhostPct}%` }} />
              <div class="bar-fill hp" style={{ width: `${playerHpPct}%` }} />
              <span class="sts2-bar-hp-text">
                {run.hp}/{run.maxHp}
              </span>
            </div>
            <div class="status-row">
              {combat.swordIntent > 0 && (
                <button
                  type="button"
                  class="status-tag intent"
                  onClick={() => openTip(describeStatusTag('sword-intent', combat.swordIntent))}
                >
                  ⚔剑{combat.swordIntent}
                </button>
              )}
              {combat.counterAura > 0 && (
                <button
                  type="button"
                  class="status-tag block"
                  onClick={() => openTip(describeStatusTag('counter-aura', combat.counterAura))}
                >
                  🪞反{combat.counterAura}
                </button>
              )}
              {combat.damageBoostPct > 0 && (
                <button
                  type="button"
                  class="status-tag vuln"
                  onClick={() =>
                    openTip({
                      title: `🔥 伤害激增（+${combat.damageBoostPct}%）`,
                      body: `本回合你的所有攻击伤害额外提升 ${combat.damageBoostPct}%！`,
                    })
                  }
                >
                  🔥+{combat.damageBoostPct}%
                </button>
              )}
              {combat.vulnerable > 0 && (
                <button
                  type="button"
                  class="status-tag vuln"
                  onClick={() => openTip(describeStatusTag('vulnerable', combat.vulnerable))}
                >
                  💔破{combat.vulnerable}
                </button>
              )}
              {combat.weak > 0 && (
                <button
                  type="button"
                  class="status-tag"
                  onClick={() => openTip(describeStatusTag('weak', combat.weak))}
                >
                  🌀虚{combat.weak}
                </button>
              )}
              {combat.arrays.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  class="status-tag intent"
                  onClick={() =>
                    openTip({
                      title: `✡ 常驻阵盘 · ${a.name}`,
                      body: `每回合结束自动发动：${a.blockPerTurn ? `叠盾 +${a.blockPerTurn} ` : ''}${a.damagePerTurn ? `雷击 ${a.damagePerTurn} ` : ''}${a.poisonPerTurn ? `施毒 +${a.poisonPerTurn}` : ''}`,
                    })
                  }
                >
                  ✡{a.name.slice(0, 4)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 舞台顶部极简居中状态胶囊条（把舞台中央 100% 留白还给手绘透视背景与双人对峙！） */}
        <div class="sts2-stage-pills">
          <span class="turn-badge">第 {combat.turn} 回合</span>
          {combat.cardsPlayedThisTurn >= 2 && (
            <span class="sts2-combo-pill">🔥 {combat.cardsPlayedThisTurn} 连击</span>
          )}
          {enemy.tribulationWave && enemy.tribulationMaxWaves && (
            <button
              type="button"
              class="trib-pill"
              style={{ cursor: 'pointer', fontFamily: 'inherit' }}
              onClick={() =>
                openTip({
                  title: `⚡ 天劫雷云（第 ${enemy.tribulationWave}/${enemy.tribulationMaxWaves} 波）`,
                  body: `撑过全部 ${enemy.tribulationMaxWaves} 波天雷不死即可渡劫成功！若你能直接把劫眼气血劈归零，更可额外斩获 1 枚【三界道果】并直入【天道破境】！`,
                })
              }
            >
              ⚡ {enemy.tribulationWave}/{enemy.tribulationMaxWaves} 劫
            </button>
          )}
          {enemy.phase2Triggered && <span class="trib-pill">👹 二阶段</span>}
          {enemy.phase2WardThisTurn && (
            <button
              type="button"
              class="trib-pill"
              style={{ cursor: 'pointer', fontFamily: 'inherit', borderColor: '#ffd875', color: '#ffe599' }}
              onClick={() =>
                openTip({
                  title: '🛡 二阶段破境护道金身',
                  body: '大境界首领刚突破至二阶段真身，本回合剩余时间内受到的伤害减半，下回合恢复正常！',
                })
              }
            >
              🛡 护道
            </button>
          )}
          {run.act >= 4 && run.act <= 6 && combat.turn % 2 === 0 && (
            <button
              type="button"
              class="trib-pill"
              style={{ cursor: 'pointer', fontFamily: 'inherit' }}
              onClick={() =>
                openTip({
                  title: '🌌 灵界元气潮汐（双数回合）',
                  body: '灵界每逢双数回合灵潮涌动：我方额外回复 1 点元气、法宝充能 +1，敌方同步凝结灵障护盾！',
                })
              }
            >
              🌌 灵潮
            </button>
          )}
          <button type="button" class="trib-pill" style={{ cursor: 'pointer', fontFamily: 'inherit' }} onClick={() => setLogOpen(true)}>
            📜 战报
          </button>
        </div>

        {/* 右侧：敌方强敌 */}
        <div class={`combatant enemy-side anim-${enemyAnim}`}>
          <div class="float-layer">
            {floats.filter((f) => f.side === 'enemy').map((f) => (
              <span key={f.id} class={`float-num tone-${f.tone}`}>{f.text}</span>
            ))}
          </div>

          {intent && combat.outcome === 'ongoing' && (
            <button
              type="button"
              class={`intent-bubble${intent.damage && intentDamage * (intent.hits ?? 1) >= 15 ? ' is-danger-intent' : ''}`}
              style={{ cursor: 'pointer', fontFamily: 'inherit' }}
              onClick={() => {
                const hits = intent.hits ?? 1;
                const parts: string[] = [];
                if (intent.shredBlockPct) {
                  parts.push(`先震散你当前 ${intent.shredBlockPct}% 的护体罡气`);
                }
                if (intent.damage) parts.push(`预计对你造成 ${intentDamage}${hits > 1 ? ` × ${hits} 段（共 ${intentDamage * hits} 点）` : ' 点'}伤害`);
                if (intent.block) parts.push(`获得 ${intent.block} 点护盾`);
                if (intent.poison) parts.push(`施加 ${intent.poison} 层毒伤`);
                if (intent.vulnerable) parts.push(`使你暴露 ${intent.vulnerable} 回合破绽（受击+50%）`);
                if (intent.weak) parts.push(`使你虚弱 ${intent.weak} 回合（攻击-25%）`);
                if (intent.strengthGain) parts.push(`永久提升 ${intent.strengthGain} 点杀意攻击力`);
                if (intent.addCurse) parts.push('往你的弃牌堆塞入 1 张负面心魔牌');
                openTip({
                  title: `👁 敌方下回合意图 · ${intent.label}`,
                  body: `点击「结束回合」后，${enemy.name}将立即执行：${parts.join('，') || '蓄势运转'}。请提前叠够罡气、施加虚弱或使用丹符应对！`,
                });
              }}
            >
              <span class="intent-b-title">{intent.label}</span>
              <strong class="intent-b-val">
                <IntentIcon kind={resolveIntentKind(intent, intentDamage, enemy)} size={24} />
                {intent.damage ? (
                  <span>
                    {intent.shredBlockPct ? '碎罡 ' : ''}
                    {intentDamage}
                    {intent.hits && intent.hits > 1 ? `×${intent.hits}` : ''}
                  </span>
                ) : intent.block ? (
                  <span>+{intent.block}</span>
                ) : enemy.trait?.id === 'countdown-bomb' && (enemy.bombCountdown ?? 0) > 0 ? (
                  <span>蓄爆({enemy.bombCountdown})</span>
                ) : enemy.trait?.id === 'steal-card' ? (
                  <span>窃牌</span>
                ) : (
                  <span>蓄势</span>
                )}
              </strong>
            </button>
          )}

          {enemyBark && combat.outcome === 'ongoing' && (
            <button
              type="button"
              class="enemy-bark-bubble"
              onClick={() => setEnemyBark(null)}
              title="轻触收起台词"
            >
              “{enemyBark}”
            </button>
          )}

            <div class="sts2-enemy-formation">
            {combat.minion && combat.minion.hp > 0 && combat.outcome === 'ongoing' && (
              <button
                ref={minionHitRef}
                type="button"
                class={`sts2-minion-unit${combat.targetMode === 'minion' ? ' is-targeted' : ''}${dragPlay?.hoverTarget === 'minion' ? ' sts2-reticle-hit' : ''}`}
                onClick={() => {
                  sfx.cardSelect();
                  onSwitchTarget?.(combat.targetMode === 'minion' ? 'boss' : 'minion');
                }}
                title="轻触切换锁定护法随从 / 主敌（群攻卡可同时轰击全部敌人）"
              >
                <div class="sts2-minion-intent">
                  <IntentIcon kind="attack" size={14} />
                  <span>{combat.minion.damage}</span>
                  {minionPreview?.willKill ? <span class="sts2-kill-skull"> 💀</span> : null}
                </div>
                <MinionSprite name={combat.minion.name} hasBlock={combat.minion.block > 0} />
                <div class="sts2-minion-plate">
                  <div class="minion-head">
                    <strong>{combat.minion.name}</strong>
                    <span
                      role="button"
                      style={{ marginLeft: '3px', opacity: 0.85, textDecoration: 'underline' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        const m = combat.minion!;
                        const perks: string[] = [`每回合协同发动 ${m.damage} 点攻击`];
                        if (m.healBoss) perks.push(`为主敌恢复 ${m.healBoss} 点气血`);
                        if (m.shieldBoss) perks.push(`为主敌凝结 ${m.shieldBoss} 点护盾`);
                        if (m.buffBossStr) perks.push(`令主敌杀意永久 +${m.buffBossStr}`);
                        if (m.applyVuln) perks.push(`对你施加 ${m.applyVuln} 层破绽`);
                        openTip({
                          title: `👹 护法随从 · ${m.name}`,
                          body: `${perks.join('，')}。拖牌瞄准或点击即可锁定集火先清，群攻神通可同时轰击全部敌人！`,
                        });
                      }}
                    >
                      ?
                    </span>
                  </div>
                  <div class="minion-hp-bar">
                    <div style={{ width: `${Math.max(4, Math.round((combat.minion.hp / combat.minion.maxHp) * 100))}%` }} />
                  </div>
                  <div class="minion-meta">
                    {combat.minion.hp}/{combat.minion.maxHp}
                    {combat.minion.block > 0 ? ` 🛡${combat.minion.block}` : ''}
                  </div>
                </div>
              </button>
            )}

            {combat.minion2 && combat.minion2.hp > 0 && combat.outcome === 'ongoing' && (
              <button
                ref={minion2HitRef}
                type="button"
                class={`sts2-minion-unit is-backline${combat.targetMode === 'minion2' ? ' is-targeted' : ''}${dragPlay?.hoverTarget === 'minion2' ? ' sts2-reticle-hit' : ''}`}
                onClick={() => {
                  sfx.cardSelect();
                  onSwitchTarget?.(combat.targetMode === 'minion2' ? 'boss' : 'minion2');
                }}
                title="轻触或拖牌瞄准锁定后排护法（群攻卡可同时轰击全部 3 敌）"
              >
                <div class="sts2-minion-intent">
                  <IntentIcon kind={combat.minion2.healBoss ? 'defend' : 'buff'} size={13} />
                  <span>{combat.minion2.healBoss ? `+${combat.minion2.healBoss}` : '+攻'}</span>
                  <IntentIcon kind="attack" size={13} />
                  <span>{combat.minion2.damage}</span>
                  {minion2Preview?.willKill ? <span class="sts2-kill-skull"> 💀</span> : null}
                </div>
                <MinionSprite name={combat.minion2.name} hasBlock={combat.minion2.block > 0} />
                <div class="sts2-minion-plate">
                  <div class="minion-head">
                    <strong>{combat.minion2.name}</strong>
                  </div>
                  <div class="minion-hp-bar">
                    <div style={{ width: `${Math.max(4, Math.round((combat.minion2.hp / combat.minion2.maxHp) * 100))}%` }} />
                  </div>
                  <div class="minion-meta">
                    {combat.minion2.hp}/{combat.minion2.maxHp}
                    {combat.minion2.block > 0 ? ` 🛡${combat.minion2.block}` : ''}
                  </div>
                </div>
              </button>
            )}

            <div class="sts2-main-enemy-unit">
              <div
                ref={bossHitRef}
                class={`portrait-wrap${(combat.minion || combat.minion2) && combat.targetMode === 'boss' ? ' boss-targeted' : ''}${dragPlay?.hoverTarget === 'boss' ? ' sts2-reticle-hit' : ''}${intent && intentDamage >= 18 ? ' sts2-heavy-telegraph' : ''}`}
                onClick={() => {
                  if ((combat.minion || combat.minion2) && combat.targetMode !== 'boss') {
                    sfx.cardSelect();
                    onSwitchTarget?.('boss');
                  }
                }}
              >
                <EnemyPortrait
                  enemyDefId={enemy.defId}
                  enemyName={enemy.name}
                  artStyle={enemy.artStyle}
                  tier={enemy.tier}
                  hasBlock={enemy.block > 0}
                  isPoisoned={enemy.poison > 0}
                  isPhase2={Boolean(enemy.phase2Triggered)}
                  hitFlash={enemyHitFlash}
                />
              </div>

              <div class="fighter-plate">
                <div class="fighter-name">
                  <strong>{enemy.name}</strong>
                  {enemy.trait ? (
                    <button
                      type="button"
                      class="inline-stat-btn"
                      style={{ color: '#ffb88c', fontSize: '11px' }}
                      onClick={() => openTip(describeStatusTag('trait', undefined, enemy.trait))}
                    >
                      ⚖{enemy.trait.name}
                    </button>
                  ) : (
                    <small>{enemy.title.slice(0, 8)}</small>
                  )}
                </div>
                <div
                  class={`bar-track sts2-embed-bar${enemy.block > 0 ? ' has-shield-bar' : ''}${bossPreview?.willKill ? ' is-lethal-bar' : ''}`}
                  onClick={() => enemy.block > 0 && openTip(describeStatusTag('enemy-block', enemy.block))}
                >
                  {enemy.block > 0 && <span class="sts2-bar-shield-badge">🛡{enemy.block}</span>}
                  <div class="bar-fill ghost" style={{ width: `${enemyGhostPct}%` }} />
                  <div class="bar-fill hp" style={{ width: `${bossLossPct > 0 ? bossRemainPct : enemyHpPct}%` }} />
                  {bossLossPct > 0 && (
                    <div
                      class="bar-fill preview-loss"
                      style={{ left: `${bossRemainPct}%`, width: `${bossLossPct}%` }}
                    />
                  )}
                  <span class="sts2-bar-hp-text">
                    {enemy.hp}/{enemy.maxHp}
                    {bossPreview?.willKill ? ' 💀斩杀!' : bossPreview ? ` (-${bossPreview.totalDamage})` : ''}
                  </span>
                </div>
                <div class="status-row">
              {enemy.bombCountdown !== undefined && (
                <button
                  type="button"
                  class="status-tag vuln"
                  onClick={() => openTip(describeStatusTag('trait', undefined, enemy.trait))}
                >
                  💣{enemy.bombCountdown}息爆
                </button>
              )}
              {enemy.stolenCard && (
                <button
                  type="button"
                  class="status-tag intent"
                  onClick={() =>
                    openTip({
                      title: `🦝 窃得神通 · ${getCardDisplayName(enemy.stolenCard!)}`,
                      body: '击破该敌护盾或直接将其斩杀，即可立即把此牌 0 费夺回手中！',
                    })
                  }
                >
                  🦝窃:{getCardDisplayName(enemy.stolenCard).slice(0, 4)}
                </button>
              )}
              {enemy.poison > 0 && (
                <button
                  type="button"
                  class="status-tag poison"
                  onClick={() => openTip(describeStatusTag('poison', enemy.poison))}
                >
                  ☠毒{enemy.poison}
                </button>
              )}
              {enemy.vulnerable > 0 && (
                <button
                  type="button"
                  class="status-tag vuln"
                  onClick={() => openTip(describeStatusTag('vulnerable', enemy.vulnerable))}
                >
                  💔破{enemy.vulnerable}
                </button>
              )}
              {enemy.weak > 0 && (
                <button
                  type="button"
                  class="status-tag"
                  onClick={() => openTip(describeStatusTag('weak', enemy.weak))}
                >
                  🌀虚{enemy.weak}
                </button>
              )}
              {enemy.strength > 0 && (
                <button
                  type="button"
                  class="status-tag vuln"
                  onClick={() => openTip(describeStatusTag('strength', enemy.strength))}
                >
                  🔥+{enemy.strength}
                </button>
              )}
            </div>
          </div>
            </div>
          </div>
        </div>
      </section>

      {/* 杀戮尖塔 2 经典三段式操控坞：左下大能量球+抽牌圆徽 | 中间弧形扇面手牌 | 右下金属结束回合+弃牌圆徽+法宝 */}
      <section class="hand-dock sts2-dock">
        <aside class="sts2-left-dock">
          <button
            type="button"
            class={`sts2-energy-orb${combat.qi === 0 ? ' is-empty' : combat.qi >= combat.maxQi ? ' is-full' : ''}`}
            title={`当前 ${worldEnergyName}：${combat.qi}/${combat.maxQi}（点击查看说明）`}
            onClick={() => openTip(describeStatusTag('qi'))}
          >
            <span class="sts2-orb-ring" aria-hidden="true" />
            <span class="sts2-orb-vortex" aria-hidden="true" />
            <strong class="sts2-orb-val">
              {aimQiAfter !== null && aimQiAfter !== combat.qi ? (
                <span class="sts2-qi-preview">{combat.qi}→{aimQiAfter}</span>
              ) : (
                `${combat.qi}/${combat.maxQi}`
              )}
            </strong>
            <small class="sts2-orb-label">{worldEnergyName}</small>
          </button>
          <button
            type="button"
            class="sts2-pile-orb draw"
            title="点击检视抽牌堆（已按牌名排序防剧透）"
            onClick={() => {
              sfx.click();
              setInspectPile('draw');
            }}
          >
            <strong>{combat.drawPile.length}</strong>
            <small>抽牌</small>
          </button>
        </aside>

        <div class="hand-scroll-zone">
          {/* STS2 鼠标悬停手牌侧边连体关键词浮窗（零点击即看懂所有词条！） */}
          {hoverGlossary && hoverGlossary.entries.length > 0 && (
            <div class="sts2-hover-keywords" aria-hidden="true">
              {hoverGlossary.entries.slice(0, 3).map((g) => (
                <div key={g.plainTitle} class="sts2-kw-card">
                  <strong>{g.plainTitle}</strong>
                  <span>{g.desc}</span>
                </div>
              ))}
            </div>
          )}

          <div class="tcg-hand-fan one-row-hand sts2-fan" onMouseLeave={() => setHoveredCardIdx(null)}>
            {combat.hand.map((inst, i) => {
              const def = getCardDef(inst.defId);
              const playable = canPlayInstance(inst.uid);
              const res = playable ? previewResonance(combat.seals, def.element, Boolean(root.mixedFiveBonus)) : null;
              const mid = (handLen - 1) / 2;
              const offset = i - mid;
              const deg = Math.max(-10, Math.min(10, offset * 2.8));
              const drop = Math.min(18, offset * offset * 1.65);
              // STS2 邻牌自动推开让位计算
              const spreadX =
                hoveredCardIdx === null || hoveredCardIdx === i
                  ? 0
                  : i < hoveredCardIdx
                    ? -Math.max(10, 26 - (hoveredCardIdx - i) * 6)
                    : Math.max(10, 26 - (i - hoveredCardIdx) * 6);
              const isTargetedCard =
                def.type === 'attack' ||
                def.type === 'forbidden' ||
                Boolean(def.effect.damage || def.effect.damagePerBlock || def.effect.detonateAllArrays);
              return (
                <div
                  key={inst.uid}
                  ref={(el) => {
                    if (el) cardNodeMapRef.current.set(inst.uid, el);
                    else cardNodeMapRef.current.delete(inst.uid);
                  }}
                  class={`hand-card-swipe-wrap sts2-deal-in${dragPlay?.uid === inst.uid ? ' is-dragging-card' : ''}${hoveredCardIdx === i ? ' is-hovered-card' : ''}`}
                  style={{ '--deal-idx': String(i), '--fan-spread': `${spreadX}px` } as Record<string, string>}
                  onMouseEnter={() => setHoveredCardIdx(i)}
                  onPointerDown={(e) => {
                    if (e.button === 2) return;
                    pointerDownRef.current = {
                      uid: inst.uid,
                      isTargeted: isTargetedCard,
                      startX: e.clientX,
                      startY: e.clientY,
                      playable,
                    };
                  }}
                >
                  <CardView
                    instance={inst}
                    run={run}
                    hotkeyLabel={i < 9 ? String(i + 1) : i === 9 ? '0' : undefined}
                    unplayable={!playable}
                    selected={selectedCardUid === inst.uid || dragPlay?.uid === inst.uid}
                    resonanceHint={res ? `${res.name.split(' · ')[0]}·${res.detail.slice(0, 14)}` : null}
                    fanStyle={{
                      '--fan-rot': `${deg}deg`,
                      '--fan-y': `${drop}px`,
                      '--fan-spread': `${spreadX}px`,
                    }}
                    onClick={() => handleCardTap(inst.uid)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <aside class="action-dock sts2-right-dock">
          <div class="sts2-right-tools">
            {run.treasures.map((tid, tIdx) => {
              const tDef = TREASURES[tid];
              if (!tDef) return null;
              const maxChg = getTreasureEffectiveMaxCharge(run, tDef);
              const charge = combat.treasureCharges[tid] ?? 0;
              const ready = charge >= maxChg && combat.outcome === 'ongoing' && !enemyTurnBusy;
              const keyHint = tIdx === 0 ? 'Q' : tIdx === 1 ? 'W' : '';
              return (
                <button
                  key={tid}
                  type="button"
                  class={`treasure-btn compact-treasure${ready ? ' ready' : ' is-charging'}`}
                  title={keyHint ? `快捷键 [${keyHint}]` : undefined}
                  onClick={() => handleTreasureClick(tid, ready, charge, maxChg)}
                >
                  <div>
                    🏺 {tDef.name.slice(0, 4)}
                    {(run.treasureTier ?? 0) > 0 ? `+${run.treasureTier}` : ''}
                  </div>
                  <small>{ready ? '✦ 祭出' : `${charge}/${maxChg}`}</small>
                </button>
              );
            })}
            {onRewindTurn && !run.pureMode && (run.rewindsLeft ?? 0) > 0 && run.turnSnapshot && (
              <button
                type="button"
                class="pile-mini-btn rewind-btn"
                disabled={combat.outcome !== 'ongoing' || enemyTurnBusy || combat.cardsPlayedThisTurn === 0}
                title="快捷键 [R] 掌天瓶 · 光阴回溯至本回合初"
                onClick={() => {
                  sfx.resonance();
                  setSelectedCardUid(null);
                  onRewindTurn();
                }}
              >
                ⏳ 回溯({run.rewindsLeft})
              </button>
            )}
          </div>
          <div class="sts2-end-row">
            <button
              type="button"
              class="btn btn-primary end-turn-btn sts2-end-turn-btn"
              title="快捷键 [E]"
              disabled={combat.outcome !== 'ongoing' || enemyTurnBusy}
              onClick={handleEndTurnClick}
            >
              {enemyTurnBusy ? '敌动中' : '结束回合'}
            </button>
            <div class="sts2-discard-col">
              <button
                type="button"
                class="sts2-pile-orb discard"
                title="点击检视弃牌堆"
                onClick={() => {
                  sfx.click();
                  setInspectPile('discard');
                }}
              >
                <strong>{combat.discardPile.length}</strong>
                <small>弃牌</small>
              </button>
              {combat.exhaustPile.length > 0 && (
                <button
                  type="button"
                  class="pile-mini-btn"
                  title="点击检视已消耗牌堆"
                  onClick={() => {
                    sfx.click();
                    setInspectPile('exhaust');
                  }}
                >
                  耗{combat.exhaustPile.length}
                </button>
              )}
            </div>
          </div>
        </aside>
      </section>

      {combat.pendingChoice && combat.outcome === 'ongoing' && (
        <div class="modal-backdrop sts2-choice-backdrop">
          <div class="panel modal-box sts2-choice-modal">
            <div class="sts2-choice-head">
              <div>
                <h3>{combat.pendingChoice.title}</h3>
                <p>{combat.pendingChoice.subtitle}</p>
              </div>
              <span class="sts2-choice-count">
                已选 {choicePicked.length} / {combat.pendingChoice.maxSelect}
              </span>
            </div>
            <div class="sts2-choice-cards">
              {combat.pendingChoice.cards.map((c) => {
                const picked = choicePicked.includes(c.uid);
                return (
                  <div
                    key={c.uid}
                    class={`sts2-choice-slot${picked ? ' is-picked' : ''}`}
                    onClick={() => {
                      sfx.cardSelect();
                      setChoicePicked((prev) => {
                        if (prev.includes(c.uid)) return prev.filter((id) => id !== c.uid);
                        if (prev.length >= combat.pendingChoice!.maxSelect) {
                          return [...prev.slice(1), c.uid];
                        }
                        return [...prev, c.uid];
                      });
                    }}
                  >
                    <CardView instance={c} run={run} selected={picked} />
                    {picked && (
                      <span class="sts2-picked-tag">
                        {combat.pendingChoice!.kind === 'scry'
                          ? '弃置'
                          : combat.pendingChoice!.kind === 'upgrade-hand'
                            ? '升阶+'
                            : combat.pendingChoice!.kind === 'copy-hand'
                              ? '复制'
                              : '焚毁'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <div class="sts2-choice-actions">
              <button
                type="button"
                class="btn btn-primary"
                disabled={choicePicked.length < combat.pendingChoice.minSelect}
                onClick={() => {
                  sfx.click();
                  onResolveChoice?.(choicePicked);
                  setChoicePicked([]);
                }}
              >
                {choicePicked.length === 0 && combat.pendingChoice.minSelect === 0
                  ? '全部保留 / 跳过'
                  : `确认选择（${choicePicked.length} 张）`}
              </button>
            </div>
          </div>
        </div>
      )}

      {inspectPile && (
        <div class="modal-backdrop" onClick={() => setInspectPile(null)}>
          <div class="panel modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px', flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>
                {inspectPile === 'draw'
                  ? `抽牌堆（${combat.drawPile.length} 张 · 已乱序防剧透）`
                  : inspectPile === 'discard'
                    ? `弃牌堆（${combat.discardPile.length} 张）`
                    : `已消耗牌堆（${combat.exhaustPile.length} 张）`}
              </h3>
              <button type="button" class="btn btn-sm" onClick={() => setInspectPile(null)}>关闭</button>
            </div>
            {(() => {
              const rawList =
                inspectPile === 'draw'
                  ? [...combat.drawPile].sort((a, b) => getCardDisplayName(a).localeCompare(getCardDisplayName(b), 'zh-CN'))
                  : inspectPile === 'discard'
                    ? combat.discardPile
                    : combat.exhaustPile;
              return rawList.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '12px 0' }}>此牌堆当前为空。</p>
              ) : (
                <div class="hand-grid">
                  {rawList.map((inst) => (
                    <CardView key={inst.uid} instance={inst} run={run} />
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {logOpen && (
        <div class="modal-backdrop" onClick={() => setLogOpen(false)}>
          <div class="panel modal-box" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>本场斗法战报</h3>
              <button type="button" class="btn btn-sm" onClick={() => setLogOpen(false)}>关闭</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: 'var(--muted)' }}>
              {combat.combatLog.map((line, i) => <div key={i}>{line}</div>)}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
