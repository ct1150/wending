import { describe, expect, it } from 'vitest';
import { getUnlockedRewardCardPool } from '../src/content/cards';
import { ENEMIES, pickEnemyForNode } from '../src/content/enemies';
import { describeStatusTag, extractCardGlossary } from '../src/content/glossary';
import {
  endPlayerTurn,
  getCardCost,
  getDynamicCardDescription,
  initCombat,
  playCard,
  previewResonance,
  useConsumable,
} from '../src/core/combat-engine';
import { generateActMap, getReachableNodeIds } from '../src/core/map-generator';
import { defaultMetaSave, settleRunIntoMeta } from '../src/core/meta-save';
import { SeededRng } from '../src/core/rng';
import {
  abodeBrewElixir,
  abodePurgeCard,
  abodeUpgradeOrEnchant,
  auctionAmbushBuyer,
  chooseStartingBlessing,
  claimBreakthroughLaw,
  claimSecondaryMethod,
  claimSupremeLaw,
  claimTrueSpirit,
  createNewRun,
  enterMapNode,
  finishRewardAndAdvance,
  getDailyChallengeConfig,
  resolveCombatVictory,
  rollCardChoices,
  rollStartingBlessings,
} from '../src/core/run-manager';
import type { ActNumber, RunState } from '../src/core/types';

describe('凡人三部曲 · 三幕九卷平行天书 + 隐藏第四幕地图与敌群完整性', () => {
  it('第 1~9 平行卷与第 10 卷凌霄天庭均生成连通灵脉图且每卷拥有专属精英/凶煞/镇关强敌', () => {
    const rng = new SeededRng(42);
    const remnant = {
      generation: 1,
      name: '韩立',
      lineage: 'sword' as const,
      act: 5 as const,
      stage: 2 as const,
      deathCause: '圣岛力战',
      leftTreasureId: 'tr-sword-box',
    };

    for (let a = 1; a <= 10; a++) {
      const act = a as ActNumber;
      const map = generateActMap(act, rng, remnant);
      expect(map.some((n) => n.type === 'boss')).toBe(true);
      if (act <= 9) {
        // 10 步动态灵脉：row 0~8 探索 + row 9 守关 Boss；最左起步节点恒为斗法；至少 2 处天机迷雾
        expect(Math.max(...map.map((n) => n.row))).toBe(9);
        const row0 = map.filter((n) => n.row === 0).sort((x, y) => x.col - y.col);
        expect(row0[0].type).toBe('battle');
        expect(map.filter((n) => n.type === 'mystery').length).toBeGreaterThanOrEqual(2);
        expect(map.some((n) => n.type === 'fury-elite')).toBe(true);
      } else {
        expect(map.length).toBe(5);
      }
      if (act >= 4 && act <= 6) expect(map.some((n) => n.type === 'remnant')).toBe(true);
      for (const node of map) {
        if (node.type !== 'boss') expect(node.nextIds.length).toBeGreaterThan(0);
      }
      expect(getReachableNodeIds(map, null).length).toBeGreaterThanOrEqual(1);

      const boss = pickEnemyForNode(act, 'boss', () => 0.3);
      expect(boss.act).toBe(act);
      const elite = pickEnemyForNode(act, 'elite', () => 0.3);
      expect(elite.act).toBe(act);
      const fury = pickEnemyForNode(act, 'fury', () => 0.3);
      expect(fury.act).toBe(act);
      expect(fury.tier).toBe('fury');
    }

    // 严格校验全游戏 53 位敌人：零重名、零克隆前缀、100% 拥有独一无二专属法则 ID！
    const allEnemies = Object.values(ENEMIES);
    expect(allEnemies.length).toBeGreaterThanOrEqual(53);
    const names = new Set(allEnemies.map((e) => e.name));
    expect(names.size).toBe(allEnemies.length);
    expect(allEnemies.every((e) => !e.name.startsWith('🔥狂暴·'))).toBe(true);
    expect(allEnemies.every((e) => Boolean(e.trait))).toBe(true);
    const traitIds = new Set(allEnemies.map((e) => e.trait!.id));
    expect(traitIds.size).toBe(allEnemies.length);
  });

  it('开局随机抽取人界三卷之一，天命赐福 1 稳 + 2 险 + 1 狂野，并支持狂野天道试炼模式', () => {
    const meta = defaultMetaSave();
    const acts = new Set<number>();
    for (let seed = 1; seed <= 60; seed++) {
      const r = createNewRun({ name: '韩立', lineage: 'sword', rootId: 'root-heaven-sword', seed, ascension: 0, meta });
      expect(r.stage).toBe(1);
      expect([1, 2, 3]).toContain(r.act);
      expect(r.heavenKeys).toEqual([]);
      acts.add(r.act);
    }
    // 三卷平行人界长卷均能被随机抽中
    expect(acts.size).toBe(3);

    const blessings = rollStartingBlessings(new SeededRng(77));
    expect(blessings.length).toBe(4);
    expect(new Set(blessings.map((b) => b.id)).size).toBe(4);

    let run = createNewRun({
      name: '狂野韩立',
      lineage: 'sword',
      rootId: 'root-heaven-sword',
      seed: 101,
      ascension: 0,
      meta,
      runMode: 'wild',
      mutators: ['mut-chaos-snecko', 'mut-bounty-fiend'],
    });
    expect(run.runMode).toBe('wild');
    expect(run.mutators).toEqual(expect.arrayContaining(['mut-chaos-snecko', 'mut-bounty-fiend']));
    run = chooseStartingBlessing(run, run.blessingOptions![0].id, meta);
    expect(run.phase).toBe('map');
  });
});

