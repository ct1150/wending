import type { ComponentChildren } from 'preact';
import { ENCHANTS } from '../../content/treasures';
import {
  getCardCost,
  getCardDef,
  getCardDisplayName,
  getDynamicCardDescription,
  SEAL_LABELS,
} from '../../core/combat-engine';
import type { CardDef, CardInstance, ElementTag, RunState } from '../../core/types';
import { CardArt } from './CardArt';

export const ELEMENT_COLORS: Record<ElementTag, string> = {
  metal: 'var(--el-metal)',
  wood: 'var(--el-wood)',
  water: 'var(--el-water)',
  fire: 'var(--el-fire)',
  earth: 'var(--el-earth)',
  thunder: 'var(--el-thunder)',
  sha: 'var(--el-sha)',
  none: 'var(--el-none)',
};

const TYPE_LABELS: Record<CardDef['type'], string> = {
  attack: '攻伐',
  defense: '守御',
  skill: '运转',
  array: '阵盘',
  forbidden: '禁术',
  curse: '心魔',
};

const LINEAGE_SCHOOL: Record<CardDef['lineage'], { label: string; glyph: string }> = {
  sword: { label: '剑道', glyph: '剑' },
  demon: { label: '魔道', glyph: '魔' },
  alchemy: { label: '丹道', glyph: '丹' },
  array: { label: '阵道', glyph: '阵' },
  body: { label: '体道', glyph: '体' },
  neutral: { label: '万法', glyph: '道' },
  curse: { label: '心魔', glyph: '劫' },
};

const RARITY_META: Record<CardDef['rarity'], { label: string; gem: string }> = {
  starter: { label: '凡品', gem: '◇' },
  common: { label: '灵品', gem: '◆' },
  rare: { label: '宝品', gem: '◈' },
  mythic: { label: '仙品', gem: '✦' },
  supreme: { label: '玄天', gem: '❖' },
  curse: { label: '心魔', gem: '✖' },
};

function classifyKeywordTone(kw: string): string {
  if (kw.includes('剑意') || kw.includes('金印') || kw.includes('御剑') || kw.includes('剑阵')) return 'kw-gold';
  if (kw.includes('丹毒') || kw.includes('木印') || kw.includes('毒丸')) return 'kw-jade';
  if (kw.includes('护体罡气') || kw.includes('水印') || kw.includes('反击')) return 'kw-azure';
  if (kw.includes('破绽') || kw.includes('火印') || kw.includes('爆丸') || kw.includes('心魔')) return 'kw-crimson';
  if (kw.includes('虚弱') || kw.includes('阵盘') || kw.includes('土印')) return 'kw-amber';
  return 'kw-violet';
}

function renderRichCardDesc(text: string): ComponentChildren[] {
  const tokens = text.split(/(【[^】]+】|\bX\+\d+\b|\b\d+(?:\.\d+)?%?)/g);
  return tokens.filter(Boolean).map((tok, idx) => {
    if (tok.startsWith('【') && tok.endsWith('】')) {
      return (
        <span key={idx} class={`tcg-kw ${classifyKeywordTone(tok)}`}>
          {tok}
        </span>
      );
    }
    if (/^(?:X\+\d+|\d+(?:\.\d+)?%?)$/.test(tok)) {
      return (
        <span key={idx} class="tcg-num">
          {tok}
        </span>
      );
    }
    return tok;
  });
}

interface CardViewProps {
  instance?: CardInstance;
  def?: CardDef;
  run?: RunState | null;
  hotkeyLabel?: string;
  disabled?: boolean;
  unplayable?: boolean;
  resonanceHint?: string | null;
  price?: number;
  selected?: boolean;
  fanStyle?: Record<string, string>;
  onClick?: () => void;
}

