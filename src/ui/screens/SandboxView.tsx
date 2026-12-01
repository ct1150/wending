import { useState } from 'preact/hooks';
import { CARDS } from '../../content/cards';
import { LINEAGE_LIST, LINEAGES, SUPREME_LAW_LIST, TRUE_SPIRIT_LIST } from '../../content/lineages';
import { RELICS } from '../../content/treasures';
import { initCombat } from '../../core/combat-engine';
import { defaultMetaSave } from '../../core/meta-save';
import { createNewRun } from '../../core/run-manager';
import type { EnemyDef, LineageId, RunState, SupremeLawId, TrueSpiritId } from '../../core/types';
import { CardView } from '../components/CardView';
import { sfx } from '../sfx';

const SANDBOX_DUMMY_ENEMY: EnemyDef = {
  id: 'sandbox-dummy',
  act: 9,
  tier: 'boss',
  name: '万年玄铁试炼木桩',
  title: '藏经阁极限演武靶',
  artStyle: 'celestial',
  maxHp: 99999,
  intents: [
    { kind: 'defend', label: '玄铁静立', block: 30 },
    { kind: 'attack', label: '试炼轻击', damage: 12 },
  ],
};

export function buildSandboxRun(opts: {
  lineage: LineageId;
  trueSpirit: TrueSpiritId | null;
  supremeLaw: SupremeLawId | null;
  cardIds: string[];
  relicIds: string[];
  withMinion: boolean;
}): RunState {
  const meta = defaultMetaSave();
  const base = createNewRun({
    name: '演武修士',
    lineage: opts.lineage,
    rootId: 'root-mixed-five',
    seed: 202614,
    ascension: 0,
    meta,
    skipBlessing: true,
  });
  base.stage = 3;
  base.act = 9;
  base.realm = 'daluo';
  base.baseQi = 6;
  base.maxHp = 999;
  base.hp = 999;
  base.trueSpirit = opts.trueSpirit;
  base.supremeLaw = opts.supremeLaw;
  base.relics = [...opts.relicIds];
  base.rewindsLeft = 99;
  if (opts.cardIds.length > 0) {
    base.deck = opts.cardIds.map((defId, idx) => ({
      uid: `sb-${idx + 1}`,
      defId,
      upgraded: true,
    }));
  } else {
    for (const c of base.deck) c.upgraded = true;
  }

  const combatRun = initCombat(base, SANDBOX_DUMMY_ENEMY, 'boss');
  if (combatRun.combat) {
    combatRun.combat.isSandbox = true;
    combatRun.combat.enemy.hp = 99999;
    combatRun.combat.enemy.maxHp = 99999;
    if (opts.withMinion) {
      combatRun.combat.minion = {
        id: 'min-sandbox-puppet',
        name: '玄铁护法傀儡',
        title: '群攻靶桩',
        hp: 2000,
        maxHp: 2000,
        block: 60,
        damage: 10,
      };
    }
  }
  return combatRun;
}

