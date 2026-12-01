import { useEffect, useState } from 'preact/hooks';
import { CARDS } from '../../content/cards';
import { CONSUMABLES } from '../../content/consumables';
import { ENEMIES } from '../../content/enemies';
import { extractCardGlossary } from '../../content/glossary';
import { getWorldByAct, LINEAGE_LIST, LINEAGES, REALM_NAMES, WORLD_INFO } from '../../content/lineages';
import { ACHIEVEMENTS } from '../../content/methods';
import { buildDaoChronicle } from '../../content/story';
import { ENCHANTS, RELICS, TREASURES } from '../../content/treasures';
import { getCardDef } from '../../core/combat-engine';
import {
  exportChallengeCode,
  exportMetaSaveCode,
  getMetaTalentLevel,
  importMetaSaveCode,
  META_TALENTS,
} from '../../core/meta-save';
import type {
  BlessingOption,
  CardRarity,
  EnchantId,
  HeavenKeyId,
  LineageId,
  MetaSave,
  MetaTalentId,
  RunState,
  SecondaryMethodId,
  SupremeLawId,
  TrueSpiritId,
} from '../../core/types';
import { CardView } from '../components/CardView';
import { ENEMY_FALLBACK_PORTRAITS, ENEMY_PORTRAITS_BY_ID } from '../components/Portraits';
import { exportRunPosterPng } from '../poster-export';
import { sfx } from '../sfx';

const HEAVEN_KEY_LABEL: Record<HeavenKeyId, string> = {
  crimson: '🩸 斩获【掌天赤血秘钥】',
  verdant: '🌿 凝成【掌天青木秘钥】',
  golden: '✨ 寻得【掌天玄金秘钥】',
};

// ==================== 开局：轮回天命赐福四选一 ====================
export function BlessingView({
  run,
  onSelectBlessing,
}: {
  run: RunState;
  onSelectBlessing: (id: BlessingOption['id']) => void;
}) {
  const options = run.blessingOptions ?? [];
  return (
    <main class="panel sub-stage">
      <h2>☯ 天道法旨 · 破壳赐福四选一</h2>
      <p style={{ margin: 0, color: 'var(--muted)' }}>
        第 {run.generation} 世初入凡尘，冥冥之中降下四道天命机缘，择一开启此世仙途：
      </p>
      <div class="choice-list">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            class="btn choice-btn blessing-card"
            onClick={() => {
              sfx.breakthrough();
              onSelectBlessing(opt.id);
            }}
          >
            <strong>✦ {opt.title}</strong>
            <span class="choice-cost">{opt.costText}</span>
            <span class="choice-reward">赐福：{opt.rewardText}</span>
          </button>
        ))}
      </div>
    </main>
  );
}