export function CardView({
  instance,
  def: rawDef,
  run,
  hotkeyLabel,
  disabled,
  unplayable,
  resonanceHint,
  price,
  selected,
  fanStyle,
  onClick,
}: CardViewProps) {
  const def = rawDef ?? getCardDef(instance!.defId);
  const isX = Boolean(def.effect.xCost);
  const isUpgraded = Boolean(instance?.upgraded);
  const cost = instance ? getCardCost(instance, run) : def.cost;
  const name = instance ? getCardDisplayName(instance) : def.name;
  const dyn = getDynamicCardDescription(instance, rawDef, run);
  const enchant = instance?.enchant ? ENCHANTS[instance.enchant] : null;
  const elColor = ELEMENT_COLORS[def.element];
  const school = LINEAGE_SCHOOL[def.lineage];
  const rarityMeta = RARITY_META[def.rarity];
  const costClass = isX ? 'cost-x' : cost === 0 ? 'cost-zero' : 'cost-std';
  const descLen = dyn.text.length;
  const descScaleClass = descLen >= 44 ? ' desc-dense' : descLen >= 30 ? ' desc-compact' : '';
  const hasHolo = def.rarity === 'rare' || def.rarity === 'mythic' || def.rarity === 'supreme' || isUpgraded;

  const handleHoloMove = (e: PointerEvent) => {
    if (!hasHolo) return;
    const el = e.currentTarget as HTMLElement | null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    el.style.setProperty('--holo-x', `${px.toFixed(1)}%`);
    el.style.setProperty('--holo-y', `${py.toFixed(1)}%`);
  };

  const handleHoloLeave = (e: PointerEvent) => {
    if (!hasHolo) return;
    const el = e.currentTarget as HTMLElement | null;
    if (!el) return;
    el.style.removeProperty('--holo-x');
    el.style.removeProperty('--holo-y');
  };

  return (
    <button
      type="button"
      class={`tcg-card sts2-card type-${def.type} rarity-${def.rarity} lineage-${def.lineage} ${costClass}${isUpgraded ? ' is-upgraded' : ''}${hasHolo ? ' has-holo' : ''}${resonanceHint ? ' resonates' : ''}${selected ? ' is-selected' : ''}${unplayable ? ' is-unplayable' : ''}`}
      style={fanStyle}
      disabled={disabled}
      onPointerMove={handleHoloMove}
      onPointerLeave={handleHoloLeave}
      onClick={onClick}
    >
      <span class="tcg-foil-sheen" aria-hidden="true" />

      {/* 四角漆金回纹装饰折角 */}
      <svg class="tcg-corner-filigree" viewBox="0 0 168 242" preserveAspectRatio="none" aria-hidden="true">
        <path d="M5 24 V9 Q5 5 9 5 H26 M9 13 H17 V9" fill="none" stroke="currentColor" stroke-width="1.15" />
        <path d="M163 24 V9 Q163 5 159 5 H142 M159 13 H151 V9" fill="none" stroke="currentColor" stroke-width="1.15" />
        <path d="M5 218 V233 Q5 237 9 237 H26 M9 229 H17 V233" fill="none" stroke="currentColor" stroke-width="1.15" />
        <path d="M163 218 V233 Q163 237 159 237 H142 M159 229 H151 V233" fill="none" stroke="currentColor" stroke-width="1.15" />
      </svg>

      <span class={`tcg-cost-orb ${costClass}`} title={isX ? '倾泻当前全部真元 X' : `消耗 ${cost} 点真元`}>
        {isX ? 'X' : cost}
      </span>
      {hotkeyLabel && <span class="tcg-hotkey-tag">{hotkeyLabel}</span>}

      <div class="tcg-header">
        <span class={`tcg-name${isUpgraded ? ' is-upg-name' : ''}`}>{name}</span>
        {def.element !== 'none' && (
          <span class="tcg-seal-stamp" style={{ color: elColor, borderColor: elColor }}>
            {SEAL_LABELS[def.element]}
          </span>
        )}
      </div>

      <div class="tcg-art-frame">
        <CardArt
          cardId={def.id}
          type={def.type}
          element={def.element}
          rarity={def.rarity}
          lineage={def.lineage}
          upgraded={isUpgraded}
        />
        {def.retain && (
          <span class="sts2-retain-chip" title="保留：回合末不弃置，留在手中">
            留{(instance?.retainedBonusDmg ?? 0) > 0 ? `+${instance!.retainedBonusDmg}` : ''}
          </span>
        )}
        {(def.exhaust || def.ethereal || def.effect.aoe) && (
          <span class="tcg-trait-chip">
            {def.effect.aoe ? '群攻' : def.ethereal ? '虚无' : '消耗'}
          </span>
        )}
        {enchant && (
          <span class="tcg-enchant-badge" title={`${enchant.name}：${enchant.description}`}>
            {enchant.badge}
          </span>
        )}
      </div>

      <div class="tcg-ribbon">
        <span class={`tcg-rarity-gem rarity-${def.rarity}`} title={`${rarityMeta.label}品阶`}>
          {rarityMeta.gem}{rarityMeta.label}
        </span>
        <span>
          {school.label}·{TYPE_LABELS[def.type]}
          {def.element !== 'none' ? `·${SEAL_LABELS[def.element]}` : ''}
        </span>
      </div>

      <div class="tcg-body">
        <span class="tcg-watermark" aria-hidden="true">{school.glyph}</span>
        <p class={`tcg-desc${dyn.boosted ? ' is-boosted' : ''}${descScaleClass}`}>{renderRichCardDesc(dyn.text)}</p>
        {enchant && (
          <div class="tcg-enchant-line">
            ❖ {enchant.name}：{enchant.description}
          </div>
        )}
        {resonanceHint && <div class="tcg-res-banner">✦ {resonanceHint}</div>}
      </div>

      {price !== undefined && (
        <div class="tcg-price-bar">💎 {price} 灵石</div>
      )}
    </button>
  );
}