describe('单一气血、真灵血脉、三大至尊法则与白话词条解析', () => {
  it('准确判定七大灵印相生共鸣并自动提取卡牌白话词条注释', () => {
    expect(previewResonance(['wood'], 'fire', false)?.name).toContain('木火相生');
    expect(previewResonance(['metal'], 'thunder', false)?.name).toContain('金雷引煞');
    expect(previewResonance(['earth'], 'metal', false)?.name).toContain('厚土孕剑');
    expect(previewResonance(['water'], 'wood', false)?.name).toContain('寒泉滋荣');
    expect(previewResonance(['earth'], 'water', false)?.name).toContain('山泽通气');
    expect(previewResonance(['sha'], 'sha', false)?.name).toContain('魔威滔天');
    expect(previewResonance(['metal', 'wood'], 'water', true)?.name).toContain('五行混元');

    const gl = extractCardGlossary({ uid: 't1', defId: 'sw-x-zhuxian', upgraded: false });
    expect(gl.entries.some((e) => e.term === 'X费')).toBe(true);
    expect(gl.entries.some((e) => e.term === '剑意')).toBe(true);
    expect(gl.comboTip).toContain('雷印连招');
    expect(describeStatusTag('poison', 6).title).toContain('丹毒');
  });

  it('五色孔雀突破 4 格灵印槽，时间法则触发光阴重影双发，轮回法则逆转必死伤害', () => {
    const meta = defaultMetaSave();
    let run = createNewRun({
      name: '厉飞雨',
      lineage: 'sword',
      rootId: 'root-heaven-sword',
      seed: 2027,
      ascension: 0,
      meta,
      skipBlessing: true,
    });
    run.stage = 3;
    run.act = 7;
    run.baseQi = 5;
    run.trueSpirit = 'spirit-peacock';
    run.supremeLaw = 'supreme-time';

    run = initCombat(run, ENEMIES['e7-boss-xiaojinhan'], 'boss');
    // 五色孔雀拥有 4 格灵印槽！
    expect(run.combat!.maxSealSlots).toBe(4);

    // 时间法则：本回合第 1 张非消耗神通自动凝聚【光阴重影】结算 2 次！
    const enemyHpBefore = run.combat!.enemy.hp;
    run.combat!.hand.push({ uid: 't-slash', defId: 'sw-slash', upgraded: true });
    run = playCard(run, 't-slash');
    expect(run.combat!.firstNonExhaustEchoDone).toBe(true);
    expect(run.combat!.enemy.hp).toBeLessThan(enemyHpBefore - 20);

    // 切换轮回法则测试致命一击 50% 气血逆转重生
    run.supremeLaw = 'supreme-samsara';
    run.combat!.enemy.intentIdx = 1;
    run.hp = 1;
    run.combat!.block = 0;
    run = endPlayerTurn(run);
    expect(run.combat!.samsaraReviveUsed).toBe(true);
    expect(run.hp).toBeGreaterThanOrEqual(Math.floor(run.maxHp * 0.45));
    expect(run.combat!.outcome).toBe('ongoing');
  });

  it('支持 X 费诛仙剑、辅修毒剑联动、燃血丹符、Boss 二阶段与替死木偶', () => {
    const meta = defaultMetaSave();
    let run = createNewRun({
      name: '毒剑仙',
      lineage: 'sword',
      rootId: 'root-heaven-sword',
      seed: 1001,
      ascension: 0,
      meta,
      skipBlessing: true,
    });
    run.secondaryMethod = 'method-venom-sword';
    run.consumables = ['con-berserk-pill', 'con-revive-doll'];

    // 验证六道极圣分魂的【封灵魔瘴】锁灵印槽
    const elderCombat = initCombat(run, ENEMIES['e2-elite-elder'], 'elite');
    expect(elderCombat.combat!.maxSealSlots).toBe(2);

    // 验证萧晋寒【玄冰冻元仙域】（首回合冻 1 费，打满 2 牌破冰返还）与岁月道兵【光阴六限】
    const frostCombat = initCombat(run, ENEMIES['e7-boss-xiaojinhan'], 'boss');
    expect(frostCombat.combat!.frostQiFrozen).toBe(true);

    let timeCombat = initCombat(run, ENEMIES['e8-time-soldier'], 'elite');
    timeCombat.combat!.qi = 10;
    for (let k = 0; k < 7; k++) {
      timeCombat.combat!.hand.push({ uid: `ts-${k}`, defId: 'sw-flying', upgraded: false });
      timeCombat = playCard(timeCombat, `ts-${k}`);
    }
    expect(timeCombat.combat!.cardsPlayedThisTurn).toBe(6);
    expect(timeCombat.combat!.turnLocked).toBe(true);

    run = initCombat(run, ENEMIES['e2-boss-demon'], 'boss');
    expect(run.combat!.enemy.trait?.id).toBe('soul-parasite');

    const hpBefore = run.hp;
    const qiBefore = run.combat!.qi;
    run = useConsumable(run, 0);
    expect(run.hp).toBe(hpBefore - 6);
    expect(run.combat!.qi).toBe(qiBefore + 2);

    run.combat!.hand.push({ uid: 'x-sword', defId: 'sw-x-zhuxian', upgraded: true });
    run = playCard(run, 'x-sword');
    expect(run.combat!.qi).toBe(0);
    expect(run.combat!.enemy.poison).toBeGreaterThanOrEqual(8);

    run.combat!.enemy.hp = Math.floor(run.combat!.enemy.maxHp * 0.45);
    run.combat!.qi = 2;
    run.combat!.hand.push({ uid: 'poke', defId: 'sw-slash', upgraded: false });
    run = playCard(run, 'poke');
    expect(run.combat!.enemy.phase2Triggered).toBe(true);

    run.hp = 1;
    run.combat!.block = 0;
    run = endPlayerTurn(run);
    expect(run.hp).toBeGreaterThan(10);
    expect(run.combat!.outcome).toBe('ongoing');
  });

  it('支持涅槃真火复活与渡劫天雷撑过波次成功', () => {
    const meta = defaultMetaSave();
    let run = createNewRun({
      name: '阵爆师',
      lineage: 'array',
      rootId: 'root-xuanwu',
      seed: 555,
      ascension: 0,
      meta,
      skipBlessing: true,
    });
    run = initCombat(run, ENEMIES['e3-elite-phoenix'], 'elite');
    run.combat!.arrays = [
      { id: 'a1', name: '阵一', damagePerTurn: 5, blockPerTurn: 5, poisonPerTurn: 0 },
      { id: 'a2', name: '阵二', damagePerTurn: 5, blockPerTurn: 5, poisonPerTurn: 0 },
    ];
    run.combat!.enemy.hp = 30;
    run.combat!.hand.push({ uid: 'boom', defId: 'ar-detonate-arrays', upgraded: true });
    run = playCard(run, 'boom');
    expect(run.combat!.enemy.rebirthUsed).toBe(true);
    expect(run.combat!.enemy.hp).toBeGreaterThan(0);

    run = initCombat(run, ENEMIES['e1-boss-tribulation'], 'boss');
    run.hp = 999;
    run.maxHp = 999;
    for (let i = 0; i < 6; i++) {
      run.combat!.block = 100;
      run = endPlayerTurn(run);
    }
    expect(run.combat?.outcome).toBe('tribulation-survived');
  });
});

