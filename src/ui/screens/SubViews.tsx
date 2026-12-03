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
import { getArenaStageBackdrop } from '../components/ArenaBackdrops';
import { getEnemyBattleSprite } from '../components/BattleSprites';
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
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (document.querySelector('.modal-backdrop')) return;
      if (e.code.startsWith('Digit')) {
        const idx = Number(e.code.slice(5)) - 1;
        if (idx >= 0 && idx < options.length) {
          e.preventDefault();
          sfx.breakthrough();
          onSelectBlessing(options[idx].id);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [options, onSelectBlessing]);

  const stageBg = getArenaStageBackdrop(run.act, getWorldByAct(run.act));
  const guideSprite = getEnemyBattleSprite('e4-boss-dao', 'celestial');

  return (
    <main
      class="sts2-scene-wrap sts2-blessing-scene"
      style={{ '--scene-bg': `url(${stageBg})` } as Record<string, string>}
    >
      <div class="sts2-blessing-stage">
        <div class="sts2-neow-guide">
          <div class="sts2-neow-bubble">
            “第 {run.generation} 世轮回残魂，你又回到了山门之前……选一道天命因果，去改写此世宿命吧。”
          </div>
          <div class="sts2-neow-sprite-wrap">
            <div class="sts2-ground-shadow" aria-hidden="true" />
            <img src={guideSprite} alt="轮回接引古仙" class="sts2-neow-sprite" draggable={false} />
          </div>
          <span class="sts2-neow-name">☯ 轮回司命 · 接引古仙</span>
        </div>

        <div class="panel sts2-blessing-panel">
          <h2>☯ 天道法旨 · 破壳赐福四选一</h2>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: '13px' }}>
            择一道天命机缘开启此世仙途（支持键盘 <strong>1~4</strong> 键速选）：
          </p>
          <div class="choice-list">
            {options.map((opt, idx) => (
              <button
                key={opt.id}
                type="button"
                class="btn choice-btn blessing-card"
                onClick={() => {
                  sfx.breakthrough();
                  onSelectBlessing(opt.id);
                }}
              >
                <strong>[{idx + 1}] ✦ {opt.title}</strong>
                <span class="choice-cost">{opt.costText}</span>
                <span class="choice-reward">赐福：{opt.rewardText}</span>
              </button>
            ))}
          </div>
        </div>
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
  const [draftOpen, setDraftOpen] = useState(false);
  const worldId = getWorldByAct(run.act);
  const stageBg = getArenaStageBackdrop(run.act, worldId);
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
      if (e.key === 'Escape' && draftOpen) {
        setDraftOpen(false);
        return;
      }
      if ((e.code === 'KeyS') && draftOpen && !rew.pickedCard) {
        e.preventDefault();
        sfx.click();
        setDraftOpen(false);
        return;
      }
      if ((e.code === 'KeyC') && !draftOpen && !rew.pickedCard && rew.cardChoices.length > 0) {
        e.preventDefault();
        sfx.cardSelect();
        setDraftOpen(true);
        return;
      }
      if (!rew.pickedCard && (e.key === '1' || e.key === '2' || e.key === '3')) {
        const card = rew.cardChoices[Number(e.key) - 1];
        if (card) {
          e.preventDefault();
          if (card.rarity === 'supreme') sfx.breakthrough();
          else sfx.click();
          setDraftOpen(false);
          onPickCard(card.id);
        }
      } else if (e.key === 'Enter' && canContinueNow && !draftOpen) {
        e.preventDefault();
        sfx.click();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rew.pickedCard, rew.cardChoices, canContinueNow, draftOpen]);

  const hasLootItems =
    (rew.cardChoices.length > 0 && !rew.pickedCard) ||
    (rew.relicReward && !rew.pickedRelic) ||
    (rew.consumableReward && !rew.pickedConsumable) ||
    (rew.materialReward && !rew.pickedMaterial) ||
    (rew.treasureReward && !rew.pickedTreasure);

  return (
    <main
      class="sts2-scene-wrap sts2-reward-scene"
      style={{ '--scene-bg': `url(${stageBg})` } as Record<string, string>}
    >
      <div class="sts2-loot-scroll">
        <div class="sts2-loot-banner">
          <span>
            {rew.worldAscensionTitle
              ? rew.worldAscensionTitle
              : rew.isBossReward
                ? `破境功成 · ${gradeTitle}`
                : '✦ 斗法大胜 · 战利品袋 ✦'}
          </span>
        </div>

        {rew.worldAscensionDesc && (
          <div class="sts2-ascension-note">{rew.worldAscensionDesc}</div>
        )}

        {(rew.gold > 0 || rew.maxHpGained || rew.daoTokenGained || rew.heavenKeyGained) && (
          <div class="sts2-loot-summary-strip">
            {rew.gold > 0 && <span class="sts2-loot-pill gold">💎 +{rew.gold} 灵石</span>}
            {rew.maxHpGained ? <span class="sts2-loot-pill hp">❤ 上限 +{rew.maxHpGained}</span> : null}
            {rew.daoTokenGained ? <span class="sts2-loot-pill dao">✦ 掌天道果 ×1</span> : null}
            {rew.heavenKeyGained ? (
              <span class="sts2-loot-pill key">
                {HEAVEN_KEY_LABEL[rew.heavenKeyGained]} ({run.heavenKeys?.length ?? 0}/3)
              </span>
            ) : null}
          </div>
        )}

        {/* 灵界/仙界/天道/辅修 必选/可选升维抉择 */}
        {rew.trueSpiritChoices && rew.trueSpiritChoices.length > 0 && !rew.pickedTrueSpirit && (
          <div class="sts2-reward-section">
            <h3 style={{ color: '#8ff5e2' }}>🦅 灵界法则升维：择一觉醒【真灵血脉】（必选）</h3>
            <div class="choice-list">
              {rew.trueSpiritChoices.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  class="btn choice-btn"
                  style={{ borderColor: '#8ff5e2' }}
                  onClick={() => { sfx.breakthrough(); onPickTrueSpirit(sp.id); }}
                >
                  <strong>[{sp.badge}] {sp.name}</strong>
                  <span class="choice-reward">{sp.description}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {rew.supremeLawChoices && rew.supremeLawChoices.length > 0 && !rew.pickedSupremeLaw && (
          <div class="sts2-reward-section">
            <h3 style={{ color: '#ffe599' }}>⏳ 仙界法则升维：参悟【仙界大道法则】（必选）</h3>
            <div class="choice-list">
              {rew.supremeLawChoices.map((sl) => (
                <button
                  key={sl.id}
                  type="button"
                  class="btn choice-btn"
                  style={{ borderColor: '#ffd875' }}
                  onClick={() => { sfx.breakthrough(); onPickSupremeLaw(sl.id); }}
                >
                  <strong>[{sl.badge}] {sl.name}</strong>
                  <span class="choice-reward">{sl.description}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {rew.lawChoices && rew.lawChoices.length > 0 && !rew.pickedLaw && (
          <div class="sts2-reward-section">
            <h3 style={{ color: '#ffe599' }}>★ 天道破境赐福：择一金色天道法则</h3>
            <div class="choice-list">
              {rew.lawChoices.map((law) => (
                <button
                  key={law.id}
                  type="button"
                  class="btn choice-btn"
                  style={{ borderColor: '#ffd875' }}
                  onClick={() => { sfx.breakthrough(); onPickLaw(law.id); }}
                >
                  <strong>{law.name}</strong>
                  <span class="choice-reward">{law.description}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {rew.methodChoices && rew.methodChoices.length > 0 && !rew.pickedMethod && (
          <div class="sts2-reward-section">
            <h3 style={{ color: '#9cf5be' }}>☯ 兼修异派：择一【辅修心法】开启双修化学反应（可不选）</h3>
            <div class="choice-list">
              {rew.methodChoices.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  class="btn choice-btn"
                  style={{ borderColor: '#68c98e' }}
                  onClick={() => { sfx.resonance(); onPickMethod(m.id); }}
                >
                  <strong>[{m.badge}] {m.name}</strong>
                  <span class="choice-reward">{m.description}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STS2 经典战利品袋逐项清单 */}
        <div class="sts2-loot-list">
          {rew.cardChoices.length > 0 && !rew.pickedCard && (
            <button
              type="button"
              class={`sts2-loot-row is-cards${rew.cardChoices.some((d) => d.rarity === 'supreme') ? ' is-supreme-drop' : ''}`}
              onClick={() => {
                sfx.cardSelect();
                setDraftOpen(true);
              }}
            >
              <span class="sts2-loot-icon">🃏</span>
              <span class="sts2-loot-text">
                <strong>
                  {rew.cardChoices.some((d) => d.rarity === 'supreme')
                    ? '❖ 择取神通牌（内含玄天钻晶绝世神通！）'
                    : '择取一枚神通玉简（3 选 1）'}
                </strong>
                <small>点击展开全屏发牌台 · 快捷键 1/2/3 直接收取</small>
              </span>
              <span class="sts2-loot-arrow">开启 ➔</span>
            </button>
          )}

          {rew.relicReward && !rew.pickedRelic && (
            <button type="button" class="sts2-loot-row is-relic" onClick={() => { sfx.coin(); onPickRelic(); }}>
              <span class="sts2-loot-icon">◈</span>
              <span class="sts2-loot-text">
                <strong>收取古宝：{rew.relicReward.name}</strong>
                <small>{rew.relicReward.description}</small>
              </span>
              <span class="sts2-loot-arrow">收入</span>
            </button>
          )}

          {rew.consumableReward && !rew.pickedConsumable && (
            <button type="button" class="sts2-loot-row" onClick={() => { sfx.pill(); onPickConsumable(); }}>
              <span class="sts2-loot-icon">{rew.consumableReward.icon}</span>
              <span class="sts2-loot-text">
                <strong>收入丹符袋：{rew.consumableReward.name}</strong>
                <small>{rew.consumableReward.description}</small>
              </span>
              <span class="sts2-loot-arrow">收入</span>
            </button>
          )}

          {rew.materialReward && !rew.pickedMaterial && (
            <button type="button" class="sts2-loot-row" onClick={() => { sfx.click(); onPickMaterial(); }}>
              <span class="sts2-loot-icon">❖</span>
              <span class="sts2-loot-text">
                <strong>收取附魔仙材：{rew.materialReward.materialName}</strong>
                <small>{rew.materialReward.description}</small>
              </span>
              <span class="sts2-loot-arrow">收入</span>
            </button>
          )}

          {rew.treasureReward && !rew.pickedTreasure && (
            <button type="button" class="sts2-loot-row is-relic" onClick={() => { sfx.treasure(); onPickTreasure(); }}>
              <span class="sts2-loot-icon">🏺</span>
              <span class="sts2-loot-text">
                <strong>收取本命法宝：{rew.treasureReward.name}</strong>
                <small>{rew.treasureReward.description}</small>
              </span>
              <span class="sts2-loot-arrow">收入</span>
            </button>
          )}

          {!hasLootItems && (
            <div class="sts2-loot-empty">✓ 本战所有战利品已尽数收入囊中！</div>
          )}
        </div>

        <div class="sts2-loot-footer">
          <button
            type="button"
            class="btn btn-primary sts2-proceed-btn"
            disabled={!canContinueNow}
            onClick={() => {
              sfx.click();
              onContinue();
            }}
          >
            {rew.isBossReward ? '踏入下一幕仙途 ➔' : '继续前进 ➔'}
          </button>
        </div>
      </div>

      {/* STS2 第二段：全屏暗底悬浮三选一发牌台 */}
      {draftOpen && !rew.pickedCard && rew.cardChoices.length > 0 && (
        <div class="modal-backdrop sts2-draft-overlay" onClick={() => setDraftOpen(false)}>
          <div class="sts2-draft-stage" onClick={(e) => e.stopPropagation()}>
            <div class="sts2-draft-title">
              {rew.cardChoices.some((d) => d.rarity === 'supreme')
                ? '❖ 祥瑞贯日 · 择一神通收入牌库 ❖'
                : '✦ 择一神通收入牌库 ✦'}
            </div>
            <div class="sts2-draft-cards">
              {rew.cardChoices.map((def, idx) => (
                <div key={def.id} class="sts2-draft-card-slot">
                  <CardView
                    def={def}
                    hotkeyLabel={String(idx + 1)}
                    onClick={() => {
                      if (def.rarity === 'supreme') sfx.breakthrough();
                      else sfx.click();
                      setDraftOpen(false);
                      onPickCard(def.id);
                    }}
                  />
                </div>
              ))}
            </div>
            <div class="sts2-draft-actions">
              <button
                type="button"
                class="btn"
                onClick={() => {
                  sfx.click();
                  setDraftOpen(false);
                }}
              >
                暂不选取 · 返回战利品袋
              </button>
            </div>
          </div>
        </div>
      )}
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
  const [tab, setTab] = useState<'enchant' | 'brew' | 'purge' | 'fuse' | 'sha' | null>('enchant');
  const [selectedMat, setSelectedMat] = useState<EnchantId | undefined>(run.materials[0]);
  const [previewUpgradeUid, setPreviewUpgradeUid] = useState<string | null>(null);
  const [fusePick, setFusePick] = useState<string[]>([]);
  const [brewMsg, setBrewMsg] = useState('');
  const [tokenMsg, setTokenMsg] = useState('');
  const purgeLocked = run.relics.includes('rel-fifth-pouch');
  const worldId = getWorldByAct(run.act);
  const stageBg = getArenaStageBackdrop(run.act, worldId);
  const previewCard = previewUpgradeUid ? run.deck.find((c) => c.uid === previewUpgradeUid) ?? null : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === 'Escape' && previewUpgradeUid) {
        setPreviewUpgradeUid(null);
        return;
      }
      if (run.abodeUsed && (e.key === 'Enter' || e.code === 'Space')) {
        if (document.querySelector('.modal-backdrop')) return;
        e.preventDefault();
        onLeave();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [run.abodeUsed, previewUpgradeUid, onLeave]);

  return (
    <main
      class="sts2-scene-wrap sts2-campfire-scene"
      style={{ '--scene-bg': `url(${stageBg})` } as Record<string, string>}
    >
      <div class="sts2-campfire-stage">
        <div class="sts2-campfire-header">
          <div class="sts2-campfire-flame" aria-hidden="true">
            <svg viewBox="0 0 120 120" class="sts2-flame-svg">
              <defs>
                <radialGradient id="campGlow" cx="50%" cy="62%" r="48%">
                  <stop offset="0%" stop-color="#fff4b8" stop-opacity="0.95" />
                  <stop offset="45%" stop-color="#ff9933" stop-opacity="0.65" />
                  <stop offset="100%" stop-color="#ff4400" stop-opacity="0" />
                </radialGradient>
              </defs>
              <circle cx="60" cy="70" r="52" fill="url(#campGlow)" />
              <path d="M60 16 C78 44, 92 64, 80 88 C74 99, 46 99, 40 88 C28 64, 42 44, 60 16 Z" fill="#ff7b29" opacity="0.92" />
              <path d="M60 34 C72 54, 78 68, 71 84 C67 92, 53 92, 49 84 C42 68, 48 54, 60 34 Z" fill="#ffd966" />
              <ellipse cx="60" cy="94" rx="34" ry="8" fill="#2b1912" stroke="#9e6d3e" stroke-width="2" />
            </svg>
          </div>
          <h2>🔥 洞府丹庐 · 篝火闭关</h2>
          <p>丹火摇曳，择一闭关法门潜修；富余【掌天道果】可额外免费参悟。</p>
        </div>

        {/* 掌天绿液参悟（不占常规闭关次数！） */}
        {run.daoTokens > 0 && (
          <div class="sts2-dao-bonus-bar">
            <div class="sts2-dao-bonus-title">
              ✦ 掌天绿液参悟（额外免费 · 持有 {run.daoTokens} 枚道果）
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
          <div class="sts2-camp-done-box">
            <p>{brewMsg || '本次洞府闭关功成，道心澄澈，气息已然稳固。'}</p>
            <button type="button" class="btn btn-primary sts2-proceed-btn" onClick={onLeave}>
              出关重返仙途 ➔
            </button>
          </div>
        ) : (
          <>
            {/* STS2 标志性大圆形篝火抉择徽章环 */}
            <div class="sts2-camp-orbs">
              <button
                type="button"
                class={`sts2-camp-orb${tab === 'brew' ? ' is-selected' : ''}`}
                onClick={() => { sfx.click(); setTab('brew'); }}
              >
                <span class="sts2-camp-orb-ico">⚗️</span>
                <strong>开炉炼丹</strong>
                <small>回血 / 凝奇丹</small>
              </button>
              <button
                type="button"
                class={`sts2-camp-orb${tab === 'enchant' ? ' is-selected' : ''}`}
                onClick={() => { sfx.click(); setTab('enchant'); }}
              >
                <span class="sts2-camp-orb-ico">🔨</span>
                <strong>淬火升阶</strong>
                <small>升级 / 熔材附魔</small>
              </button>
              <button
                type="button"
                class={`sts2-camp-orb${tab === 'fuse' ? ' is-selected' : ''}`}
                onClick={() => { sfx.click(); setTab('fuse'); }}
              >
                <span class="sts2-camp-orb-ico">🔥</span>
                <strong>神通熔炉</strong>
                <small>二合一炼高阶+</small>
              </button>
              <button
                type="button"
                class={`sts2-camp-orb${tab === 'purge' ? ' is-selected' : ''}`}
                onClick={() => { sfx.click(); setTab('purge'); }}
              >
                <span class="sts2-camp-orb-ico">✂️</span>
                <strong>斩三尸</strong>
                <small>删废牌并回血</small>
              </button>
              {!run.heavenKeys?.includes('verdant') && (
                <button
                  type="button"
                  class="sts2-camp-orb is-key"
                  onClick={() => {
                    sfx.breakthrough();
                    setBrewMsg(onForgeVerdantKey());
                  }}
                >
                  <span class="sts2-camp-orb-ico">🌿</span>
                  <strong>凝练青木钥</strong>
                  <small>已集 {run.heavenKeys?.length ?? 0}/3</small>
                </button>
              )}
              {run.stage >= 3 && (
                <button
                  type="button"
                  class={`sts2-camp-orb${tab === 'sha' ? ' is-selected' : ''}`}
                  onClick={() => { sfx.click(); setTab('sha'); }}
                >
                  <span class="sts2-camp-orb-ico">🌊</span>
                  <strong>洗煞仙池</strong>
                  <small>煞气 {run.shaCorruption ?? 0}%</small>
                </button>
              )}
            </div>

            <div class="sts2-camp-drawer">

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
                        sfx.cardSelect();
                        setPreviewUpgradeUid(inst.uid);
                      }}
                    />
                  ))}
              </div>
              {/* STS2 洞府锻造：升级前后双卡并排对照预览弹窗 */}
              {previewCard && (
                <div class="modal-backdrop" onClick={() => setPreviewUpgradeUid(null)}>
                  <div class="panel modal-box sts2-forge-compare-modal" onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>
                        🔨 淬火升阶预览{selectedMat ? ` · 熔入【${ENCHANTS[selectedMat].materialName}】` : ''}
                      </h3>
                      <button type="button" class="btn btn-sm" onClick={() => setPreviewUpgradeUid(null)}>
                        取消
                      </button>
                    </div>
                    <div class="sts2-forge-compare-row">
                      <div class="sts2-forge-col">
                        <span class="sts2-forge-tag">当前玉简</span>
                        <CardView instance={previewCard} run={run} />
                      </div>
                      <div class="sts2-forge-arrow" aria-hidden="true">➔</div>
                      <div class="sts2-forge-col">
                        <span class="sts2-forge-tag is-after">升阶淬火后</span>
                        <CardView
                          instance={{
                            ...previewCard,
                            upgraded: true,
                            enchant: selectedMat ?? previewCard.enchant,
                          }}
                          run={run}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '14px' }}>
                      <button type="button" class="btn" onClick={() => setPreviewUpgradeUid(null)}>
                        重选其他神通
                      </button>
                      <button
                        type="button"
                        class="btn btn-primary"
                        onClick={() => {
                          if (selectedMat) sfx.forge();
                          else sfx.resonance();
                          const uid = previewCard.uid;
                          setPreviewUpgradeUid(null);
                          onUpgradeEnchant(uid, selectedMat);
                        }}
                      >
                        🔥 确认淬火升阶
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'brew' && (
            <div class="choice-list">
              {run.relics.includes('rel-boss-coffee') && (
                <div class="panel" style={{ padding: '10px 14px', borderColor: 'var(--red)', color: '#ffb3bd', fontSize: '13px' }}>
                  🔥 【不灭真火盏】已封锁洞府开炉炼丹回血（作为每回合 +1 常驻真元的代价），请改用淬火升阶、熔炉或斩三尸！
                </div>
              )}
              <button
                type="button"
                class="btn choice-btn"
                disabled={run.relics.includes('rel-boss-coffee')}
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
                disabled={run.relics.includes('rel-boss-coffee')}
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
            </div>
          </>
        )}
      </div>
    </main>
  );
}

// ==================== 红尘奇遇（STS2 左氛围画框 + 右羊皮卷绿红利弊长条） ====================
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
  const worldId = getWorldByAct(run.act);
  const stageBg = getArenaStageBackdrop(run.act, worldId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (document.querySelector('.modal-backdrop')) return;
      if (run.eventResultText) {
        if (e.key === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          onLeave();
        }
        return;
      }
      if (e.code.startsWith('Digit')) {
        const idx = Number(e.code.slice(5)) - 1;
        const ch = ev.choices[idx];
        if (ch && !(ch.goldCost && run.gold < ch.goldCost)) {
          e.preventDefault();
          sfx.click();
          onChoose(ch.id);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [run.eventResultText, run.gold, ev.choices, onChoose, onLeave]);
  return (
    <main
      class="sts2-scene-wrap sts2-event-scene"
      style={{ '--scene-bg': `url(${stageBg})` } as Record<string, string>}
    >
      <div class="sts2-event-board">
        <div
          class="sts2-event-art-frame"
          style={{ '--event-bg': `url(${stageBg})` } as Record<string, string>}
        >
          <div class="sts2-event-art-emblem" aria-hidden="true">☯</div>
          <div class="sts2-event-art-plaque">
            <small>红尘奇遇 · {WORLD_INFO[worldId].name}</small>
            <strong>{ev.title}</strong>
          </div>
        </div>

        <div class="sts2-event-scroll">
          <h2>{ev.title}</h2>
          <p class="sts2-event-prose">{ev.prose}</p>

          {run.eventResultText ? (
            <div class="sts2-event-result">
              <p>{run.eventResultText}</p>
              <button type="button" class="btn btn-primary sts2-proceed-btn" onClick={onLeave}>
                继续赶路 ➔
              </button>
            </div>
          ) : (
            <div class="sts2-event-choices">
              {ev.choices.map((ch) => {
                const cantAfford = Boolean(ch.goldCost && run.gold < ch.goldCost);
                const isSecret = Boolean(ch.reqLineage || ch.reqRootElement);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    class={`sts2-event-choice${isSecret ? ' is-secret' : ''}`}
                    disabled={cantAfford}
                    onClick={() => {
                      sfx.click();
                      onChoose(ch.id);
                    }}
                  >
                    <div class="sts2-ev-ch-top">
                      <strong>
                        {isSecret && <span class="secret-badge">✦ 宿命秘选</span>}
                        {ch.label}
                      </strong>
                      {typeof ch.gambleChance === 'number' && (
                        <span class="gamble-badge">🎲 {Math.round(ch.gambleChance * 100)}%</span>
                      )}
                    </div>
                    <div class="sts2-ev-ch-tags">
                      <span class="sts2-tag-gain">[+ {ch.rewardText}]</span>
                      {ch.detail && (
                        <span class="sts2-tag-cost">
                          [- {ch.detail}{cantAfford ? ' · 灵石不足' : ''}]
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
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
  const [merchantBark, setMerchantBark] = useState<string>(
    shop.isBlackMarket
      ? '“嘘……迷雾鬼市只开这一炷香，全场七五折，挑中了赶紧揣怀里！”'
      : '“道友留步！今日百造阁刚到一批秘传玉简，红标那张五折赔本赚吆喝！”',
  );
  const maxPouch = run.maxConsumables ?? 3;
  const tTier = run.treasureTier ?? 0;
  const worldId = getWorldByAct(run.act);
  const stageBg = getArenaStageBackdrop(run.act, worldId);

  return (
    <main
      class={`sts2-scene-wrap sts2-shop-scene${shop.isBlackMarket ? ' is-black-market' : ''}`}
      style={{ '--scene-bg': `url(${stageBg})` } as Record<string, string>}
    >
      <div class="sts2-shop-header">
        <div class="sts2-merchant-bar">
          <div class="sts2-merchant-avatar" aria-hidden="true">{shop.isBlackMarket ? '👺' : '🏮'}</div>
          <div class="sts2-merchant-bark">
            <strong>{shop.isBlackMarket ? '鬼市黑袍摊主' : '百造奇珍阁掌柜'}</strong>
            <span>{merchantBark}</span>
          </div>
        </div>
        <div class="sts2-shop-head-right">
          <span class="sts2-shop-gold">💎 {run.gold} 灵石</span>
          <button type="button" class="btn btn-primary sts2-proceed-btn" onClick={onLeave}>
            离开坊市 ➔
          </button>
        </div>
      </div>

      {/* STS2 商人地毯摊位 */}
      <div class="sts2-shop-rug">
        {shop.heavenKeyShardPrice && !run.heavenKeys?.includes('golden') ? (
          <button
            type="button"
            class="btn heaven-key-btn"
            style={{ width: '100%' }}
            disabled={shop.heavenKeyBought || run.gold < shop.heavenKeyShardPrice}
            onClick={() => {
              sfx.treasure();
              setMerchantBark('“好眼力！这枚蒙尘金钥可是我从上古仙府废墟里淘来的！”');
              onBuyHeavenKey();
            }}
          >
            ✨ 收购蒙尘【掌天玄金秘钥】（{shop.heavenKeyShardPrice} 灵石 · 已集 {run.heavenKeys?.length ?? 0}/3）
            {shop.heavenKeyBought ? ' [已购]' : ''}
          </button>
        ) : null}

        {/* 上层货架：5 张神通牌（含 1 张 STS2 经典红色五折特惠丝带！） */}
        <div class="sts2-rug-shelf">
          <div class="sts2-shelf-label">📜 玉简神通架（红标五折特惠）</div>
          <div class="sts2-shop-cards-row">
            {shop.cards.map((item, idx) => (
              <div key={`${item.def.id}-${idx}`} class={`sts2-shop-card-slot${item.sold ? ' is-sold' : ''}`}>
                {item.onSale && !item.sold && <span class="sts2-sale-ribbon">五折特惠</span>}
                <CardView
                  def={item.def}
                  price={item.price}
                  disabled={item.sold || run.gold < item.price}
                  onClick={() => {
                    sfx.coin();
                    setMerchantBark(`“承惠 ${item.price} 灵石！这门【${item.def.name}】保准助道友横扫秘境！”`);
                    onBuyCard(idx);
                  }}
                />
                {item.onSale && item.origPrice && !item.sold && (
                  <span class="sts2-orig-price">原价 {item.origPrice}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 下层货架：左珍宝托盘（古宝/丹符/锻材） + 右忘尘删牌与淬炼服务台 */}
        <div class="sts2-rug-lower">
          <div class="sts2-rug-trays">
            <div class="sts2-shelf-label">🏺 古宝 · 丹符 · 附魔仙材</div>
            <div class="sts2-tray-grid">
              {shop.relics.map((item, idx) => (
                <button
                  key={item.def.id}
                  type="button"
                  class="sts2-shop-item is-relic"
                  disabled={item.sold || run.gold < item.price}
                  onClick={() => {
                    sfx.coin();
                    setMerchantBark(`“【${item.def.name}】归道友了，这可是镇店之宝！”`);
                    onBuyRelic(idx);
                  }}
                >
                  <strong>◈ {item.def.name}</strong>
                  <small>{item.def.description}</small>
                  <span class="sts2-item-price">{item.sold ? '已售罄' : `💎 ${item.price}`}</span>
                </button>
              ))}
              {shop.consumables.map((item, idx) => (
                <button
                  key={`${item.def.id}-${idx}`}
                  type="button"
                  class="sts2-shop-item"
                  disabled={item.sold || run.gold < item.price || run.consumables.length >= maxPouch}
                  onClick={() => {
                    sfx.pill();
                    setMerchantBark('“战中保命奇丹，关键时刻记得拍碎！”');
                    onBuyConsumable(idx);
                  }}
                >
                  <strong>{item.def.icon} {item.def.name}</strong>
                  <small>{item.def.description}</small>
                  <span class="sts2-item-price">
                    {item.sold ? '已售罄' : run.consumables.length >= maxPouch ? '袋满' : `💎 ${item.price}`}
                  </span>
                </button>
              ))}
              {shop.materials.map((item, idx) => (
                <button
                  key={item.def.id}
                  type="button"
                  class="sts2-shop-item"
                  disabled={item.sold || run.gold < item.price}
                  onClick={() => {
                    sfx.coin();
                    setMerchantBark('“带回洞府丹火一熔，神通威力立涨！”');
                    onBuyMaterial(idx);
                  }}
                >
                  <strong>❖ {item.def.materialName}</strong>
                  <small>{item.def.description}</small>
                  <span class="sts2-item-price">{item.sold ? '已售罄' : `💎 ${item.price}`}</span>
                </button>
              ))}
            </div>
          </div>

          {/* STS2 标志性：忘尘删牌服务牌 & 秘阁增值服务 */}
          <div class="sts2-rug-services">
            <div class="sts2-shelf-label">✂️ 秘阁服务</div>
            <button
              type="button"
              class="sts2-purge-plaque"
              disabled={shop.purged || run.gold < shop.purgePrice || run.deck.length <= 5}
              onClick={() => {
                sfx.click();
                setPurging(!purging);
                setMerchantBark('“牌库贵精不贵多，挑一张拖后腿的废牌斩去吧！”');
              }}
            >
              <span class="sts2-purge-ico">✂️</span>
              <strong>忘尘删牌服务</strong>
              <small>余 {3 - (shop.purgeCount ?? 0)} 次 · {shop.purged ? '本坊已满' : `💎 ${shop.purgePrice}`}</small>
            </button>
            <button
              type="button"
              class="sts2-service-btn"
              disabled={shop.elixirBought || run.gold < shop.elixirPrice}
              onClick={() => { sfx.pill(); setMerchantBark('“壮魄青灵丹入腹，气血大涨！”'); onBuyElixir(); }}
            >
              🍶 壮魄青灵丹 {shop.elixirBought ? '[已购]' : `💎${shop.elixirPrice}`}
            </button>
            <button
              type="button"
              class="sts2-service-btn"
              disabled={run.gold < shop.restockPrice}
              onClick={() => { sfx.coin(); setMerchantBark('“好嘞！马上给道友换一茬压箱底的新货！”'); onRestock(); }}
            >
              🔄 刷新全阁货架 💎{shop.restockPrice}
            </button>
            <button
              type="button"
              class="sts2-service-btn"
              disabled={shop.treasureForged || tTier >= 3 || run.gold < shop.treasureForgePrice}
              onClick={() => { sfx.forge(); setMerchantBark('“百造山真火淬炼，法宝更上一层楼！”'); onForgeTreasure(); }}
            >
              🔨 淬炼法宝 (+{tTier}/3) {tTier >= 3 ? '[满阶]' : shop.treasureForged ? '[已炼]' : `💎${shop.treasureForgePrice}`}
            </button>
            {maxPouch < 4 && (
              <button
                type="button"
                class="sts2-service-btn"
                disabled={run.gold < shop.pouchExpandPrice}
                onClick={() => { sfx.coin(); setMerchantBark('“四格乾坤丹符袋，出门在外底气十足！”'); onExpandPouch(); }}
              >
                👜 丹符袋扩至 4 格 💎{shop.pouchExpandPrice}
              </button>
            )}
          </div>
        </div>

        {purging && !shop.purged && (
          <div class="sts2-purge-drawer">
            <div style={{ fontSize: '13px', marginBottom: '8px', color: 'var(--gold-bright)', fontWeight: 700 }}>
              ✂️ 点击永久删去一张牌（花费 {shop.purgePrice} 灵石）：
            </div>
            <div class="hand-grid">
              {run.deck.map((inst) => (
                <CardView
                  key={inst.uid}
                  instance={inst}
                  onClick={() => {
                    sfx.slash();
                    onPurgeCard(inst.uid);
                    setPurging(false);
                    setMerchantBark('“手起刀落！牌库精简了一分，胜算就多了一成！”');
                  }}
                />
              ))}
            </div>
          </div>
        )}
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
    <main class={`panel sub-stage sts2-settlement-stage${isWin ? ' is-victory' : ' is-defeat'}`} style={{ textAlign: 'center', borderColor: isWin ? 'var(--gold-bright)' : 'var(--red)' }}>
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
  const [tab, setTab] = useState<'unlock' | 'history' | 'stats' | 'achievements' | 'cards' | 'relics' | 'foes'>('unlock');
  const [cardFilter, setCardFilter] = useState<'all' | LineageId | 'neutral'>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | Exclude<CardRarity, 'curse'>>('all');
  const [cardSearch, setCardSearch] = useState('');
  const [inspectCardId, setInspectCardId] = useState<string | null>(null);
  const [saveCodeInput, setSaveCodeInput] = useState('');
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [expandedHofIdx, setExpandedHofIdx] = useState<number | null>(0);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(meta.runHistory?.[0]?.id ?? null);
  const [copiedSeedId, setCopiedSeedId] = useState<string | null>(null);

  const runHistory = meta.runHistory ?? [];

  const allCards = Object.values(CARDS).filter((c) => !c.tokenOnly && c.type !== 'curse');
  const searchNeedle = cardSearch.trim().toLowerCase();
  const filteredCards = allCards.filter((c) => {
    if (cardFilter !== 'all' && c.lineage !== cardFilter) return false;
    if (rarityFilter !== 'all' && c.rarity !== rarityFilter) return false;
    if (searchNeedle) {
      const hay = `${c.name} ${c.upgradeName ?? ''} ${c.description} ${c.upgradeDescription ?? ''} ${c.retain ? '保留' : ''} ${c.exhaust ? '消耗' : ''} ${c.innate ? '固有' : ''}`.toLowerCase();
      if (!hay.includes(searchNeedle)) return false;
    }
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
    <main class="panel sub-stage sts2-codex-stage" style={{ maxWidth: '1020px' }}>
      <div class="sts2-codex-header">
        <h2>📖 轮回天书 · 万法图鉴</h2>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span class="hud-pill gold">可用道果：{meta.karmaPoints}</span>
          <button type="button" class="btn btn-sm" onClick={onBack}>返回首页</button>
        </div>
      </div>

      <div class="sts2-codex-tabs">
        <button type="button" class={`btn btn-sm${tab === 'unlock' ? ' btn-primary' : ''}`} onClick={() => setTab('unlock')}>
          ☯ 轮回殿与生平碑
        </button>
        <button type="button" class={`btn btn-sm${tab === 'history' ? ' btn-primary' : ''}`} onClick={() => setTab('history')}>
          📜 历世战绩 ({runHistory.length})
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

      {tab === 'history' && (
        <div class="sts2-history-list">
          {runHistory.length === 0 ? (
            <div class="panel sts2-history-empty">
              <div style={{ fontSize: '26px', marginBottom: '6px' }}>📜</div>
              <strong style={{ color: 'var(--gold-bright)' }}>尚无历世战绩归档</strong>
              <p style={{ margin: '6px 0 0', fontSize: '13px', color: 'var(--muted)' }}>
                完成任意一世轮回（飞升或道消）后，系统将自动镌刻你的最终牌组、古宝清单、最高一击与天道种子（最多保留近 20 世）。
              </p>
            </div>
          ) : (
            runHistory.map((entry) => {
              const isOpen = expandedHistoryId === entry.id;
              const isWin = entry.outcome !== 'death';
              const outcomeText =
                entry.outcome === 'true-victory' ? '✧ 超脱真结局' : entry.outcome === 'victory' ? '✦ 问道飞升' : '💀 道消身陨';
              const deckCounts = new Map<string, number>();
              for (const token of entry.deckDefIds) {
                deckCounts.set(token, (deckCounts.get(token) ?? 0) + 1);
              }
              const deckSummary = Array.from(deckCounts.entries()).map(([token, cnt]) => {
                const upg = token.endsWith('+');
                const baseId = upg ? token.slice(0, -1) : token;
                const def = CARDS[baseId];
                const label = `${def?.name ?? baseId}${upg ? '+' : ''}`;
                return { token, label, cnt, rarity: def?.rarity ?? 'common' };
              });
              const dateStr = new Date(entry.timestamp).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });

              return (
                <div
                  key={entry.id}
                  class={`panel sts2-history-card${isWin ? ' is-win' : ' is-loss'}${isOpen ? ' is-open' : ''}`}
                >
                  <div
                    class="sts2-history-head"
                    onClick={() => setExpandedHistoryId(isOpen ? null : entry.id)}
                  >
                    <div class="sts2-history-title-group">
                      <span class={`sts2-outcome-pill${isWin ? ' win' : ' loss'}`}>{outcomeText}</span>
                      <strong>
                        第 {entry.generation} 世 · {entry.name}
                      </strong>
                      <span class="sts2-history-meta">
                        {LINEAGES[entry.lineage]?.name ?? entry.lineage} · {REALM_NAMES[entry.realm]}
                        {entry.ascension > 0 ? ` · 天道${entry.ascension}重` : ''}
                        {entry.runMode === 'boss-rush' ? ' · 众劫连战' : entry.runMode === 'daily' ? ' · 每日天道' : ''}
                      </span>
                    </div>
                    <div class="sts2-history-stats">
                      <span>⚔ {entry.battlesWon}胜</span>
                      <span>💥 {entry.maxSingleHit}伤</span>
                      <span>🃏 {entry.deckDefIds.length}张</span>
                      <span style={{ opacity: 0.7 }}>{dateStr}</span>
                      <span style={{ color: 'var(--gold-bright)' }}>{isOpen ? '▾' : '▸'}</span>
                    </div>
                  </div>

                  {isOpen && (
                    <div class="sts2-history-body">
                      <div class="sts2-history-subrow">
                        <span>
                          <strong>终局因果：</strong>
                          {entry.cause}（止步第 {entry.stage} 大幕 · 第 {entry.act} 卷 · 精英 {entry.elitesWon} / 首领 {entry.bossesWon}）
                        </span>
                        <button
                          type="button"
                          class="btn btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            try {
                              navigator.clipboard?.writeText(String(entry.seed));
                            } catch {}
                            setCopiedSeedId(entry.id);
                            sfx.click();
                            setTimeout(() => setCopiedSeedId((prev) => (prev === entry.id ? null : prev)), 1800);
                          }}
                        >
                          {copiedSeedId === entry.id ? `✓ 已复制种子 #${entry.seed}` : `📋 复制种子 #${entry.seed}`}
                        </button>
                      </div>

                      {entry.relics.length > 0 && (
                        <div class="sts2-history-relics">
                          <span class="sts2-history-label">◈ 古宝 ({entry.relics.length})：</span>
                          {entry.relics.map((rid, idx) => (
                            <span key={`${rid}-${idx}`} class="sts2-mini-chip">
                              {RELICS[rid]?.name ?? rid}
                            </span>
                          ))}
                        </div>
                      )}

                      <div class="sts2-history-deck">
                        <span class="sts2-history-label">🃏 终局牌组 ({entry.deckDefIds.length})：</span>
                        <div class="sts2-deck-chip-wrap">
                          {deckSummary.map((d) => (
                            <span key={d.token} class={`sts2-mini-chip rarity-${d.rarity}`}>
                              {d.label}
                              {d.cnt > 1 ? ` ×${d.cnt}` : ''}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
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
            <input
              type="text"
              value={cardSearch}
              placeholder="🔍 搜索牌名 / 词条（如 保留、剑意、阵盘）…"
              onInput={(e) => setCardSearch((e.target as HTMLInputElement).value)}
              class="sts2-codex-search"
            />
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