export function SandboxView({
  onLaunch,
  onBack,
}: {
  onLaunch: (sandboxRun: RunState) => void;
  onBack: () => void;
}) {
  const [lineage, setLineage] = useState<LineageId>('sword');
  const [trueSpirit, setTrueSpirit] = useState<TrueSpiritId | ''>('spirit-roc');
  const [supremeLaw, setSupremeLaw] = useState<SupremeLawId | ''>('supreme-time');
  const [withMinion, setWithMinion] = useState(true);
  const [filterLin, setFilterLin] = useState<'all' | LineageId | 'neutral' | 'supreme'>('supreme');
  const [cardIds, setCardIds] = useState<string[]>([
    'sw-dageng-sword-array',
    'sw-x-zhuxian',
    'nu-time-lantern',
    'sw-focus',
    'sw-focus',
    'sw-flying',
  ]);
  const [relicIds, setRelicIds] = useState<string[]>(['rel-corrupt-tome', 'rel-dead-branch']);

  const allCards = Object.values(CARDS).filter((c) => !c.tokenOnly && c.type !== 'curse');
  const shownCards = allCards.filter((c) => {
    if (filterLin === 'all') return true;
    if (filterLin === 'supreme') return c.rarity === 'supreme';
    return c.lineage === filterLin;
  });
  const allRelics = Object.values(RELICS).slice(0, 24);

  return (
    <main class="panel sub-stage" style={{ maxWidth: '980px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <h2>🪵 藏经阁 · 万年玄铁木桩沙盒</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            class="btn btn-primary"
            onClick={() => {
              sfx.breakthrough();
              onLaunch(
                buildSandboxRun({
                  lineage,
                  trueSpirit: trueSpirit || null,
                  supremeLaw: supremeLaw || null,
                  cardIds,
                  relicIds,
                  withMinion,
                }),
              );
            }}
          >
            ⚔️ 开打 99,999 血试炼木桩 ({cardIds.length}牌 / {relicIds.length}宝)
          </button>
          <button type="button" class="btn btn-sm" onClick={onBack}>返回首页</button>
        </div>
      </div>

      <div class="panel" style={{ padding: '12px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', fontSize: '13px' }}>
        <label>
          道统：
          <select value={lineage} onChange={(e) => setLineage((e.target as HTMLSelectElement).value as LineageId)}>
            {LINEAGE_LIST.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </label>
        <label>
          真灵血脉：
          <select value={trueSpirit} onChange={(e) => setTrueSpirit((e.target as HTMLSelectElement).value as TrueSpiritId | '')}>
            <option value="">无</option>
            {TRUE_SPIRIT_LIST.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
        <label>
          仙界法则：
          <select value={supremeLaw} onChange={(e) => setSupremeLaw((e.target as HTMLSelectElement).value as SupremeLawId | '')}>
            <option value="">无</option>
            {SUPREME_LAW_LIST.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
          <input type="checkbox" checked={withMinion} onChange={(e) => setWithMinion((e.target as HTMLInputElement).checked)} />
          开启侧翼护法傀儡（测群攻 AOE）
        </label>
      </div>

      <div class="panel" style={{ padding: '10px 12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap', gap: '6px' }}>
          <strong style={{ color: 'var(--gold-bright)', fontSize: '13px' }}>
            已选演武牌库（{cardIds.length} 张 · 全自动升阶+ · 点击移除）
          </strong>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button type="button" class="btn btn-sm" onClick={() => setCardIds([...LINEAGES[lineage].starterDeck])}>
              载入本道统起手牌
            </button>
            <button type="button" class="btn btn-sm btn-danger" onClick={() => setCardIds([])}>
              清空牌库
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {cardIds.map((id, idx) => (
            <button
              key={`${id}-${idx}`}
              type="button"
              class="btn btn-sm"
              onClick={() => setCardIds((prev) => prev.filter((_, i) => i !== idx))}
            >
              {CARDS[id]?.name ?? id}+ ✕
            </button>
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontSize: '13px', color: 'var(--gold)', marginBottom: '6px' }}>
          ◈ 自由开关测试古宝（已选 {relicIds.length} 件）：
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {allRelics.map((r) => {
            const on = relicIds.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                class={`btn btn-sm${on ? ' btn-primary' : ''}`}
                title={r.description}
                onClick={() => {
                  sfx.click();
                  setRelicIds((prev) => (on ? prev.filter((x) => x !== r.id) : [...prev, r.id]));
                }}
              >
                {on ? '✦ ' : ''}{r.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px', alignItems: 'center' }}>
          <strong style={{ fontSize: '13px', color: 'var(--gold-bright)' }}>点击下方任意神通加入演武牌库：</strong>
          {(
            [
              ['supreme', '❖玄天钻晶'],
              ['sword', '剑修'],
              ['demon', '魔修'],
              ['alchemy', '丹修'],
              ['array', '阵修'],
              ['body', '体修'],
              ['neutral', '万法'],
              ['all', '全部'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              class={`btn btn-sm${filterLin === k ? ' btn-primary' : ''}`}
              onClick={() => setFilterLin(k)}
            >
              {label}
            </button>
          ))}
        </div>
        <div class="hand-grid">
          {shownCards.map((def) => (
            <CardView
              key={def.id}
              def={def}
              onClick={() => {
                sfx.cardSelect();
                setCardIds((prev) => [...prev, def.id]);
              }}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