describe('三幕飞升、掌天秘钥与隐藏第四幕斩时间道祖结局', () => {
  it('第一幕破界飞升灵界随机抽卷；第三幕无秘钥证道大罗，集齐三钥破南天门进第四幕斩古或今', () => {
    let meta = defaultMetaSave();
    let run = createNewRun({
      name: '韩跑跑',
      lineage: 'sword',
      rootId: 'root-heaven-sword',
      seed: 888,
      ascension: 0,
      meta,
      skipBlessing: true,
    });

    // 模拟第一幕（第 3 平行卷）破开空间节点飞升灵界！
    run.stage = 1;
    run.act = 3;
    run.stats.maxSingleHit = 95;
    run = initCombat(run, ENEMIES['e3-boss-ascension'], 'boss');
    run.combat!.enemy.hp = 0;
    run.combat!.outcome = 'victory';
    run.stats.tribulationsSlain = 1;

    run = resolveCombatVictory(run, meta.achievements);
    expect(run.phase).toBe('breakthrough');
    expect(run.reward?.trueSpiritChoices?.length).toBe(3);
    // 飞升灵界洗礼：基础牌全部自动升级！
    expect(run.deck.filter((c) => c.defId === 'sw-slash').every((c) => c.upgraded)).toBe(true);

    run = claimTrueSpirit(run, 'spirit-roc');
    run = claimSecondaryMethod(run, 'method-venom-sword');
    const rolled = rollCardChoices(run, new SeededRng(7), 20);
    expect(rolled.some((c) => c.lineage === 'alchemy')).toBe(true);
    if (run.reward?.lawChoices?.length) {
      run = claimBreakthroughLaw(run, run.reward.lawChoices[0].id);
    }
    run = finishRewardAndAdvance(run, meta);
    expect(run.stage).toBe(2);
    expect([4, 5, 6]).toContain(run.act);
    expect(run.map.some((n) => n.type === 'mystery')).toBe(true);

    // 第三幕关底：未集齐三钥 → 常规证道大罗通关
    let noKey: RunState = structuredClone(run);
    noKey.stage = 3;
    noKey.act = 9;
    noKey.heavenKeys = ['crimson'];
    noKey = initCombat(noKey, ENEMIES['e9-boss-jiaosan'], 'boss');
    noKey.combat!.enemy.hp = 0;
    noKey.combat!.outcome = 'victory';
    noKey = resolveCombatVictory(noKey, meta.achievements);
    expect(noKey.phase).toBe('victory');
    expect(noKey.realm).toBe('daluo');

    // 第三幕关底：集齐赤血·青木·玄金三钥 → 轰开南天门进入隐藏第四幕
    run.stage = 3;
    run.act = 8;
    run.heavenKeys = ['crimson', 'verdant', 'golden'];
    run = initCombat(run, pickEnemyForNode(8, 'boss', () => 0.3), 'boss');
    run.combat!.enemy.hp = 0;
    run.combat!.outcome = 'victory';
    run = resolveCombatVictory(run, meta.achievements);
    expect(run.phase).toBe('breakthrough');
    expect(run.reward?.worldAscensionTitle).toContain('南天门');
    if (run.reward?.lawChoices?.length) run = claimBreakthroughLaw(run, run.reward.lawChoices[0].id);
    if (run.reward?.supremeLawChoices?.length) run = claimSupremeLaw(run, run.reward.supremeLawChoices[0].id);
    run = finishRewardAndAdvance(run, meta);
    expect(run.stage).toBe(4);
    expect(run.act).toBe(10);
    expect(run.map.length).toBe(5);

    // 三钥共鸣唤醒时间道祖【古或今】混沌终极态！
    run = initCombat(run, ENEMIES['e9-boss-guhuojin'], 'boss');
    expect(run.combat!.enemy.name).toContain('混沌终极');
    // 验证实时动态卡面数值在仙界（1.68x + 雷鹏1.2x）下自动放大并标记 boosted
    const dyn = getDynamicCardDescription({ uid: 'd1', defId: 'sw-slash', upgraded: true }, undefined, run);
    expect(dyn.boosted).toBe(true);
    expect(dyn.text).not.toContain('造成 10 点');

    // 验证 Boss 二阶段破境锁血护道（单次超高伤害不会跳过 50% 二阶段，且破境当回合追加伤害保底不低于 22% 气血）
    run.combat!.hand.push(
      { uid: 'nuke1', defId: 'dm-xuantian-slash', upgraded: true },
      { uid: 'nuke2', defId: 'dm-xuantian-slash', upgraded: true },
    );
    run.combat!.qi = 4;
    run.combat!.damageBoostPct = 15000;
    run = playCard(run, 'nuke1');
    expect(run.combat!.enemy.phase2Triggered).toBe(true);
    expect(run.combat!.enemy.hp).toBe(Math.ceil(run.combat!.enemy.maxHp * 0.5));
    run = playCard(run, 'nuke2');
    expect(run.combat!.enemy.hp).toBeGreaterThanOrEqual(Math.ceil(run.combat!.enemy.maxHp * 0.22));

    run.combat!.enemy.hp = 0;
    run.combat!.outcome = 'victory';
    run = resolveCombatVictory(run, meta.achievements);
    expect(run.phase).toBe('victory');
    expect(run.realm).toBe('dao-ancestor');

    const settled = settleRunIntoMeta(meta, run, 'true-victory');
    meta = settled.nextMeta;
    expect(settled.newAchievements).toContain('ach-true-ending');
    const poolAfter = getUnlockedRewardCardPool(meta.achievements);
    expect(poolAfter.some((c) => c.id === 'nu-four-swords-formation')).toBe(true);
  });

  it('百年拍卖截胡、洞府闭关与每日天机稳定运作', () => {
    const d1 = getDailyChallengeConfig('2026-11-27');
    const d2 = getDailyChallengeConfig('2026-11-27');
    expect(d1.seed).toBe(d2.seed);

    const meta = defaultMetaSave();
    let run = createNewRun({
      name: '劫修',
      lineage: 'demon',
      rootId: 'root-demon-fetus',
      seed: 333,
      ascension: 0,
      meta,
      skipBlessing: true,
    });
    run.phase = 'auction';
    run.auction = {
      lots: [
        { id: 'l1', name: '龙血果', description: '测试', price: 90, kind: 'maxhp', refId: '24', claimed: false },
      ],
      settled: false,
    };
    const maxHpBefore = run.maxHp;
    run = auctionAmbushBuyer(run);
    expect(run.maxHp).toBe(maxHpBefore + 24);
    expect(run.phase).toBe('combat');

    run.phase = 'abode';
    run.abodeUsed = false;
    run.materials.push('swift');
    run = abodeUpgradeOrEnchant(run, run.deck[0].uid, 'swift');
    expect(run.deck[0].enchant).toBe('swift');

    run.abodeUsed = false;
    run.consumables = [];
    const brew = abodeBrewElixir(run, 'steady');
    expect(brew.nextRun.consumables.length).toBe(1);

    run = brew.nextRun;
    run.abodeUsed = false;
    const lenBefore = run.deck.length;
    run = abodePurgeCard(run, run.deck[1].uid);
    expect(run.deck.length).toBe(lenBefore - 1);
  });

  it('全卡组 92 张神通/衍生丸/心魔卡 100% 拥有一对一专属重绘插画，零兜底缺漏', async () => {
    const { CARDS } = await import('../src/content/cards');
    const { ALL_CARD_SCENES } = await import('../src/ui/components/CardArt');
    const allCardIds = Object.keys(CARDS);
    expect(allCardIds.length).toBeGreaterThanOrEqual(92);
    for (const cid of allCardIds) {
      expect(typeof ALL_CARD_SCENES[cid], `missing bespoke card art for ${cid}`).toBe('function');
    }
    // 校验每张插画函数源码不完全雷同（无直接共用同一函数引用）
    const uniqueFns = new Set(allCardIds.map((cid) => ALL_CARD_SCENES[cid]));
    expect(uniqueFns.size).toBe(allCardIds.length);
  });

  it('天机迷雾按种子确定性揭晓，且邪道质变古宝真正改写规则', () => {
    const meta = defaultMetaSave();
    const base = createNewRun({ name: '迷雾', lineage: 'sword', rootId: 'root-heaven-sword', seed: 4242, ascension: 0, meta, skipBlessing: true });
    base.phase = 'map';
    const target = base.map.find((n) => n.row === 0)!;
    target.type = 'mystery';
    const outcomes = new Set<string>();
    for (let k = 0; k < 2; k++) {
      const r = enterMapNode(structuredClone(base), target.id, []);
      expect(['event', 'shop', 'combat']).toContain(r.phase);
      outcomes.add(r.phase + '|' + (r.map.find((n) => n.id === target.id)!.revealedType ?? ''));
    }
    expect(outcomes.size).toBe(1);

    // 腐化血魔典：运转类神通 0 费
    const warped: RunState = structuredClone(base);
    warped.relics.push('rel-corrupt-tome');
    expect(getCardCost({ uid: 'f1', defId: 'sw-focus', upgraded: false }, warped)).toBe(0);
    expect(getCardCost({ uid: 'f1', defId: 'sw-focus', upgraded: false }, base)).toBe(1);

    // 大衍幻世魔瞳：多抽牌且费用 0~2 随机
    const eye: RunState = structuredClone(base);
    eye.relics.push('rel-chaos-eye');
    const eyeCombat = initCombat(eye, pickEnemyForNode(eye.act, 'normal', () => 0.2), 'battle');
    const plainCombat = initCombat(structuredClone(base), pickEnemyForNode(base.act, 'normal', () => 0.2), 'battle');
    expect(eyeCombat.combat!.hand.length).toBeGreaterThan(plainCombat.combat!.hand.length);
    for (const c of eyeCombat.combat!.hand) {
      const cost = getCardCost(c, eyeCombat);
      expect(cost).toBeGreaterThanOrEqual(0);
      expect(cost).toBeLessThanOrEqual(3);
    }
  });

  it('五阶玄天钻晶卡体系与轻量演义剧情（开卷判词 / Boss台词 / 百世道纪）完整运作', async () => {
    const { CARDS } = await import('../src/content/cards');
    const { ACT_PROLOGUES, buildDaoChronicle, getEnemyBark } = await import('../src/content/story');

    const supremeCards = Object.values(CARDS).filter((c) => c.rarity === 'supreme');
    expect(supremeCards.length).toBe(12);

    for (let a = 1; a <= 10; a++) {
      const p = ACT_PROLOGUES[a as ActNumber];
      expect(p.couplet.length).toBeGreaterThan(6);
      expect(p.lore.length).toBeGreaterThan(15);
    }

    expect(getEnemyBark('e9-boss-guhuojin', 'boss', 'intro', 'sword')).toContain('青竹蜂云剑');
    expect(getEnemyBark('e9-boss-guhuojin', 'boss', 'phase2')).toContain('时间法则');

    const meta = defaultMetaSave();
    const run = createNewRun({ name: '韩立', lineage: 'sword', rootId: 'root-heaven-sword', seed: 99, ascension: 0, meta, skipBlessing: true });
    run.phase = 'victory';
    run.stage = 4;
    run.act = 10;
    run.realm = 'dao-ancestor';
    const chronicle = buildDaoChronicle(run);
    expect(chronicle.length).toBeGreaterThanOrEqual(2);
    expect(chronicle.join('')).toContain('古或今');
  });

  it('轮回殿道果天赋树、纯净模式、存档码导入导出与实时斩杀预演闭环运作', async () => {
    const { buyMetaTalent, exportMetaSaveCode, importMetaSaveCode } = await import('../src/core/meta-save');
    const { previewCardDamage } = await import('../src/core/combat-engine');
    const { ASCENSION_TIERS } = await import('../src/content/methods');

    expect(ASCENSION_TIERS.length).toBe(20);

    let meta = defaultMetaSave();
    meta.karmaPoints = 300;
    meta = buyMetaTalent(meta, 'gold')!;
    meta = buyMetaTalent(meta, 'hp')!;
    expect(meta.talents?.gold).toBe(1);
    expect(meta.talents?.hp).toBe(1);

    // 导出与导入存档码闭环
    const code = exportMetaSaveCode(meta);
    expect(code.startsWith('BW12:')).toBe(true);
    const parsed = importMetaSaveCode(code);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.meta.talents?.gold).toBe(1);
      expect(parsed.meta.karmaPoints).toBe(meta.karmaPoints);
    }

    // 常规局享受天赋，纯净模式跳过天赋
    const boosted = createNewRun({ name: '天赋', lineage: 'sword', rootId: 'root-heaven-sword', seed: 123, ascension: 5, meta });
    const pure = createNewRun({ name: '纯净', lineage: 'sword', rootId: 'root-heaven-sword', seed: 123, ascension: 0, meta, pureMode: true });
    expect(boosted.gold).toBe(75);
    expect(pure.gold).toBe(60);
    expect(boosted.shaCorruption).toBe(15);

    // 实时伤害与斩杀预演
    let combatRun = initCombat(pure, pickEnemyForNode(pure.act, 'normal', () => 0.1), 'battle');
    combatRun.combat!.enemy.hp = 5;
    combatRun.combat!.enemy.block = 0;
    const prev = previewCardDamage(combatRun, { uid: 'p1', defId: 'sw-slash', upgraded: true });
    expect(prev).not.toBeNull();
    expect(prev!.totalDamage).toBeGreaterThanOrEqual(10);
    expect(prev!.willKill).toBe(true);
  });

  it('第五大道统体修、Boss Rush 五战模式与掌天瓶光阴回溯完整运作', async () => {
    const { CARDS } = await import('../src/content/cards');
    const { rewindCombatTurn } = await import('../src/core/combat-engine');
    expect(Object.keys(CARDS).length).toBeGreaterThanOrEqual(108);

    const meta = defaultMetaSave();
    let bodyRun = createNewRun({
      name: '梵圣韩立',
      lineage: 'body',
      rootId: 'root-xuanwu',
      seed: 777,
      ascension: 0,
      meta,
      skipBlessing: true,
    });
    expect(bodyRun.rewindsLeft).toBe(3);
    bodyRun = initCombat(bodyRun, pickEnemyForNode(bodyRun.act, 'normal', () => 0.1), 'battle');
    expect(bodyRun.combat!.counterAura).toBeGreaterThanOrEqual(4);
    const qiStart = bodyRun.combat!.qi;
    const firstCard = bodyRun.combat!.hand.find((c) => getCardCost(c, bodyRun) <= qiStart)!;
    bodyRun = playCard(bodyRun, firstCard.uid);
    expect(bodyRun.combat!.cardsPlayedThisTurn).toBe(1);

    // 触发掌天瓶光阴回溯：退回本回合初
    bodyRun = rewindCombatTurn(bodyRun);
    expect(bodyRun.rewindsLeft).toBe(2);
    expect(bodyRun.combat!.cardsPlayedThisTurn).toBe(0);
    expect(bodyRun.combat!.qi).toBe(qiStart);

    // Boss Rush 模式：开局 6 节点（1超级坊市 + 5巅峰大能）且自带真灵/法则/辅修成型选择
    const br = createNewRun({
      name: '巅峰试炼',
      lineage: 'body',
      rootId: 'root-xuanwu',
      seed: 888,
      ascension: 0,
      meta,
      runMode: 'boss-rush',
    });
    expect(br.runMode).toBe('boss-rush');
    expect(br.map.length).toBe(6);
    expect(br.gold).toBeGreaterThanOrEqual(260);
    expect(br.phase).toBe('breakthrough');
    expect(br.reward?.trueSpiritChoices?.length).toBe(3);
    expect(br.reward?.supremeLawChoices?.length).toBe(3);
  });

  it('护法随从双目标切换与群攻AOE、洞府神通熔炉及藏经阁木桩沙盒完整运作', async () => {
    const { switchCombatTarget } = await import('../src/core/combat-engine');
    const { abodeFuseCards } = await import('../src/core/run-manager');
    const { buildSandboxRun } = await import('../src/ui/screens/SandboxView');

    // 1. 沙盒木桩 99999 血 + 护法随从 + 群攻 AOE 同时轰击双目标
    let sb = buildSandboxRun({
      lineage: 'sword',
      trueSpirit: 'spirit-roc',
      supremeLaw: 'supreme-time',
      cardIds: ['sw-myriad-return', 'sw-slash'],
      relicIds: [],
      withMinion: true,
    });
    expect(sb.combat!.isSandbox).toBe(true);
    expect(sb.combat!.enemy.maxHp).toBe(99999);
    expect(sb.combat!.minion).toBeTruthy();

    const bossBefore = sb.combat!.enemy.hp;
    const minBefore = sb.combat!.minion!.hp;
    const aoeInst = sb.combat!.hand.find((c) => c.defId === 'sw-myriad-return')!;
    sb = playCard(sb, aoeInst.uid);
    expect(sb.combat!.enemy.hp).toBeLessThan(bossBefore);
    expect(sb.combat!.minion!.hp).toBeLessThan(minBefore);
    expect(sb.combat!.turnDamageDealt).toBeGreaterThan(0);

    // 切换锁定护法随从，单体攻击只打随从不扣主敌血
    sb = switchCombatTarget(sb, 'minion');
    expect(sb.combat!.targetMode).toBe('minion');
    const bossMid = sb.combat!.enemy.hp;
    const minTotalMid = sb.combat!.minion!.hp + sb.combat!.minion!.block;
    const singleInst = sb.combat!.hand.find((c) => c.defId === 'sw-slash')!;
    sb = playCard(sb, singleInst.uid);
    expect(sb.combat!.enemy.hp).toBe(bossMid);
    expect(sb.combat!.minion!.hp + sb.combat!.minion!.block).toBeLessThan(minTotalMid);

    // 2. 洞府神通熔炉：2 张神通二合一熔炼为 1 张更高品阶升阶卡+
    const meta = defaultMetaSave();
    const fuseRun = createNewRun({ name: '炼卡', lineage: 'sword', rootId: 'root-heaven-sword', seed: 404, ascension: 0, meta, skipBlessing: true });
    fuseRun.phase = 'abode';
    fuseRun.abodeUsed = false;
    const lenBefore = fuseRun.deck.length;
    const fused = abodeFuseCards(fuseRun, fuseRun.deck[0].uid, fuseRun.deck[1].uid);
    expect(fused.nextRun.deck.length).toBe(lenBefore - 1);
    expect(fused.nextRun.abodeUsed).toBe(true);
    expect(fused.message).toContain('熔炼出');

    // 3. 体修成就【肉身成圣】与专属古宝【梵圣玄仙心】
    const { checkNewAchievements, exportChallengeCode, parseChallengeCode } = await import('../src/core/meta-save');
    fuseRun.stats.maxBlockReached = 88;
    expect(checkNewAchievements(meta, fuseRun)).toContain('ach-iron-wall');

    // 4. 天道战帖异步好友挑战码编码/解码闭环
    fuseRun.stats.battlesWon = 12;
    fuseRun.stats.maxSingleHit = 268;
    const chCode = exportChallengeCode(fuseRun);
    expect(chCode.startsWith('BWCH:')).toBe(true);
    const chParsed = parseChallengeCode(chCode);
    expect(chParsed).not.toBeNull();
    expect(chParsed!.seed).toBe(fuseRun.seed);
    expect(chParsed!.targetWins).toBe(12);
    expect(chParsed!.targetMaxHit).toBe(268);
  });

  it('v16.0.0 杀戮尖塔2拖拽指定目标出牌（playCardOnTarget）与普通/精英双敌编队', async () => {
    const { playCardOnTarget } = await import('../src/core/combat-engine');
    const { buildSandboxRun } = await import('../src/ui/screens/SandboxView');

    // 1. 原子化拖拽目标出牌：不预先手动切目标，直接拖向 boss 或 minion 精准结算
    let sb = buildSandboxRun({
      lineage: 'sword',
      trueSpirit: 'spirit-roc',
      supremeLaw: 'supreme-time',
      cardIds: ['sw-slash', 'sw-slash'],
      relicIds: [],
      withMinion: true,
    });
    expect(sb.combat!.targetMode).toBe('boss');
    const bossHp0 = sb.combat!.enemy.hp;
    const minTotal0 = sb.combat!.minion!.hp + sb.combat!.minion!.block;
    const firstUid = sb.combat!.hand.find((c) => c.defId === 'sw-slash')!.uid;
    sb = playCardOnTarget(sb, firstUid, 'minion');
    expect(sb.combat!.enemy.hp).toBe(bossHp0);
    expect(sb.combat!.minion!.hp + sb.combat!.minion!.block).toBeLessThan(minTotal0);

    const minTotal1 = sb.combat!.minion!.hp + sb.combat!.minion!.block;
    const secondUid = sb.combat!.hand.find((c) => c.defId === 'sw-slash')!.uid;
    sb = playCardOnTarget(sb, secondUid, 'boss');
    expect(sb.combat!.enemy.hp).toBeLessThan(bossHp0);
    expect(sb.combat!.minion!.hp + sb.combat!.minion!.block).toBe(minTotal1);

    // 2. 精英战按概率生成双敌编队（验证多组种子中存在非 Boss 节点的护法双敌）
    const meta = defaultMetaSave();
    let eliteWithMinionCount = 0;
    for (let s = 1; s <= 12; s++) {
      const r = createNewRun({ name: '双敌', lineage: 'sword', rootId: 'root-heaven-sword', seed: s * 37, ascension: 0, meta, skipBlessing: true });
      const eliteDef = pickEnemyForNode(r.act, 'elite', () => 0.25);
      const started = initCombat(r, eliteDef, 'elite');
      if (started.combat?.minion) eliteWithMinionCount++;
    }
    expect(eliteWithMinionCount).toBeGreaterThan(0);
  });

  it('v18.0.0 预见(Scry)/手牌自选淬炼/自选焚牌交互与三敌目标精准打击', async () => {
    const { playCardOnTarget, previewCardDamage, resolveCombatChoice } = await import('../src/core/combat-engine');
    const { buildSandboxRun } = await import('../src/ui/screens/SandboxView');

    // 1. 预见（ar-water-mirror）弹出待选牌堆顶，勾选 1 张弃置后准确移入弃牌堆
    let sb = buildSandboxRun({
      lineage: 'array',
      trueSpirit: 'spirit-roc',
      supremeLaw: 'supreme-time',
      cardIds: ['ar-water-mirror', 'sw-thunder-sheath', 'sw-slash'],
      relicIds: [],
      withMinion: true,
    });
    sb.combat!.drawPile = [
      { uid: 'scry-1', defId: 'sw-slash', upgraded: false },
      { uid: 'scry-2', defId: 'sw-ward', upgraded: false },
      { uid: 'scry-3', defId: 'sw-focus', upgraded: false },
    ];
    const mirrorUid = sb.combat!.hand.find((c) => c.defId === 'ar-water-mirror')!.uid;
    sb = playCard(sb, mirrorUid);
    expect(sb.combat!.pendingChoice?.kind).toBe('scry');
    expect(sb.combat!.pendingChoice?.cards.length).toBe(3);
    sb = resolveCombatChoice(sb, ['scry-2']);
    expect(sb.combat!.pendingChoice).toBeNull();
    expect(sb.combat!.discardPile.some((c) => c.uid === 'scry-2')).toBe(true);
    expect(sb.combat!.drawPile.map((c) => c.uid)).toEqual(['scry-1', 'scry-3']);

    // 2. 手牌淬炼（sw-thunder-sheath）弹出手牌自选升阶+
    const unupgradedSlash = sb.combat!.hand.find((c) => c.defId === 'sw-slash')!;
    unupgradedSlash.upgraded = false;
    const sheathUid = sb.combat!.hand.find((c) => c.defId === 'sw-thunder-sheath')!.uid;
    sb = playCard(sb, sheathUid);
    expect(sb.combat!.pendingChoice?.kind).toBe('upgrade-hand');
    const pickUid = sb.combat!.pendingChoice!.cards[0].uid;
    sb = resolveCombatChoice(sb, [pickUid]);
    expect(sb.combat!.hand.find((c) => c.uid === pickUid)?.upgraded).toBe(true);

    // 3. 三敌站位（boss + minion + minion2）：拖拽锁定 minion2 精准预演与扣血
    sb.combat!.minion2 = {
      id: 'min2-test',
      name: '青木疗伤灵',
      title: '后排巫祝',
      hp: 8,
      maxHp: 30,
      block: 0,
      damage: 4,
      healBoss: 8,
    };
    const slashCard = sb.combat!.hand.find((c) => c.defId === 'sw-slash')!;
    const prevM2 = previewCardDamage(sb, slashCard, 'minion2');
    expect(prevM2).not.toBeNull();
    expect(prevM2!.willKill).toBe(true);
    sb = playCardOnTarget(sb, slashCard.uid, 'minion2');
    expect(sb.combat!.minion2).toBeNull();

    // 4. v19.0.0 坊市 5 张神通架 + 随机 1 张五折红标特惠
    const meta = defaultMetaSave();
    const shopRun = createNewRun({ name: '坊市', lineage: 'sword', rootId: 'root-heaven-sword', seed: 909, ascension: 0, meta, skipBlessing: true });
    shopRun.phase = 'map';
    const shopNode = shopRun.map.find((n) => n.row === 0)!;
    shopNode.type = 'shop';
    const enteredShop = enterMapNode(shopRun, shopNode.id, []);
    expect(enteredShop.shop?.cards.length).toBe(5);
    expect(enteredShop.shop?.cards.filter((c) => c.onSale).length).toBe(1);
    const saleCard = enteredShop.shop!.cards.find((c) => c.onSale)!;
    expect(saleCard.price).toBeLessThan(saleCard.origPrice!);
  });

  it('v33.0.0 完整二十阶天道劫难（A11 丹囊 -1、A14 气血 -6、A20 双尊车轮战）', async () => {
    const { ASCENSION_TIERS, MAX_ASCENSION_LEVEL } = await import('../src/content/methods');
    const { initCombat } = await import('../src/core/combat-engine');
    const { ENEMIES } = await import('../src/content/enemies');
    const { resolveCombatVictory } = await import('../src/core/run-manager');

    expect(MAX_ASCENSION_LEVEL).toBe(20);
    expect(ASCENSION_TIERS.length).toBe(20);

    const meta = defaultMetaSave();
    const runA0 = createNewRun({ name: '常劫', lineage: 'sword', rootId: 'root-heaven-sword', seed: 3301, ascension: 0, meta, skipBlessing: true });
    const runA11 = createNewRun({ name: '十一重', lineage: 'sword', rootId: 'root-heaven-sword', seed: 3301, ascension: 11, meta, skipBlessing: true });
    const runA20 = createNewRun({ name: '二十重', lineage: 'sword', rootId: 'root-heaven-sword', seed: 3301, ascension: 20, meta, skipBlessing: true });

    // A11: 丹囊上限缩减为 2
    expect(runA0.maxConsumables).toBe(3);
    expect(runA11.maxConsumables).toBe(2);
    expect(runA20.maxConsumables).toBe(2);
    // A14+: 气血更低
    expect(runA20.maxHp).toBeLessThan(runA11.maxHp);

    // A20 双尊车轮战：首次击败幕主首领后，直接无缝进入第二尊同界守关大能战斗；击败第二尊后才正常进入突破奖励
    const boss1 = ENEMIES['e1-boss-tribulation'];
    const c1 = initCombat(runA20, boss1, 'boss', { nodeRow: 9 });
    c1.combat!.enemy.hp = 0;
    c1.combat!.outcome = 'victory';
    const afterFirstBoss = resolveCombatVictory(c1, []);
    expect(afterFirstBoss.phase).toBe('combat');
    expect(afterFirstBoss.a20SecondBossAct).toBe(runA20.act);
    expect(afterFirstBoss.combat?.nodeType).toBe('boss');
    expect(afterFirstBoss.combat?.enemy.defId).not.toBe(boss1.id);

    // 击败第二尊首领后正常结算突破奖励
    afterFirstBoss.combat!.enemy.hp = 0;
    afterFirstBoss.combat!.outcome = 'victory';
    const afterSecondBoss = resolveCombatVictory(afterFirstBoss, []);
    expect(afterSecondBoss.phase).toBe('breakthrough');
    expect(afterSecondBoss.reward?.isBossReward).toBe(true);
  });

  it('v34.0.0 自定义试炼 15 词条 + WD34 分享码 + 护盾预演 + 195 卡池全覆盖', async () => {
    const { DAILY_MUTATORS, encodeCustomRunCode, decodeCustomRunCode } = await import('../src/content/methods');
    const { CARDS } = await import('../src/content/cards');
    const { initCombat, previewCardBlock } = await import('../src/core/combat-engine');
    const { ENEMIES } = await import('../src/content/enemies');
    const { claimRewardCard } = await import('../src/core/run-manager');

    expect(DAILY_MUTATORS.length).toBe(15);
    expect(Object.keys(CARDS).length).toBeGreaterThanOrEqual(195);

    const chosen = ['mut-four-seals', 'mut-rich-start', 'mut-dual-cultivation', 'mut-hoarder'];
    const code = encodeCustomRunCode(34099, chosen);
    expect(code.startsWith('WD34-')).toBe(true);
    const decoded = decodeCustomRunCode(code);
    expect(decoded).not.toBeNull();
    expect(decoded!.seed).toBe(34099);
    expect(decoded!.mutators).toEqual(chosen);

    const meta = defaultMetaSave();
    const customRun = createNewRun({
      name: '试炼者',
      lineage: 'sword',
      rootId: 'root-heaven-sword',
      seed: 34099,
      ascension: 0,
      meta,
      runMode: 'wild',
      mutators: chosen,
      skipBlessing: true,
    });
    expect(customRun.gold).toBeGreaterThanOrEqual(280);
    expect(customRun.relics.length).toBeGreaterThanOrEqual(2);
    expect(customRun.secondaryMethod).not.toBeNull();

    // 进战验证四象灵台（4 格灵印槽）+ previewCardBlock
    const inBattle = initCombat(customRun, ENEMIES['e1-wolf'], 'battle', { nodeRow: 0 });
    expect(inBattle.combat!.maxSealSlots).toBe(4);
    const wardCard = { uid: 'test-ward', defId: 'sw-ward', upgraded: false };
    expect(previewCardBlock(inBattle, wardCard)).toBeGreaterThanOrEqual(5);

    // 验证藏经巨富（选牌获得 2 张副本）
    const deckBefore = customRun.deck.length;
    const withReward = {
      ...customRun,
      reward: {
        gold: 20,
        cardChoices: [CARDS['sw-echo-edge']],
        pickedCard: false,
        pickedRelic: false,
        pickedTreasure: false,
        pickedMaterial: false,
        pickedConsumable: false,
        isBossReward: false,
      },
    };
    const afterPick = claimRewardCard(withReward, 'sw-echo-edge');
    expect(afterPick.deck.length).toBe(deckBefore + 2);
  });
});