// ==================== 百年拍卖会：出价竞拍 或 蒙面截胡 ====================
export function AuctionView({
  run,
  onBuyLot,
  onAmbush,
  onLeave,
}: {
  run: RunState;
  onBuyLot: (lotId: string) => void;
  onAmbush: () => void;
  onLeave: () => void;
}) {
  const auction = run.auction!;
  const hasUnclaimed = auction.lots.some((l) => !l.claimed);

  return (
    <main class="panel sub-stage">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <h2>🏮 百年仙盟拍卖会 · 压轴珍品</h2>
        <button type="button" class="btn btn-primary" onClick={onLeave}>
          离场赶路 ➔
        </button>
      </div>
      <p style={{ margin: 0, color: 'var(--muted)', fontSize: '14px' }}>
        高台之上数件稀世压轴拍品引得满座元婴老怪侧目。你可凭灵石堂堂正正拍下，亦可暗记买主气息，散场后<strong>黑衣蒙面杀人夺宝</strong>！
      </p>

      <div class="choice-list">
        {auction.lots.map((lot) => (
          <button
            key={lot.id}
            type="button"
            class="btn choice-btn"
            disabled={lot.claimed || run.gold < lot.price}
            onClick={() => {
              sfx.coin();
              onBuyLot(lot.id);
            }}
          >
            <strong>
              {lot.name} {lot.claimed ? '【已拍得】' : `— 竞拍价 ${lot.price} 灵石`}
            </strong>
            <span class="choice-reward">{lot.description}</span>
          </button>
        ))}
      </div>

      {hasUnclaimed && (
        <div class="panel" style={{ padding: '14px', borderColor: 'var(--red)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <strong style={{ color: '#ffada4' }}>🗡️ 灵石不够？散场后蒙面截杀得主！</strong>
            <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
              立即免费强夺 1 件未售出的压轴拍品，随后直接迎战本卷【夺宝巨枭/秘境凶煞】（击败必掉古宝与三界道果！）
            </div>
          </div>
          <button
            type="button"
            class="btn btn-danger"
            onClick={() => {
              sfx.sha();
              onAmbush();
            }}
          >
            杀人夺宝 ⚔️
          </button>
        </div>
      )}
    </main>
  );
}

// ==================== 战利品 & 破境 / 飞升法则升维结算 ====================
export function RewardView({
  run,
  onPickCard,
  onPickRelic,
  onPickMaterial,
  onPickConsumable,
  onPickTreasure,
  onPickMethod,
  onPickTrueSpirit,
  onPickSupremeLaw,
  onPickLaw,
  onContinue,
}: {
  run: RunState;
  onPickCard: (defId: string) => void;
  onPickRelic: () => void;
  onPickMaterial: () => void;
  onPickConsumable: () => void;
  onPickTreasure: () => void;
  onPickMethod: (methodId: SecondaryMethodId) => void;
  onPickTrueSpirit: (spiritId: TrueSpiritId) => void;
  onPickSupremeLaw: (lawId: SupremeLawId) => void;
  onPickLaw: (lawId: string) => void;
  onContinue: () => void;
}) {
  const rew = run.reward!;
  const gradeTitle =
    rew.breakthroughGrade === 'heaven'
      ? '【天道破境】仙霞贯顶，金色法则降临！'
      : '【地道破境】根基稳固，气血上限大涨！';

  const mustPickLaw = Boolean(rew.lawChoices?.length && !rew.pickedLaw);
  const mustPickSpirit = Boolean(rew.trueSpiritChoices?.length && !rew.pickedTrueSpirit);
  const mustPickSupreme = Boolean(rew.supremeLawChoices?.length && !rew.pickedSupremeLaw);
  const canContinueNow = !(mustPickLaw || mustPickSpirit || mustPickSupreme);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!rew.pickedCard && (e.key === '1' || e.key === '2' || e.key === '3')) {
        const card = rew.cardChoices[Number(e.key) - 1];
        if (card) {
          e.preventDefault();
          if (card.rarity === 'supreme') sfx.breakthrough();
          else sfx.click();
          onPickCard(card.id);
        }
      } else if (e.key === 'Enter' && canContinueNow) {
        e.preventDefault();
        sfx.click();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rew.pickedCard, rew.cardChoices, canContinueNow]);

  return (
    <main class="panel sub-stage">
      <h2>
        {rew.worldAscensionTitle
          ? rew.worldAscensionTitle
          : rew.isBossReward
            ? `破境功成 · ${gradeTitle}`
            : '战利品与机缘收取'}
      </h2>

      {rew.worldAscensionDesc && (
        <div
          class="panel"
          style={{
            padding: '12px 14px',
            borderColor: '#ffd875',
            background: 'rgba(56, 42, 16, 0.55)',
            color: '#fff3cc',
            fontSize: '13.5px',
            lineHeight: 1.6,
          }}
        >
          {rew.worldAscensionDesc}
        </div>
      )}

      {(rew.gold > 0 || rew.maxHpGained || rew.daoTokenGained || rew.heavenKeyGained) && (
        <p style={{ margin: 0, color: 'var(--muted)' }}>
          {rew.gold > 0 ? <>获得 <strong>{rew.gold} 灵石</strong></> : null}
          {rew.maxHpGained ? ` · 气血上限 +${rew.maxHpGained}（破境甘霖已大幅调养道躯）` : ''}
          {rew.daoTokenGained ? ' · ✦ 斩获【掌天道果信物】×1！' : ''}
          {rew.heavenKeyGained ? (
            <strong class="heaven-key-gain">
              {' · '}
              {HEAVEN_KEY_LABEL[rew.heavenKeyGained]} ×1！（已集 {run.heavenKeys?.length ?? 0}/3）
            </strong>
          ) : null}
        </p>
      )}

      {/* 灵界飞升：真灵血脉三选一 */}
      {rew.trueSpiritChoices && rew.trueSpiritChoices.length > 0 && !rew.pickedTrueSpirit && (
        <div>
          <h3 style={{ color: '#8ff5e2', margin: '0 0 8px' }}>🦅 灵界法则升维：择一觉醒【真灵血脉】（必选）</h3>
          <div class="choice-list">
            {rew.trueSpiritChoices.map((sp) => (
              <button
                key={sp.id}
                type="button"
                class="btn choice-btn"
                style={{ borderColor: '#8ff5e2' }}
                onClick={() => {
                  sfx.breakthrough();
                  onPickTrueSpirit(sp.id);
                }}
              >
                <strong>[{sp.badge}] {sp.name}</strong>
                <span class="choice-reward">{sp.description}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 仙界飞升：三大至尊法则三选一 */}
      {rew.supremeLawChoices && rew.supremeLawChoices.length > 0 && !rew.pickedSupremeLaw && (
        <div>
          <h3 style={{ color: '#ffe599', margin: '0 0 8px' }}>⏳ 仙界法则升维：参悟【仙界大道法则】（必选）</h3>
          <div class="choice-list">
            {rew.supremeLawChoices.map((sl) => (
              <button
                key={sl.id}
                type="button"
                class="btn choice-btn"
                style={{ borderColor: '#ffd875' }}
                onClick={() => {
                  sfx.breakthrough();
                  onPickSupremeLaw(sl.id);
                }}
              >
                <strong>[{sl.badge}] {sl.name}</strong>
                <span class="choice-reward">{sl.description}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 天道法则三选一 */}
      {rew.lawChoices && rew.lawChoices.length > 0 && !rew.pickedLaw && (
        <div>
          <h3 style={{ color: '#ffe599', margin: '0 0 8px' }}>★ 天道破境赐福：择一金色天道法则</h3>
          <div class="choice-list">
            {rew.lawChoices.map((law) => (
              <button
                key={law.id}
                type="button"
                class="btn choice-btn"
                style={{ borderColor: '#ffd875' }}
                onClick={() => {
                  sfx.breakthrough();
                  onPickLaw(law.id);
                }}
              >
                <strong>{law.name}</strong>
                <span class="choice-reward">{law.description}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 辅修心法三选一（开启跨流派邪道 BD！） */}
      {rew.methodChoices && rew.methodChoices.length > 0 && !rew.pickedMethod && (
        <div>
          <h3 style={{ color: '#9cf5be', margin: '0 0 8px' }}>☯ 兼修异派：择一【辅修心法】开启双修化学反应（可不选保持纯修）</h3>
          <div class="choice-list">
            {rew.methodChoices.map((m) => (
              <button
                key={m.id}
                type="button"
                class="btn choice-btn"
                style={{ borderColor: '#68c98e' }}
                onClick={() => {
                  sfx.resonance();
                  onPickMethod(m.id);
                }}
              >
                <strong>[{m.badge}] {m.name}</strong>
                <span class="choice-reward">{m.description}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 额外掉落：古宝、附魔材料、乾坤丹符、法宝 */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {rew.relicReward && !rew.pickedRelic && (
          <button type="button" class="btn btn-primary" onClick={() => { sfx.coin(); onPickRelic(); }}>
            ◈ 收取古宝：{rew.relicReward.name}（{rew.relicReward.description}）
          </button>
        )}
        {rew.consumableReward && !rew.pickedConsumable && (
          <button type="button" class="btn" onClick={() => { sfx.heal(); onPickConsumable(); }}>
            {rew.consumableReward.icon} 收入丹符袋：{rew.consumableReward.name}（{rew.consumableReward.description}）
          </button>
        )}
        {rew.materialReward && !rew.pickedMaterial && (
          <button type="button" class="btn" onClick={() => { sfx.click(); onPickMaterial(); }}>
            ❖ 收取附魔材：{rew.materialReward.materialName}（{rew.materialReward.description}）
          </button>
        )}
        {rew.treasureReward && !rew.pickedTreasure && (
          <button type="button" class="btn" onClick={() => { sfx.treasure(); onPickTreasure(); }}>
            🏺 收取本命法宝：{rew.treasureReward.name}（{rew.treasureReward.description}）
          </button>
        )}
      </div>

      {/* 神通三选一 */}
      {rew.cardChoices.length > 0 && (
        !rew.pickedCard ? (
          <div>
            {rew.cardChoices.some((d) => d.rarity === 'supreme') && (
              <div class="supreme-drop-banner">❖ 祥瑞贯日！天降【玄天钻晶】绝世神通！</div>
            )}
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)' }}>择一神通收入牌库（可跳过保持精简）</h3>
            <div class="hand-grid">
              {rew.cardChoices.map((def) => (
                <CardView
                  key={def.id}
                  def={def}
                  onClick={() => {
                    if (def.rarity === 'supreme') sfx.breakthrough();
                    else sfx.click();
                    onPickCard(def.id);
                  }}
                />
              ))}
            </div>
          </div>
        ) : (
          <div style={{ color: 'var(--green)', fontSize: '13px' }}>✓ 已收入新神通。</div>
        )
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          class="btn btn-primary"
          disabled={mustPickLaw || mustPickSpirit || mustPickSupreme}
          onClick={() => {
            sfx.click();
            onContinue();
          }}
        >
          {rew.isBossReward ? '踏入下一幕仙途 ➔' : '进入山海灵脉图 ➔'}
        </button>
      </div>
    </main>
  );
}

// ==================== 洞府丹庐（含洗煞池 & 掌天道果额外参悟） ====================
export function AbodeView({
  run,
  onUpgradeEnchant,
  onBrew,
  onPurge,
  onCleanseSha,
  onForgeVerdantKey,
  onFuseCards,
  onSpendDaoToken,
  onLeave,
}: {
  run: RunState;
  onUpgradeEnchant: (cardUid: string, enchantId?: EnchantId) => void;
  onBrew: (mode: 'steady' | 'bold') => string;
  onPurge: (cardUid: string) => void;
  onCleanseSha: () => string;
  onForgeVerdantKey: () => string;
  onFuseCards: (uidA: string, uidB: string) => string;
  onSpendDaoToken: (mode: 'empower-three' | 'second-method') => string;
  onLeave: () => void;
}) {
  const [tab, setTab] = useState<'enchant' | 'brew' | 'purge' | 'fuse' | 'sha'>('enchant');
  const [selectedMat, setSelectedMat] = useState<EnchantId | undefined>(run.materials[0]);
  const [fusePick, setFusePick] = useState<string[]>([]);
  const [brewMsg, setBrewMsg] = useState('');
  const [tokenMsg, setTokenMsg] = useState('');
  const purgeLocked = run.relics.includes('rel-fifth-pouch');

  return (
    <main class="panel sub-stage">
      <h2>🔥 洞府丹庐 · 闭关潜修</h2>
      <p style={{ margin: 0, color: 'var(--muted)' }}>
        灵脉静室已开，每次入洞府可在常规闭关项中择一施行；若持有富余【掌天道果信物】还可额外免费催熟参悟！
      </p>

      {/* 掌天绿液参悟（不占常规闭关次数！需权衡消耗道果 vs 留满 5 枚挑战完美真结局） */}
      {run.daoTokens > 0 && (
        <div class="panel" style={{ padding: '12px 14px', borderColor: '#ffd875', background: 'rgba(48, 38, 16, 0.5)' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffe599', marginBottom: '6px' }}>
            ✦ 掌天绿液参悟（额外免费行动 · 当前持有 {run.daoTokens} 枚道果，可随取随用）
          </div>
          {tokenMsg && <div style={{ fontSize: '12.5px', color: 'var(--green)', marginBottom: '6px' }}>{tokenMsg}</div>}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              class="btn btn-sm"
              disabled={run.daoTokens < 1}
              onClick={() => {
                sfx.resonance();
                setTokenMsg(onSpendDaoToken('empower-three'));
              }}
            >
              🌿 耗 1 道果：催熟 3 张神通至满级+ 并回 50% 血
            </button>
            <button
              type="button"
              class="btn btn-sm"
              disabled={run.daoTokens < 2}
              onClick={() => {
                sfx.breakthrough();
                setTokenMsg(onSpendDaoToken('second-method'));
              }}
            >
              ☯ 耗 2 道果：{!run.secondSecondaryMethod ? '逆天兼修第 2 门辅修心法' : '造化灌顶（费用上限+1 & 气血上限+25）'}
            </button>
          </div>
        </div>
      )}

      {run.abodeUsed ? (
        <div class="panel" style={{ padding: '16px', borderColor: 'var(--gold-bright)' }}>
          <p style={{ margin: '0 0 12px', color: 'var(--gold-bright)' }}>
            {brewMsg || '本次洞府闭关功成，气息已然稳固。'}
          </p>
          <button type="button" class="btn btn-primary" onClick={onLeave}>
            出关重返仙途 ➔
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" class={`btn${tab === 'enchant' ? ' btn-primary' : ''}`} onClick={() => setTab('enchant')}>
              ✨ 参悟升级 / 熔材附魔
            </button>
            <button type="button" class={`btn${tab === 'brew' ? ' btn-primary' : ''}`} onClick={() => setTab('brew')}>
              ⚗️ 开炉炼丹（回血/凝奇丹/涨上限）
            </button>
            <button type="button" class={`btn${tab === 'purge' ? ' btn-primary' : ''}`} onClick={() => setTab('purge')}>
              ✂️ 斩三尸（删废牌/心魔）
            </button>
            <button type="button" class={`btn${tab === 'fuse' ? ' btn-primary' : ''}`} onClick={() => setTab('fuse')}>
              🔥 神通熔炉（二合一炼高阶卡）
            </button>
            {!run.heavenKeys?.includes('verdant') && (
              <button
                type="button"
                class="btn heaven-key-btn"
                onClick={() => {
                  sfx.breakthrough();
                  setBrewMsg(onForgeVerdantKey());
                }}
                title="消耗本次闭关机会，凝练掌天青木秘钥并小幅回血（集齐三钥可破南天门，进入隐藏第四幕）"
              >
                🌿 凝练【掌天青木秘钥】（已集 {run.heavenKeys?.length ?? 0}/3）
              </button>
            )}
            {run.stage >= 3 && (
              <button type="button" class={`btn${tab === 'sha' ? ' btn-primary' : ''}`} onClick={() => setTab('sha')}>
                🌊 洗煞池淬窍（当前煞气 {run.shaCorruption ?? 0}%）
              </button>
            )}
          </div>

          {tab === 'sha' && run.stage >= 3 && (
            <div class="choice-list">
              <button
                type="button"
                class="btn choice-btn"
                onClick={() => {
                  sfx.breakthrough();
                  setBrewMsg(onCleanseSha());
                }}
              >
                <strong>🌊 跃入洗煞仙池 · 化煞点亮仙窍</strong>
                <span class="choice-reward">
                  立即将体内 {run.shaCorruption ?? 0}% 煞气清零（恢复仙窍清明 +10% 伤害），永久提升{' '}
                  {18 + Math.floor((run.shaCorruption ?? 0) * 0.2)} 点最大气血、回血 45% 并获 1 份附魔仙材！
                </span>
              </button>
            </div>
          )}

          {tab === 'enchant' && (
            <div>
              {run.materials.length > 0 && (
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '13px', color: 'var(--gold)', marginBottom: '6px' }}>
                    可选熔入天材地宝（升级同时打上永久词条）：
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      class={`btn btn-sm${!selectedMat ? ' btn-primary' : ''}`}
                      onClick={() => setSelectedMat(undefined)}
                    >
                      仅普通升级
                    </button>
                    {Array.from(new Set(run.materials)).map((m) => (
                      <button
                        key={m}
                        type="button"
                        class={`btn btn-sm${selectedMat === m ? ' btn-primary' : ''}`}
                        onClick={() => setSelectedMat(m)}
                      >
                        ❖ {ENCHANTS[m].materialName}（{ENCHANTS[m].description}）
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div class="hand-grid">
                {run.deck
                  .filter((c) => getCardDef(c.defId).type !== 'curse')
                  .map((inst) => (
                    <CardView
                      key={inst.uid}
                      instance={inst}
                      onClick={() => {
                        if (selectedMat) sfx.forge();
                        else sfx.resonance();
                        onUpgradeEnchant(inst.uid, selectedMat);
                      }}
                    />
                  ))}
              </div>
            </div>
          )}

          {tab === 'brew' && (
            <div class="choice-list">
              <button
                type="button"
                class="btn choice-btn"
                onClick={() => {
                  sfx.pill();
                  setBrewMsg(onBrew('steady'));
                }}
              >
                <strong>文火稳炼 · 固本培元丹（附赠战中奇丹！）</strong>
                <span class="choice-reward">100% 成功：恢复 35% 最大气血，且若丹符袋未满额外凝出 1 枚战中奇丹</span>
              </button>
              <button
                type="button"
                class="btn choice-btn"
                onClick={() => {
                  sfx.resonance();
                  setBrewMsg(onBrew('bold'));
                }}
              >
                <strong>猛火冲品 · 博炼九转金丹</strong>
                <span class="choice-reward">68% 绝世成丹：最大气血永久 +12、恢复 22 点气血</span>
                <span class="choice-cost">32% 炸炉反噬：扣 10 气血并塞入 1 张【心魔低语】</span>
              </button>
            </div>
          )}

          {tab === 'fuse' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', color: 'var(--muted)' }}>
                  择 2 张非心魔神通投入熔炉，必定炼成更高品阶升阶神通+（宝品二合一有 35% 概率爆出❖玄天钻晶！已选 {fusePick.length}/2）
                </span>
                <button
                  type="button"
                  class="btn btn-primary"
                  disabled={fusePick.length !== 2 || run.deck.length < 6}
                  onClick={() => {
                    sfx.breakthrough();
                    setBrewMsg(onFuseCards(fusePick[0], fusePick[1]));
                    setFusePick([]);
                  }}
                >
                  🔥 投入熔炉淬炼
                </button>
              </div>
              <div class="hand-grid">
                {run.deck
                  .filter((c) => getCardDef(c.defId).type !== 'curse')
                  .map((inst) => {
                    const isPicked = fusePick.includes(inst.uid);
                    return (
                      <CardView
                        key={inst.uid}
                        instance={inst}
                        selected={isPicked}
                        disabled={run.deck.length < 6}
                        onClick={() => {
                          sfx.click();
                          setFusePick((prev) =>
                            isPicked
                              ? prev.filter((x) => x !== inst.uid)
                              : prev.length >= 2
                                ? [prev[1], inst.uid]
                                : [...prev, inst.uid],
                          );
                        }}
                      />
                    );
                  })}
              </div>
            </div>
          )}

          {tab === 'purge' && (
            <div>
              <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
                {purgeLocked
                  ? '【万宝乾坤连环囊】禁锢牌库：此世无法斩三尸删牌，请改用升级或炼丹。'
                  : '点击永久删除一张牌（顺带调息恢复 6 点气血，牌库最少保留 5 张）：'}
              </p>
              <div class="hand-grid">
                {run.deck.map((inst) => (
                  <CardView
                    key={inst.uid}
                    instance={inst}
                    disabled={purgeLocked || run.deck.length <= 5}
                    onClick={() => {
                      sfx.slash();
                      onPurge(inst.uid);
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}

// ==================== 红尘奇遇 ====================
export function EventView({
  run,
  onChoose,
  onLeave,
}: {
  run: RunState;
  onChoose: (choiceId: string) => void;
  onLeave: () => void;
}) {
  const ev = run.activeEvent!;
  return (
    <main class="panel sub-stage">
      <h2>☯ {ev.title}</h2>
      <p style={{ margin: 0, lineHeight: 1.8, fontSize: '15px' }}>{ev.prose}</p>

      {run.eventResultText ? (
        <div class="panel" style={{ padding: '16px', borderColor: 'var(--gold-bright)' }}>
          <p style={{ margin: '0 0 12px', color: 'var(--gold-bright)' }}>{run.eventResultText}</p>
          <button type="button" class="btn btn-primary" onClick={onLeave}>
            继续赶路 ➔
          </button>
        </div>
      ) : (
        <div class="choice-list">
          {ev.choices.map((ch) => {
            const cantAfford = Boolean(ch.goldCost && run.gold < ch.goldCost);
            const isSecret = Boolean(ch.reqLineage || ch.reqRootElement);
            return (
              <button
                key={ch.id}
                type="button"
                class={`btn choice-btn${isSecret ? ' secret-choice' : ''}`}
                disabled={cantAfford}
                onClick={() => {
                  sfx.click();
                  onChoose(ch.id);
                }}
              >
                <strong>
                  {isSecret && <span class="secret-badge">✦ 宿命秘选</span>}
                  {ch.label}
                  {typeof ch.gambleChance === 'number' && (
                    <span class="gamble-badge">🎲 成功率 {Math.round(ch.gambleChance * 100)}%</span>
                  )}
                </strong>
                <span class="choice-cost">{ch.detail}{cantAfford ? '（灵石不足）' : ''}</span>
                <span class="choice-reward">可得：{ch.rewardText}</span>
              </button>
            );
          })}
        </div>
      )}
    </main>
  );
}

// ==================== 仙城坊市（含百造山炼宝、乾坤袋扩容、递增删牌与货架刷新） ====================
export function ShopView({
  run,
  onBuyCard,
  onBuyRelic,
  onBuyMaterial,
  onBuyConsumable,
  onBuyElixir,
  onPurgeCard,
  onRestock,
  onForgeTreasure,
  onExpandPouch,
  onBuyHeavenKey,
  onLeave,
}: {
  run: RunState;
  onBuyCard: (idx: number) => void;
  onBuyRelic: (idx: number) => void;
  onBuyMaterial: (idx: number) => void;
  onBuyConsumable: (idx: number) => void;
  onBuyElixir: () => void;
  onPurgeCard: (uid: string) => void;
  onRestock: () => void;
  onForgeTreasure: () => void;
  onExpandPouch: () => void;
  onBuyHeavenKey: () => void;
  onLeave: () => void;
}) {
  const [purging, setPurging] = useState(false);
  const shop = run.shop!;
  const maxPouch = run.maxConsumables ?? 3;
  const tTier = run.treasureTier ?? 0;

  return (
    <main class="panel sub-stage">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <h2>💰 仙城坊市 · 百造奇珍阁（持有 💎{run.gold}）</h2>
        <button type="button" class="btn btn-primary" onClick={onLeave}>
          离开坊市 ➔
        </button>
      </div>

      {shop.isBlackMarket && (
        <div class="black-market-banner">🔥 迷雾鬼市 · 全场七五折特惠（错过此村再无此店）</div>
      )}

      {shop.heavenKeyShardPrice && !run.heavenKeys?.includes('golden') ? (
        <button
          type="button"
          class="btn heaven-key-btn"
          disabled={shop.heavenKeyBought || run.gold < shop.heavenKeyShardPrice}
          onClick={() => {
            sfx.treasure();
            onBuyHeavenKey();
          }}
        >
          ✨ 收购蒙尘【掌天玄金秘钥】（{shop.heavenKeyShardPrice} 灵石 · 已集 {run.heavenKeys?.length ?? 0}/3）
          {shop.heavenKeyBought ? ' [已购]' : ''}
        </button>
      ) : null}

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          class="btn"
          disabled={shop.elixirBought || run.gold < shop.elixirPrice}
          onClick={() => { sfx.coin(); onBuyElixir(); }}
        >
          🍶 壮魄青灵丹（{shop.elixirPrice} 灵石：涨气血上限并大回血）{shop.elixirBought ? ' [已售罄]' : ''}
        </button>
        <button
          type="button"
          class="btn"
          disabled={shop.purged || run.gold < shop.purgePrice || run.deck.length <= 5}
          onClick={() => setPurging(!purging)}
        >
          ✂️ 洗髓删牌（{shop.purgePrice} 灵石 · 余 {3 - (shop.purgeCount ?? 0)} 次）{shop.purged ? ' [已满]' : ''}
        </button>
        <button
          type="button"
          class="btn"
          disabled={run.gold < shop.restockPrice}
          onClick={() => { sfx.coin(); onRestock(); }}
        >
          🔄 刷新全阁货架（{shop.restockPrice} 灵石）
        </button>
        <button
          type="button"
          class="btn"
          disabled={shop.treasureForged || tTier >= 3 || run.gold < shop.treasureForgePrice}
          onClick={() => { sfx.forge(); onForgeTreasure(); }}
        >
          🔨 百造山淬炼法宝（{shop.treasureForgePrice} 灵石：威能+35%{tTier === 1 ? '且充能-1' : ''} · 当前+{tTier}/3）
          {tTier >= 3 ? ' [满阶]' : shop.treasureForged ? ' [本坊已炼]' : ''}
        </button>
        {maxPouch < 4 && (
          <button
            type="button"
            class="btn"
            disabled={run.gold < shop.pouchExpandPrice}
            onClick={() => { sfx.coin(); onExpandPouch(); }}
          >
            👜 乾坤丹符袋扩至 4 格（{shop.pouchExpandPrice} 灵石）
          </button>
        )}
      </div>

      {purging && !shop.purged && (
        <div class="panel" style={{ padding: '12px' }}>
          <div style={{ fontSize: '13px', marginBottom: '8px', color: 'var(--gold)' }}>点击要删去的牌：</div>
          <div class="hand-grid">
            {run.deck.map((inst) => (
              <CardView
                key={inst.uid}
                instance={inst}
                onClick={() => {
                  sfx.slash();
                  onPurgeCard(inst.uid);
                  setPurging(false);
                }}
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 style={{ margin: '0 0 8px', color: 'var(--gold)' }}>乾坤丹符、古宝与天材地宝</h3>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {shop.consumables.map((item, idx) => (
            <button
              key={`${item.def.id}-${idx}`}
              type="button"
              class="btn"
              disabled={item.sold || run.gold < item.price || run.consumables.length >= maxPouch}
              onClick={() => { sfx.coin(); onBuyConsumable(idx); }}
            >
              {item.def.icon} {item.def.name} ({item.price}灵石) — {item.def.description}
              {item.sold ? ' [已购]' : run.consumables.length >= maxPouch ? ' [袋满]' : ''}
            </button>
          ))}
          {shop.relics.map((item, idx) => (
            <button
              key={item.def.id}
              type="button"
              class="btn"
              disabled={item.sold || run.gold < item.price}
              onClick={() => { sfx.coin(); onBuyRelic(idx); }}
            >
              ◈ {item.def.name} ({item.price}灵石) — {item.def.description}{item.sold ? ' [已购]' : ''}
            </button>
          ))}
          {shop.materials.map((item, idx) => (
            <button
              key={item.def.id}
              type="button"
              class="btn"
              disabled={item.sold || run.gold < item.price}
              onClick={() => { sfx.coin(); onBuyMaterial(idx); }}
            >
              ❖ {item.def.materialName} ({item.price}灵石) — {item.def.description}{item.sold ? ' [已购]' : ''}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 style={{ margin: '0 0 8px', color: 'var(--gold)' }}>玉简神通</h3>
        <div class="hand-grid">
          {shop.cards.map((item, idx) => (
            <CardView
              key={item.def.id}
              def={item.def}
              price={item.price}
              disabled={item.sold || run.gold < item.price}
              onClick={() => { sfx.coin(); onBuyCard(idx); }}
            />
          ))}
        </div>
      </div>
    </main>
  );
}

// ==================== 前世遗蜕 ====================
export function RemnantView({
  meta,
  onClaim,
}: {
  meta: MetaSave;
  onClaim: (mode: 'card' | 'treasure' | 'enlighten') => void;
}) {
  const rem = meta.pastLifeRemnant!;
  const leftTreasure = rem.leftTreasureId ? TREASURES[rem.leftTreasureId] : null;
  const leftCardDef = rem.leftCard ? getCardDef(rem.leftCard.defId) : null;

  return (
    <main class="panel sub-stage" style={{ borderColor: '#b68cff' }}>
      <h2>🪦 前世洞府 · 第 {rem.generation} 世遗蜕</h2>
      <p style={{ margin: 0, lineHeight: 1.7 }}>
        荒藤缠绕的石室里端坐着一具与你容貌隐隐相似的枯骨——正是前世【{rem.name}（{LINEAGES[rem.lineage].name}）】在此留下的衣冠冢（前世因果：{rem.deathCause}）。
      </p>
      <div class="choice-list">
        {rem.leftCard && leftCardDef && (
          <button type="button" class="btn choice-btn" onClick={() => { sfx.resonance(); onClaim('card'); }}>
            <strong>继承前世绝学玉简：{leftCardDef.name}{rem.leftCard.upgraded ? '+' : ''}</strong>
            <span class="choice-reward">直接将前世淬炼过的核心神通（含附魔词条）收入本世牌库</span>
          </button>
        )}
        {leftTreasure && (
          <button type="button" class="btn choice-btn" onClick={() => { sfx.resonance(); onClaim('treasure'); }}>
            <strong>收服前世本命法宝：{leftTreasure.name}</strong>
            <span class="choice-reward">{leftTreasure.description}</span>
          </button>
        )}
        <button type="button" class="btn choice-btn" onClick={() => { sfx.resonance(); onClaim('enlighten'); }}>
          <strong>敛骨拜别，参悟前世道果</strong>
          <span class="choice-reward">最大气血永久 +15，并恢复 30 点气血</span>
        </button>
      </div>
    </main>
  );
}

// ==================== 轮回结算页 ====================
export function SettlementView({
  run,
  karmaEarned,
  newAchievements,
  onReturnTitle,
}: {
  run: RunState;
  karmaEarned: number;
  newAchievements: string[];
  onReturnTitle: () => void;
}) {
  const [deckExpanded, setDeckExpanded] = useState(false);
  const [posterNotice, setPosterNotice] = useState('');
  const isWin = run.phase === 'victory';
  const chronicle = buildDaoChronicle(run);
  const rarityRank: Record<string, number> = { supreme: 5, mythic: 4, rare: 3, common: 2, starter: 1, curse: 0 };
  const sortedDeck = [...run.deck].sort(
    (a, b) => (rarityRank[CARDS[b.defId]?.rarity ?? 'starter'] ?? 0) - (rarityRank[CARDS[a.defId]?.rarity ?? 'starter'] ?? 0),
  );
  return (
    <main class="panel sub-stage" style={{ textAlign: 'center', borderColor: isWin ? 'var(--gold-bright)' : 'var(--red)' }}>
      <h2>{isWin ? `✦ ${run.endingTitle ?? '问道飞升'}` : '⏳ 尘缘已尽 · 步入轮回'}</h2>
      <p style={{ color: 'var(--muted)', margin: 0 }}>
        第 {run.generation} 世 · {run.name} · {LINEAGES[run.lineage].name} · 止步 {REALM_NAMES[run.realm]}（气血上限 {run.maxHp}）
      </p>
      <p style={{ margin: 0 }}>{isWin ? '你的道名已刻入三界碑，并解锁更高重【天道劫数】！' : run.deathCause}</p>

      <div class="panel dao-chronicle-box">
        <div class="dao-chronicle-title">📜 《百世道纪 · 第 {run.generation} 世传》</div>
        {chronicle.map((line, i) => (
          <p key={i} class="dao-chronicle-line">
            {line}
          </p>
        ))}
      </div>

      {newAchievements.length > 0 && (
        <div class="panel" style={{ padding: '12px', borderColor: '#ffd875' }}>
          <div style={{ color: '#ffe599', fontWeight: 700, marginBottom: '6px' }}>🏆 此世达成修仙名场面成就！</div>
          {newAchievements.map((aid) => {
            const def = ACHIEVEMENTS.find((a) => a.id === aid);
            return def ? (
              <div key={aid} style={{ fontSize: '13px', color: 'var(--green)' }}>
                ★ 【{def.name}】— {def.unlockText}
              </div>
            ) : null;
          })}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '13px' }}>
        <span class="hud-pill gold">☯ 轮回道果 +{karmaEarned}</span>
        <span class="hud-pill">⚔️ 胜场 {run.stats.battlesWon}</span>
        <span class="hud-pill">💥 最高一击 {run.stats.maxSingleHit ?? 0}</span>
        <span class="hud-pill">✦ 共鸣 {run.stats.resonancesTriggered} 次</span>
      </div>
      <p style={{ fontSize: '13px', color: '#d2b8ff', margin: 0 }}>
        🪦 此世最强神通与法宝已化作【前世遗蜕】，将在下一世踏入同一平行卷时于星脉灵图中静候重逢。
      </p>

      {/* 终局构筑全景复盘（可展开全部卡组） */}
      <div class="panel" style={{ padding: '12px 14px', textAlign: 'left' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <strong style={{ color: 'var(--gold-bright)', fontSize: '13.5px' }}>
            🃏 终局成型构筑复盘（牌库 {run.deck.length} 张 · 古宝 {run.relics.length} 件 · 种子 #{run.seed}）
          </strong>
          <button type="button" class="btn btn-sm" onClick={() => setDeckExpanded((v) => !v)}>
            {deckExpanded ? '收起牌墙' : '展开全部卡组'}
          </button>
        </div>
        {run.relics.length > 0 && (
          <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '6px' }}>
            ◈ 随身古宝：{run.relics.map((id) => RELICS[id]?.name).filter(Boolean).join(' · ')}
          </div>
        )}
        <div class="hand-grid" style={{ marginTop: '8px' }}>
          {(deckExpanded ? sortedDeck : sortedDeck.slice(0, 6)).map((inst) => (
            <CardView key={inst.uid} instance={inst} run={run} />
          ))}
        </div>
      </div>

      {posterNotice && <div style={{ fontSize: '12.5px', color: 'var(--green)' }}>{posterNotice}</div>}

      {run.challengeTarget && (
        <div class="panel" style={{ padding: '10px 14px', borderColor: '#ffd875', background: 'rgba(54, 42, 16, 0.55)' }}>
          {run.stats.battlesWon >= run.challengeTarget.targetWins &&
          (run.stats.maxSingleHit ?? 0) >= run.challengeTarget.targetMaxHit ? (
            <strong style={{ color: '#ffe89c' }}>
              🏆 战帖大胜！已全面超越道友【{run.challengeTarget.challengerName}】的同种仙途记录！
            </strong>
          ) : (
            <span style={{ color: '#e6d8b4', fontSize: '13px' }}>
              ⚔️ 好友战帖对决【{run.challengeTarget.challengerName}】：本世胜场 {run.stats.battlesWon}/{run.challengeTarget.targetWins} · 最高一击 {run.stats.maxSingleHit ?? 0}/{run.challengeTarget.targetMaxHit}
            </span>
          )}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <button
          type="button"
          class="btn"
          onClick={() => {
            const code = exportChallengeCode(run);
            try {
              navigator.clipboard?.writeText(code);
              setPosterNotice('✓ 已复制【天道战帖码】！发给好友在建角页粘贴即可同种接战！');
            } catch {
              setPosterNotice(`战帖码：${code}`);
            }
            sfx.resonance();
          }}
        >
          ⚔️ 复制天道战帖（好友接战）
        </button>
        <button
          type="button"
          class="btn"
          onClick={() => {
            sfx.breakthrough();
            const ok = exportRunPosterPng(run, karmaEarned);
            setPosterNotice(ok ? '✓ 已生成高清国风战绩画卷 PNG 并开始下载！' : '导出失败，请检查浏览器下载权限。');
          }}
        >
          🖼️ 导出国风战绩海报 (PNG)
        </button>
        <button type="button" class="btn btn-primary" onClick={onReturnTitle}>
          重回轮回盘 · 开启下一世
        </button>
      </div>
    </main>
  );
}

// ==================== 轮回天书 · 名场面成就 · 五栏全息万法图鉴总览 ====================
export function CodexScreen({
  meta,
  onUnlockLineage,
  onBuyReroll,
  onBuyTalent,
  onImportMeta,
  onBack,
}: {
  meta: MetaSave;
  onUnlockLineage: (id: LineageId, cost: number) => void;
  onBuyReroll: () => void;
  onBuyTalent: (id: MetaTalentId) => void;
  onImportMeta: (imported: MetaSave) => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<'unlock' | 'stats' | 'achievements' | 'cards' | 'relics' | 'foes'>('unlock');
  const [cardFilter, setCardFilter] = useState<'all' | LineageId | 'neutral'>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | Exclude<CardRarity, 'curse'>>('all');
  const [inspectCardId, setInspectCardId] = useState<string | null>(null);
  const [saveCodeInput, setSaveCodeInput] = useState('');
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [expandedHofIdx, setExpandedHofIdx] = useState<number | null>(0);

  const allCards = Object.values(CARDS).filter((c) => !c.tokenOnly && c.type !== 'curse');
  const filteredCards = allCards.filter((c) => {
    if (cardFilter !== 'all' && c.lineage !== cardFilter) return false;
    if (rarityFilter !== 'all' && c.rarity !== rarityFilter) return false;
    return true;
  });
  const allRelics = Object.values(RELICS);
  const allTreasures = Object.values(TREASURES);
  const allEnemies = Object.values(ENEMIES);
  const inspectDef = inspectCardId ? CARDS[inspectCardId] ?? null : null;
  const inspectGlossary = inspectDef
    ? extractCardGlossary({ uid: 'codex-upg', defId: inspectDef.id, upgraded: true })
    : null;

  return (
    <main class="panel sub-stage" style={{ maxWidth: '980px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <h2>📖 轮回天书 · 万法图鉴</h2>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span class="hud-pill gold">可用道果：{meta.karmaPoints}</span>
          <button type="button" class="btn btn-sm" onClick={onBack}>返回首页</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button type="button" class={`btn btn-sm${tab === 'unlock' ? ' btn-primary' : ''}`} onClick={() => setTab('unlock')}>
          ☯ 轮回殿与生平碑
        </button>
        <button type="button" class={`btn btn-sm${tab === 'stats' ? ' btn-primary' : ''}`} onClick={() => setTab('stats')}>
          📊 百世数据盘
        </button>
        <button type="button" class={`btn btn-sm${tab === 'achievements' ? ' btn-primary' : ''}`} onClick={() => setTab('achievements')}>
          🏆 名场面成就 ({meta.achievements.length}/{ACHIEVEMENTS.length})
        </button>
        <button type="button" class={`btn btn-sm${tab === 'cards' ? ' btn-primary' : ''}`} onClick={() => setTab('cards')}>
          🃏 万法神通录 ({allCards.length})
        </button>
        <button type="button" class={`btn btn-sm${tab === 'relics' ? ' btn-primary' : ''}`} onClick={() => setTab('relics')}>
          ◈ 三界灵宝录 ({allRelics.length + allTreasures.length})
        </button>
        <button type="button" class={`btn btn-sm${tab === 'foes' ? ' btn-primary' : ''}`} onClick={() => setTab('foes')}>
          👹 三界强敌志 ({allEnemies.length})
        </button>
      </div>

      {tab === 'unlock' && (
        <>
          <div class="choice-list">
            {LINEAGE_LIST.filter((l) => l.unlockCost > 0).map((lin) => {
              const owned = meta.unlockedLineages.includes(lin.id);
              return (
                <button
                  key={lin.id}
                  type="button"
                  class="btn choice-btn"
                  disabled={owned || meta.karmaPoints < lin.unlockCost}
                  onClick={() => onUnlockLineage(lin.id, lin.unlockCost)}
                >
                  <strong>解锁新道统：{lin.name}</strong>
                  <span class="choice-reward">{lin.description}</span>
                  <span class="choice-cost">{owned ? '✓ 已解锁' : `消耗 ${lin.unlockCost} 道果`}</span>
                </button>
              );
            })}

            <button
              type="button"
              class="btn choice-btn"
              disabled={meta.rerollCharges >= 6 || meta.karmaPoints < 35 + meta.rerollCharges * 20}
              onClick={onBuyReroll}
            >
              <strong>天机改命 · 开局灵根重掷次数 +1（当前 {meta.rerollCharges}/6）</strong>
              <span class="choice-cost">
                {meta.rerollCharges >= 6 ? '已满级' : `消耗 ${35 + meta.rerollCharges * 20} 道果`}
              </span>
            </button>
          </div>

          {/* 轮回殿道果天赋树（6 项温和功能微调，每项 0~3 级） */}
          <div>
            <h3 style={{ color: 'var(--gold-bright)', margin: '8px 0 6px' }}>
              ✦ 轮回殿 · 道果永久天赋（温和功能微调，建角页可随时勾选纯净模式关闭）
            </h3>
            <div class="talent-grid">
              {META_TALENTS.map((t) => {
                const lv = getMetaTalentLevel(meta, t.id);
                const maxed = lv >= t.maxLevel;
                const nextCost = maxed ? 0 : t.costs[lv];
                return (
                  <button
                    key={t.id}
                    type="button"
                    class={`panel talent-card${lv > 0 ? ' active' : ''}`}
                    disabled={maxed || meta.karmaPoints < nextCost}
                    onClick={() => onBuyTalent(t.id)}
                  >
                    <div class="talent-head">
                      <strong>
                        {t.icon} {t.name}
                      </strong>
                      <span class="talent-lv">Lv.{lv}/{t.maxLevel}</span>
                    </div>
                    <div class="talent-cur">
                      {lv > 0 ? `当前：${t.levelDescs[lv - 1]}` : '尚未参悟'}
                    </div>
                    <div class="talent-next">
                      {maxed ? '✓ 已臻圆满' : `下一级：${t.levelDescs[lv]}（${nextCost} 道果）`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 跨设备存档码导出与导入 */}
          <div class="panel" style={{ padding: '12px 14px', borderColor: 'rgba(159, 243, 230, 0.35)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <strong style={{ color: '#9ff3e6', fontSize: '13.5px' }}>💾 跨设备轮回存档码（换设备/清缓存永不丢档）</strong>
              <button
                type="button"
                class="btn btn-sm"
                onClick={() => {
                  const code = exportMetaSaveCode(meta);
                  setSaveCodeInput(code);
                  try {
                    navigator.clipboard?.writeText(code);
                    setSaveMsg('✓ 已导出并复制存档码到剪贴板！请妥善保存。');
                  } catch {
                    setSaveMsg('✓ 已在下方生成存档码，请手动全选复制保存。');
                  }
                  sfx.click();
                }}
              >
                📤 一键导出并复制
              </button>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={saveCodeInput}
                placeholder="在此粘贴 BW12: 开头的存档码以恢复进度…"
                onInput={(e) => setSaveCodeInput((e.target as HTMLInputElement).value)}
                style={{
                  flex: 1,
                  minWidth: '200px',
                  background: 'var(--bg-deep)',
                  border: '1px solid var(--line-bright)',
                  color: 'var(--text)',
                  padding: '6px 10px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontFamily: 'inherit',
                }}
              />
              <button
                type="button"
                class="btn btn-sm btn-primary"
                disabled={!saveCodeInput.trim()}
                onClick={() => {
                  const res = importMetaSaveCode(saveCodeInput);
                  if (res.ok) {
                    onImportMeta(res.meta);
                    setSaveMsg('✦ 存档恢复成功！历世道果、天赋与成就已同步。');
                    setSaveCodeInput('');
                  } else {
                    setSaveMsg(`✖ ${res.error}`);
                  }
                }}
              >
                📥 导入存档
              </button>
            </div>
            {saveMsg && <div style={{ marginTop: '6px', fontSize: '12px', color: saveMsg.startsWith('✖') ? '#ff9ca8' : 'var(--green)' }}>{saveMsg}</div>}
          </div>

          {meta.hallOfFame.length > 0 && (
            <div>
              <h3 style={{ color: 'var(--gold)', margin: '8px 0' }}>📜 百世生平碑（点击展开本世《百世道纪》）</h3>
              <div class="choice-list">
                {meta.hallOfFame.slice(0, 12).map((row, idx) => {
                  const open = expandedHofIdx === idx;
                  return (
                    <div
                      key={`${row.generation}-${row.name}-${idx}`}
                      class="panel"
                      style={{ padding: '10px 14px', fontSize: '13px', cursor: row.chronicle?.length ? 'pointer' : 'default' }}
                      onClick={() => row.chronicle?.length && setExpandedHofIdx(open ? null : idx)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span>
                          <strong>第 {row.generation} 世 · {row.name}</strong>（{LINEAGES[row.lineage].name} · {REALM_NAMES[row.realm]} · 气血 {row.maxHp}
                          {row.ascension ? ` · 天道${row.ascension}重` : ''}）— {row.cause}
                        </span>
                        <span style={{ color: 'var(--gold)', fontSize: '12px' }}>
                          道果 +{row.karmaEarned} {row.chronicle?.length ? (open ? '▾' : '▸') : ''}
                        </span>
                      </div>
                      {open && row.chronicle && row.chronicle.length > 0 && (
                        <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed rgba(223,196,149,0.22)' }}>
                          {row.chronicle.map((line, li) => (
                            <p key={li} class="dao-chronicle-line" style={{ fontSize: '12.5px' }}>
                              {line}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'stats' && (() => {
        const totalRuns = Math.max(0, meta.totalLives);
        const winPct = totalRuns > 0 ? Math.round((meta.victories / totalRuns) * 100) : 0;
        const bestHit = Math.max(0, ...meta.hallOfFame.map((h) => h.maxSingleHit ?? 0));
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div class="talent-grid">
              <div class="panel" style={{ padding: '12px 14px' }}>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>总历世 / 通关率</div>
                <strong style={{ fontSize: '20px', color: 'var(--gold-bright)' }}>
                  {totalRuns} 世 · {winPct}%
                </strong>
                <div style={{ fontSize: '12px', color: 'var(--green)' }}>
                  证道 {meta.victories} 次（超脱真结局 {meta.trueVictories} 次）
                </div>
              </div>
              <div class="panel" style={{ padding: '12px 14px' }}>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>最高记录</div>
                <strong style={{ fontSize: '20px', color: '#9ff3e6' }}>
                  极伤 {bestHit} · 天道 {meta.maxAscensionUnlocked} 重
                </strong>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  名场面成就 {meta.achievements.length}/{ACHIEVEMENTS.length}
                </div>
              </div>
              <div class="panel" style={{ padding: '12px 14px' }}>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>图鉴收集进度</div>
                <div style={{ fontSize: '13px', color: 'var(--text)', marginTop: '4px' }}>
                  神通 {meta.discoveredCards.length}/{allCards.length} · 古宝 {meta.discoveredRelics.length}/{allRelics.length} · 强敌 {meta.discoveredEnemies.length}/{allEnemies.length}
                </div>
              </div>
            </div>

            <div class="panel" style={{ padding: '12px 14px' }}>
              <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)', fontSize: '14px' }}>五大主道统历世胜率统计（近 25 世归档）</h3>
              <div class="talent-grid">
                {LINEAGE_LIST.map((lin) => {
                  const runs = meta.hallOfFame.filter((h) => h.lineage === lin.id);
                  const wins = runs.filter((h) => h.outcome !== 'death').length;
                  const pct = runs.length > 0 ? Math.round((wins / runs.length) * 100) : 0;
                  return (
                    <div key={lin.id} class="panel" style={{ padding: '10px 12px', fontSize: '12.5px' }}>
                      <strong style={{ color: 'var(--gold)' }}>{lin.name}</strong>
                      <div style={{ marginTop: '4px', color: 'var(--muted)' }}>
                        归档 {runs.length} 世 · 胜 {wins} 世（胜率 {pct}%）
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {tab === 'achievements' && (
        <div class="choice-list">
          {ACHIEVEMENTS.map((ach) => {
            const done = meta.achievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                class="panel"
                style={{
                  padding: '12px 16px',
                  borderColor: done ? '#ffd875' : 'var(--line)',
                  opacity: done ? 1 : 0.78,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ color: done ? '#ffe599' : 'var(--text)' }}>
                    {done ? '★ ' : '☆ '}
                    {ach.name}
                  </strong>
                  <span style={{ fontSize: '12px', color: done ? 'var(--green)' : 'var(--muted)' }}>
                    {done ? '✓ 已达成并解锁入池' : '未达成'}
                  </span>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>条件：{ach.conditionText}</div>
                <div style={{ fontSize: '12px', color: 'var(--gold)', marginTop: '3px' }}>奖励：{ach.unlockText}</div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'cards' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
              💡 点击任意神通玉简，可对比【初始凡品 vs 洞府升阶(+)】数值并试听物理建模神通音效！
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {(
                [
                  ['all', '全部'],
                  ['sword', '剑修'],
                  ['demon', '魔修'],
                  ['alchemy', '丹修'],
                  ['array', '阵修'],
                  ['body', '体修'],
                  ['neutral', '五行通池'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  class={`btn btn-sm${cardFilter === key ? ' btn-primary' : ''}`}
                  onClick={() => setCardFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {(
                [
                  ['all', '全品阶'],
                  ['supreme', '❖玄天钻晶'],
                  ['mythic', '✦仙品鎏金'],
                  ['rare', '◈宝品玄蓝'],
                  ['common', '◆灵品翠玉'],
                  ['starter', '◇凡品青石'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  class={`btn btn-sm${rarityFilter === key ? ' btn-primary' : ''}`}
                  onClick={() => setRarityFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div class="hand-grid">
            {filteredCards.map((def) => (
              <CardView
                key={def.id}
                def={def}
                onClick={() => {
                  sfx.cardSelect();
                  setInspectCardId(def.id);
                }}
              />
            ))}
          </div>
        </>
      )}

      {tab === 'relics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)' }}>
              🏺 本命与通天法宝（{allTreasures.length} 件 · 战中充能主动祭出）
            </h3>
            <div class="glossary-grid">
              {allTreasures.map((tr) => (
                <div key={tr.id} class="panel" style={{ padding: '10px 12px', borderColor: 'rgba(250, 224, 174, 0.42)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <strong style={{ color: 'var(--gold-bright)', fontSize: '14px' }}>🏺 {tr.name}</strong>
                    <span style={{ fontSize: '11px', color: '#8fd2ff' }}>充能 {tr.maxCharge} 牌</span>
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--muted)', lineHeight: 1.5 }}>{tr.description}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)' }}>
              ◈ 三界古宝与天道破境法则（{allRelics.length} 件 · 已收录 {meta.discoveredRelics.length}）
            </h3>
            <div class="glossary-grid">
              {allRelics.map((rel) => {
                const seen = meta.discoveredRelics.includes(rel.id);
                const isLaw = rel.rarity === 'law';
                const minW =
                  (rel.minAct ?? 1) >= 7
                    ? '仙界玄宝'
                    : (rel.minAct ?? 1) >= 4
                      ? '灵界通宝'
                      : isLaw
                        ? '天道法则'
                        : '三界古宝';
                return (
                  <div
                    key={rel.id}
                    class="panel"
                    style={{
                      padding: '10px 12px',
                      borderColor: isLaw ? '#ffd875' : seen ? 'var(--line-bright)' : 'var(--line)',
                      opacity: seen || isLaw ? 1 : 0.84,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <strong style={{ color: isLaw ? '#ffe599' : 'var(--gold-bright)', fontSize: '13.5px' }}>
                        {isLaw ? '★ ' : '◈ '}
                        {rel.name}
                      </strong>
                      <span style={{ fontSize: '11px', color: seen ? 'var(--green)' : 'var(--muted)' }}>
                        {minW}{seen ? ' · 已收录' : ''}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.48 }}>{rel.description}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold)' }}>
              💊 乾坤丹符录（{Object.keys(CONSUMABLES).length} 种 · 战中 0 真元瞬发）
            </h3>
            <div class="glossary-grid">
              {Object.values(CONSUMABLES).map((con) => (
                <div key={con.id} class="panel" style={{ padding: '9px 12px' }}>
                  <strong style={{ color: 'var(--gold-bright)', fontSize: '13px' }}>
                    {con.icon} {con.name}
                  </strong>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '3px' }}>{con.description}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'foes' && (
        <div class="lineage-grid">
          {allEnemies.map((foe) => (
            <div key={foe.id} class="panel" style={{ padding: '12px' }}>
              <div class="lineage-thumb-wrap" style={{ height: '165px' }}>
                <img
                  src={ENEMY_PORTRAITS_BY_ID[foe.id] ?? ENEMY_FALLBACK_PORTRAITS[foe.artStyle]}
                  alt={foe.name}
                  class="lineage-thumb"
                />
              </div>
              <strong style={{ color: 'var(--gold-bright)', fontSize: '15px' }}>{foe.name}</strong>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                {WORLD_INFO[getWorldByAct(foe.act)].badge} · {foe.act === 10 ? '终幕·天庭' : `第 ${foe.act} 平行卷`} · {foe.title} · 气血 {foe.maxHp}
              </div>
              {foe.trait && (
                <div style={{ fontSize: '12px', color: '#ffb88c', marginTop: '4px' }}>
                  ⚖ 法则【{foe.trait.name}】：{foe.trait.description}
                </div>
              )}
              {foe.phase2 && (
                <div style={{ fontSize: '12px', color: '#e2c6ff', marginTop: '4px' }}>
                  👹 二阶段：{foe.phase2.title}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 神通玉简全息升阶检视器 + 音效试听台 */}
      {inspectDef && inspectGlossary && (
        <div class="modal-backdrop" onClick={() => setInspectCardId(null)}>
          <div
            class="panel modal-box card-inspector-modal"
            style={{ maxWidth: '640px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>
                  🔍 神通检视 · {inspectDef.name}
                </h3>
                <small style={{ color: 'var(--muted)' }}>
                  所属：
                  {inspectDef.lineage === 'neutral' || inspectDef.lineage === 'curse'
                    ? '五行通池神通'
                    : LINEAGES[inspectDef.lineage].name}
                </small>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  class="btn btn-sm btn-primary"
                  onClick={() =>
                    sfx.playCardSignature({
                      element: inspectDef.element,
                      type: inspectDef.type,
                      hits: inspectDef.effect.hits ?? 1,
                      comboCount: 2,
                      isHeavy: inspectDef.rarity === 'mythic' || inspectDef.rarity === 'supreme' || inspectDef.cost >= 2,
                      selfHpBurn: Boolean(inspectDef.effect.selfHpCost || inspectDef.effect.maxHpCost),
                    })
                  }
                >
                  🔊 试听神通音效
                </button>
                <button type="button" class="btn btn-sm" onClick={() => setInspectCardId(null)}>
                  关闭
                </button>
              </div>
            </div>

            <div class="inspector-cards-compare">
              <div class="inspector-col">
                <span class="inspector-col-label">初始凡品</span>
                <CardView instance={{ uid: 'codex-base', defId: inspectDef.id, upgraded: false }} />
              </div>
              <div class="inspector-arrow">➔</div>
              <div class="inspector-col">
                <span class="inspector-col-label upgraded">✨ 洞府参悟升阶 (+)</span>
                <CardView instance={{ uid: 'codex-upg', defId: inspectDef.id, upgraded: true }} />
              </div>
            </div>

            {(inspectGlossary.entries.length > 0 || inspectGlossary.comboTip) && (
              <div class="preview-glossary-box" style={{ marginTop: '12px' }}>
                {inspectGlossary.entries.map((g) => (
                  <div key={g.plainTitle} class="preview-glossary-line">
                    <strong>{g.plainTitle}：</strong>
                    <span>{g.desc}</span>
                  </div>
                ))}
                {inspectGlossary.comboTip && (
                  <div class="preview-glossary-line combo">
                    <span>{inspectGlossary.comboTip}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
