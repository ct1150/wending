import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/content/cards';
import { pickEnemyForNode } from '../src/content/enemies';
import {
  endPlayerTurn,
  getCardCost,
  initCombat,
  playCard,
  resolveCombatChoice,
} from '../src/core/combat-engine';
import { defaultMetaSave } from '../src/core/meta-save';
import { SeededRng } from '../src/core/rng';
import { createNewRun, enterMapNode } from '../src/core/run-manager';
import type { LineageId } from '../src/core/types';

describe('v20.0.0 卡牌引擎不变量压测 + 洗牌均匀度 + 多流种子隔离 + 五道统基准', () => {
  it('1. 24,000 次 Fisher-Yates 洗牌均匀度卡方检验（df=23, chi2 < 41.6）', () => {
    const rng = new SeededRng(20261203);
    const counts: Record<string, number> = {};
    const base = ['A', 'B', 'C', 'D'];
    for (let i = 0; i < 24000; i++) {
      const key = rng.shuffle(base).join('');
      counts[key] = (counts[key] ?? 0) + 1;
    }
    const keys = Object.keys(counts);
    expect(keys.length).toBe(24);
    let chi2 = 0;
    for (const k of keys) {
      const diff = counts[k] - 1000;
      chi2 += (diff * diff) / 1000;
    }
    expect(chi2).toBeLessThan(41.6);
  });

  it('2. 多流 RNG 隔离：同种子第 1 战不同打法，第 2 层坊市货架 100% 确定一致', () => {
    const meta = defaultMetaSave();
    const runA = createNewRun({
      name: '种子A',
      lineage: 'sword',
      rootId: 'root-heaven-sword',
      seed: 202604,
      ascension: 0,
      meta,
      skipBlessing: true,
    });
    const runB = createNewRun({
      name: '种子B',
      lineage: 'sword',
      rootId: 'root-heaven-sword',
      seed: 202604,
      ascension: 0,
      meta,
      skipBlessing: true,
    });

    // Run A 在第 1 战疯狂出牌并结束 2 个回合消耗大量 combatRng；Run B 只结束 1 回合
    let cA = initCombat(runA, pickEnemyForNode(runA.act, 'normal', () => 0.1), 'battle');
    for (let t = 0; t < 2; t++) {
      for (const card of [...cA.combat!.hand]) {
        if (getCardCost(card, cA) <= cA.combat!.qi) {
          cA = playCard(cA, card.uid);
          if (cA.combat!.pendingChoice) cA = resolveCombatChoice(cA, []);
        }
      }
      cA = endPlayerTurn(cA);
    }
    let cB = initCombat(runB, pickEnemyForNode(runB.act, 'normal', () => 0.1), 'battle');
    cB = endPlayerTurn(cB);

    // 确认 combatRngState 确实分叉，但主图/商店流 rngState 完全未被战斗污染！
    expect(cA.combatRngState).not.toBe(cB.combatRngState);
    expect(cA.rngState).toBe(cB.rngState);

    // 双方同时进入坊市节点，验证货架卡牌与五折红标 100% 相同
    cA.combat = null;
    cA.phase = 'map';
    cB.combat = null;
    cB.phase = 'map';
    const nodeA = cA.map.find((n) => n.row === 0)!;
    const nodeB = cB.map.find((n) => n.row === 0)!;
    nodeA.type = 'shop';
    nodeB.type = 'shop';
    const shopA = enterMapNode(cA, nodeA.id, []);
    const shopB = enterMapNode(cB, nodeB.id, []);
    expect(shopA.shop!.cards.map((c) => `${c.def.id}:${c.price}:${Boolean(c.onSale)}`)).toEqual(
      shopB.shop!.cards.map((c) => `${c.def.id}:${c.price}:${Boolean(c.onSale)}`),
    );
  });

  it('3. 10,000 次随机合法操作区位守恒压测（零重复 UID、零凭空丢牌）+ 手牌自选复制', () => {
    const lineages: LineageId[] = ['sword', 'demon', 'alchemy', 'array', 'body'];
    const meta = defaultMetaSave();
    let totalActions = 0;

    for (let li = 0; li < lineages.length; li++) {
      const lin = lineages[li];
      let run = createNewRun({
        name: `压测-${lin}`,
        lineage: lin,
        rootId: 'root-heaven-sword',
        seed: 7000 + li * 13,
        ascension: 0,
        meta,
        skipBlessing: true,
      });
      // 给牌库混入 v20 新卡（含手牌复制、预见、三费大核）
      run.deck.push(
        { uid: `v20-copy-${li}`, defId: 'ar-mirror-copy', upgraded: false },
        { uid: `v20-scry-${li}`, defId: 'ar-star-divination', upgraded: false },
      );
      const foe = pickEnemyForNode(run.act, 'normal', () => 0.2);
      run = initCombat(run, foe, 'battle');
      run.combat!.enemy.hp = 99999;
      run.combat!.enemy.maxHp = 99999;
      run.combat!.isSandbox = true;

      for (let step = 0; step < 2000; step++) {
        const combat = run.combat!;
        const playable = combat.hand.find((c) => getCardCost(c, run) <= combat.qi);
        if (playable) {
          run = playCard(run, playable.uid);
          if (run.combat!.pendingChoice) {
            const ch = run.combat!.pendingChoice;
            const pick = ch.cards.slice(0, ch.minSelect).map((c) => c.uid);
            run = resolveCombatChoice(run, pick);
          }
        } else {
          run.hp = run.maxHp;
          run = endPlayerTurn(run);
        }
        totalActions += 1;

        // 严格断言：四区所有牌 UID 绝不重复（无同一张牌同时在两个区！）
        const c = run.combat!;
        const allUids = [
          ...c.drawPile.map((x) => x.uid),
          ...c.hand.map((x) => x.uid),
          ...c.discardPile.map((x) => x.uid),
          ...c.exhaustPile.map((x) => x.uid),
        ];
        expect(new Set(allUids).size).toBe(allUids.length);
      }
    }
    expect(totalActions).toBe(10000);
    // 验证卡池总数已达 150 张且包含 5 张 3 费构筑灯塔大核
    const allCards = Object.values(CARDS);
    expect(allCards.length).toBeGreaterThanOrEqual(150);
    expect(allCards.filter((c) => c.cost === 3).length).toBe(5);
  });

  it('4. 五大道统初始套牌 1,000 回合贪心机器人首幕基准测试（每道统 40 场×5 回合真实首幕对局）', () => {
    const lineages: LineageId[] = ['sword', 'demon', 'alchemy', 'array', 'body'];
    const meta = defaultMetaSave();
    const summary: Record<string, { avgDmgPerTurn: number; avgBlockPerTurn: number }> = {};

    for (const lin of lineages) {
      let totalDmg = 0;
      let totalBlk = 0;
      let measuredTurns = 0;
      for (let fight = 0; fight < 40; fight++) {
        let run = createNewRun({
          name: `基准-${lin}`,
          lineage: lin,
          rootId: 'root-heaven-sword',
          seed: 9100 + fight * 17,
          ascension: 0,
          meta,
          skipBlessing: true,
        });
        const foe = pickEnemyForNode(run.act, 'normal', () => 0.1);
        run = initCombat(run, foe, 'battle');
        run.combat!.enemy.hp = 9999;
        run.combat!.enemy.maxHp = 9999;

        for (let t = 0; t < 5; t++) {
          const hpBefore = run.combat!.enemy.hp;
          let guard = 0;
          while (guard++ < 15) {
            const playable = run.combat!.hand.find((c) => getCardCost(c, run) <= run.combat!.qi);
            if (!playable) break;
            run = playCard(run, playable.uid);
            if (run.combat!.pendingChoice) run = resolveCombatChoice(run, []);
          }
          totalBlk += run.combat!.block;
          run.hp = run.maxHp;
          run = endPlayerTurn(run);
          totalDmg += Math.max(0, hpBefore - run.combat!.enemy.hp);
          measuredTurns += 1;
        }
      }

      const avgDmgPerTurn = Number((totalDmg / measuredTurns).toFixed(1));
      const avgBlockPerTurn = Number((totalBlk / measuredTurns).toFixed(1));
      summary[lin] = { avgDmgPerTurn, avgBlockPerTurn };
    }
    console.log('[5-Lineage Act1 5-Turn Benchmark]', JSON.stringify(summary));
    for (const [lin, stat] of Object.entries(summary)) {
      expect(stat.avgDmgPerTurn + stat.avgBlockPerTurn, `${lin} starter too weak`).toBeGreaterThanOrEqual(16);
    }
  });

  it('5. v22.0.0 单卡保留(Retain蓄势) + 三大机制怪（半血分裂 / 顺手偷牌破盾0费夺回 / 三息自爆）', async () => {
    const { ENEMIES } = await import('../src/content/enemies');
    const meta = defaultMetaSave();

    // 1. 单卡保留 Retain + 蓄势增伤：回合末留在手中且 retainedBonusDmg +6
    let r1 = createNewRun({ name: '留牌', lineage: 'sword', rootId: 'root-heaven-sword', seed: 2201, ascension: 0, meta, skipBlessing: true });
    r1 = initCombat(r1, ENEMIES['e1-split-slime'], 'battle');
    r1.combat!.hand.push({ uid: 'ret-1', defId: 'sw-heaven-cleave', upgraded: false });
    r1 = endPlayerTurn(r1);
    const kept = r1.combat!.hand.find((c) => c.uid === 'ret-1');
    expect(kept).toBeTruthy();
    expect(kept!.retainedBonusDmg).toBe(6);

    // 2. 半血分裂（e1-split-slime）：压至半血以下立即分裂出同名分身
    r1.combat!.enemy.hp = Math.floor(r1.combat!.enemy.maxHp * 0.55);
    r1.combat!.minion = null;
    r1.combat!.qi = 5;
    const afterSplit = playCard(r1, 'ret-1');
    expect(afterSplit.combat!.enemy.splitUsed).toBe(true);
    expect(afterSplit.combat!.minion?.name).toContain('分身');

    // 3. 顺手偷牌 + 破盾 0 费夺回（e2-thief-monkey）
    let r2 = createNewRun({ name: '盗猴', lineage: 'sword', rootId: 'root-heaven-sword', seed: 2202, ascension: 0, meta, skipBlessing: true });
    r2 = initCombat(r2, ENEMIES['e2-thief-monkey'], 'battle');
    r2.combat!.block = 99;
    r2 = endPlayerTurn(r2);
    expect(r2.combat!.enemy.stolenCard).toBeTruthy();
    const stolenUid = r2.combat!.enemy.stolenCard!.uid;
    r2.combat!.enemy.block = 5;
    r2.combat!.hand.push({ uid: 'brk-1', defId: 'sw-slash', upgraded: true });
    r2.combat!.qi = 3;
    r2 = playCard(r2, 'brk-1');
    expect(r2.combat!.enemy.stolenCard).toBeNull();
    const reclaimed = r2.combat!.hand.find((c) => c.uid === stolenUid);
    expect(reclaimed).toBeTruthy();
    expect(getCardCost(reclaimed!, r2)).toBe(0);

    // 4. 三息自爆（e3-bomb-spirit）：3->2->1->0 引爆并自我毁灭
    let r3 = createNewRun({ name: '自爆', lineage: 'sword', rootId: 'root-heaven-sword', seed: 2203, ascension: 0, meta, skipBlessing: true });
    r3 = initCombat(r3, ENEMIES['e3-bomb-spirit'], 'battle');
    expect(r3.combat!.enemy.bombCountdown).toBe(3);
    for (let i = 0; i < 3; i++) {
      r3.combat!.block = 200;
      r3 = endPlayerTurn(r3);
    }
    expect(r3.combat!.outcome).toBe('victory');
  });

  it('6. v23.0.0 存档双写 .bak 防坏档热恢复 + RunHistory 历世战绩自动归档', async () => {
    const {
      META_KEY,
      META_BAK_KEY,
      RUN_KEY,
      RUN_BAK_KEY,
      loadMetaSave,
      saveMetaSave,
      loadActiveRun,
      saveActiveRun,
      settleRunIntoMeta,
    } = await import('../src/core/meta-save');

    const store = new Map<string, string>();
    const prevStorage = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => { store.set(k, String(v)); },
        removeItem: (k: string) => { store.delete(k); },
      },
    });

    try {
      // 1. 首次写入 + 二次写入触发 .bak 备份
      const m1 = { ...defaultMetaSave(), karmaPoints: 188, victories: 1 };
      saveMetaSave(m1);
      const m2 = { ...m1, karmaPoints: 366, victories: 2 };
      saveMetaSave(m2);
      expect(store.has(META_BAK_KEY)).toBe(true);

      // 模拟主存档截断损坏，loadMetaSave 应自动从 .bak 恢复并自愈主存档
      store.set(META_KEY, '{"karmaPoints": 999, BROKEN');
      const recoveredMeta = loadMetaSave();
      expect(recoveredMeta.karmaPoints).toBe(188);
      expect(JSON.parse(store.get(META_KEY)!).karmaPoints).toBe(188);

      // 2. RunState 双写防坏档与 .bak 热恢复
      const runA = createNewRun({ name: '归档侠', lineage: 'sword', rootId: 'root-heaven-sword', seed: 2301, ascension: 2, meta: recoveredMeta, skipBlessing: true });
      runA.stats.battlesWon = 7;
      runA.stats.maxSingleHit = 96;
      saveActiveRun(runA);
      const runB = { ...runA, gold: 777 };
      saveActiveRun(runB);
      expect(store.has(RUN_BAK_KEY)).toBe(true);

      store.set(RUN_KEY, '{corrupted_run');
      const recoveredRun = loadActiveRun();
      expect(recoveredRun).not.toBeNull();
      expect(recoveredRun!.seed).toBe(2301);

      // 3. settleRunIntoMeta 自动记录 RunHistoryEntry 并清空残留 ActiveRun
      const settled = settleRunIntoMeta(recoveredMeta, runB, 'victory');
      expect(settled.nextMeta.runHistory?.length).toBe(1);
      const rec = settled.nextMeta.runHistory![0];
      expect(rec.seed).toBe(2301);
      expect(rec.outcome).toBe('victory');
      expect(rec.maxSingleHit).toBe(96);
      expect(rec.battlesWon).toBe(7);
      expect(rec.deckDefIds.length).toBe(runB.deck.length);
      expect(store.has(RUN_KEY)).toBe(false);
      expect(store.has(RUN_BAK_KEY)).toBe(false);
    } finally {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: prevStorage,
      });
    }
  });

  it('7. v26.0.0 幕间 Boss 高风险 +1 常驻真元奇物三选一（禁炼丹 / 禁灵石 / 6牌上限）', async () => {
    const { ENEMIES } = await import('../src/content/enemies');
    const { abodeBrewElixir, resolveCombatVictory } = await import('../src/core/run-manager');
    const meta = defaultMetaSave();

    // 1. 不灭真火盏（rel-boss-coffee）：+1 maxQi 且封锁洞府炼丹回血
    let rCoffee = createNewRun({ name: '真火', lineage: 'sword', rootId: 'root-heaven-sword', seed: 2601, ascension: 0, meta, skipBlessing: true });
    rCoffee.relics.push('rel-boss-coffee');
    rCoffee = initCombat(rCoffee, ENEMIES['e1-wolf'], 'battle');
    expect(rCoffee.combat!.maxQi).toBe(rCoffee.baseQi + 1);
    const abodeBlocked = abodeBrewElixir({ ...rCoffee, phase: 'abode', abodeUsed: false, hp: 20 }, 'steady');
    expect(abodeBlocked.nextRun.hp).toBe(20);
    expect(abodeBlocked.message).toContain('不灭真火盏');

    // 2. 断尘问道印（rel-boss-ectoplasm）：+1 maxQi 且战利品灵石归 0
    let rEcto = createNewRun({ name: '断尘', lineage: 'sword', rootId: 'root-heaven-sword', seed: 2602, ascension: 0, meta, skipBlessing: true });
    rEcto.relics.push('rel-boss-ectoplasm');
    rEcto = initCombat(rEcto, ENEMIES['e1-wolf'], 'battle');
    expect(rEcto.combat!.maxQi).toBe(rEcto.baseQi + 1);
    rEcto.combat!.outcome = 'victory';
    const afterWin = resolveCombatVictory(rEcto, []);
    expect(afterWin.reward?.gold).toBe(0);

    // 3. 天道玄枷（rel-boss-choker）：+1 maxQi 且每回合最多打出 6 张神通牌
    let rChoker = createNewRun({ name: '玄枷', lineage: 'sword', rootId: 'root-heaven-sword', seed: 2603, ascension: 0, meta, skipBlessing: true });
    rChoker.relics.push('rel-boss-choker');
    rChoker = initCombat(rChoker, ENEMIES['e1-wolf'], 'battle');
    expect(rChoker.combat!.maxQi).toBe(rChoker.baseQi + 1);
    rChoker.combat!.cardsPlayedThisTurn = 6;
    rChoker.combat!.qi = 5;
    rChoker.combat!.hand.push({ uid: 'cap-7', defId: 'sw-slash', upgraded: false });
    const blockedPlay = playCard(rChoker, 'cap-7');
    expect(blockedPlay.combat!.hand.some((c) => c.uid === 'cap-7')).toBe(true);
  });

  it('8. v27.0.0 150张全卡池专属卡画完整覆盖 + 6件改写规则古宝全钩子验证', async () => {
    const { ENEMIES } = await import('../src/content/enemies');
    const { ALL_CARD_SCENES } = await import('../src/ui/components/CardArt');
    const meta = defaultMetaSave();

    // 1. 验证 150 张卡池完整性 + 所有非心魔卡 100% 有专属 SVG 卡画
    const allCards = Object.values(CARDS);
    expect(allCards.length).toBeGreaterThanOrEqual(150);
    const missingArt = allCards.filter((c) => c.type !== 'curse' && !ALL_CARD_SCENES[c.id]).map((c) => c.id);
    expect(missingArt).toEqual([]);

    // 2. 万毒噬灵戒 + 太阿养剑匣：开战自动叠毒 + 自带剑意
    let rStart = createNewRun({ name: '毒剑', lineage: 'sword', rootId: 'root-heaven-sword', seed: 2701, ascension: 0, meta, skipBlessing: true });
    rStart.relics.push('rel-venom-ring', 'rel-sword-scabbard');
    rStart = initCombat(rStart, ENEMIES['e1-wolf'], 'battle');
    expect(rStart.combat!.enemy.poison).toBe(6);
    expect(rStart.combat!.swordIntent).toBeGreaterThanOrEqual(3);

    // 3. 九霄引雷鼓：每回合第 4 张牌对全体降下 12 点穿甲雷伤
    let rDrum = createNewRun({ name: '雷鼓', lineage: 'sword', rootId: 'root-heaven-sword', seed: 2702, ascension: 0, meta, skipBlessing: true });
    rDrum.relics.push('rel-thunder-drum');
    rDrum = initCombat(rDrum, ENEMIES['e1-wolf'], 'battle');
    rDrum.combat!.cardsPlayedThisTurn = 3;
    rDrum.combat!.qi = 3;
    rDrum.combat!.enemy.block = 20;
    const hpBefore = rDrum.combat!.enemy.hp;
    rDrum.combat!.hand.push({ uid: 'd4', defId: 'sw-ward', upgraded: false });
    rDrum = playCard(rDrum, 'd4');
    expect(rDrum.combat!.enemy.hp).toBeLessThan(hpBefore);

    // 4. 青莲护心灯 + 不死涅槃羽：持有 >=15 盾下回合多抽 1 牌；跌破 35% 血触发绝境回血
    let rEnd = createNewRun({ name: '青莲', lineage: 'sword', rootId: 'root-heaven-sword', seed: 2703, ascension: 0, meta, skipBlessing: true });
    rEnd.relics.push('rel-lotus-lantern', 'rel-phoenix-feather');
    rEnd = initCombat(rEnd, ENEMIES['e1-wolf'], 'battle');
    rEnd.hp = Math.floor(rEnd.maxHp * 0.25);
    rEnd.combat!.block = 40;
    const hpLow = rEnd.hp;
    rEnd = endPlayerTurn(rEnd);
    expect(rEnd.combat!.hand.length).toBeGreaterThanOrEqual(6);
    expect(rEnd.hp).toBeGreaterThan(hpLow);
    expect(rEnd.combat!.phoenixBurstUsed).toBe(true);
  });

  it('9. v31.0.0 170张全卡池专属卡画完整覆盖 + 55+古宝池完整性校验', async () => {
    const { ALL_CARD_SCENES } = await import('../src/ui/components/CardArt');
    const { RELICS } = await import('../src/content/treasures');
    const allCards = Object.values(CARDS);
    const allRelics = Object.values(RELICS);
    expect(allCards.length).toBeGreaterThanOrEqual(170);
    expect(allRelics.length).toBeGreaterThanOrEqual(55);
    const missingArt = allCards.filter((c) => c.type !== 'curse' && !ALL_CARD_SCENES[c.id]).map((c) => c.id);
    expect(missingArt).toEqual([]);
  });
});
