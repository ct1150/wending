import { useState } from 'preact/hooks';
import { CONSUMABLES } from '../../content/consumables';
import { ALL_SEAL_RECIPES, KEYWORD_GLOSSARY } from '../../content/glossary';
import {
  ACT_TITLES,
  getWorldByAct,
  REALM_NAMES,
  SUPREME_LAWS,
  TRUE_SPIRITS,
  WORLD_INFO,
} from '../../content/lineages';
import { ASCENSION_TIERS, SECONDARY_METHODS } from '../../content/methods';
import { ENCHANTS, RELICS } from '../../content/treasures';
import { HEAVEN_KEY_LABELS } from '../../core/run-manager';
import type { HeavenKeyId, RunState } from '../../core/types';
import {
  getAudioVolumes,
  getVisualPrefs,
  setBgmVolume,
  setSfxVolume,
  setVisualPrefs,
  sfx,
  type VisualPrefs,
} from '../sfx';

interface TopHudProps {
  run: RunState;
  muted: boolean;
  bgmOn: boolean;
  fastPlay?: boolean;
  compact?: boolean;
  onUseConsumable?: (slotIdx: number) => void;
  onDiscardConsumable?: (slotIdx: number) => void;
  onToggleFastPlay?: () => void;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onOpenMap?: () => void;
  onOpenDeck: () => void;
  onAbandon: () => void;
}

export function TopHud({
  run,
  muted,
  bgmOn,
  fastPlay,
  compact,
  onUseConsumable,
  onDiscardConsumable,
  onToggleFastPlay,
  onToggleMute,
  onToggleBgm,
  onOpenMap,
  onOpenDeck,
  onAbandon,
}: TopHudProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [selectedPouchIdx, setSelectedPouchIdx] = useState<number | null>(null);
  const [seedCopied, setSeedCopied] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [vols, setVols] = useState(() => getAudioVolumes());
  const [visPrefs, setVisPrefs] = useState<VisualPrefs>(() => getVisualPrefs());
  const [hudTip, setHudTip] = useState<{ title: string; body: string } | null>(null);

  const lowHp = run.hp <= run.maxHp * 0.3;
  const world = WORLD_INFO[getWorldByAct(run.act)];
  const scrollInfo = ACT_TITLES[run.act];
  const secMethod = run.secondaryMethod ? SECONDARY_METHODS[run.secondaryMethod] : null;
  const secMethod2 = run.secondSecondaryMethod ? SECONDARY_METHODS[run.secondSecondaryMethod] : null;
  const trueSpirit = run.trueSpirit ? TRUE_SPIRITS[run.trueSpirit] : null;
  const supremeLaw = run.supremeLaw ? SUPREME_LAWS[run.supremeLaw] : null;
  const canUsePouch = run.phase === 'combat' && run.combat?.outcome === 'ongoing';
  const maxPouch = run.maxConsumables ?? 3;
  const shaVal = run.shaCorruption ?? 0;
  const keys = run.heavenKeys ?? [];
  const karmaSeeds = run.karmaSeeds ?? [];

  const toggleLandscapeFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        const orient = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
        await orient?.lock?.('landscape').catch(() => {});
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen?.();
        setIsFullscreen(false);
      }
    } catch {}
  };

  const selectedPouchId = selectedPouchIdx !== null ? run.consumables[selectedPouchIdx] : undefined;
  const selectedPouchDef = selectedPouchId ? CONSUMABLES[selectedPouchId] : null;

  return (
    <header class={`hud-wrapper${compact ? ' is-compact' : ''}`}>
      <div class="top-hud">
        <div class="hud-group">
          <button
            type="button"
            class="hud-pill gold hud-pill-btn"
            onClick={() => {
              sfx.click();
              setHudTip({
                title: `${world.badge} · 第 ${run.stage}/3 幕（${scrollInfo.partName} · ${REALM_NAMES[run.realm]}）`,
                body: `当前地域法则【${scrollInfo.lawName}】：${scrollInfo.lawDesc}｜界域能量【${world.energyName}】基础倍率 ${world.powerMult}×。`,
              });
            }}
          >
            {world.badge}·{run.name}·{REALM_NAMES[run.realm]}
          </button>
          {trueSpirit && (
            <button
              type="button"
              class="hud-pill gold hud-pill-btn"
              onClick={() => {
                sfx.click();
                setHudTip({ title: `🦅 ${trueSpirit.name}`, body: trueSpirit.description });
              }}
            >
              🦅 {trueSpirit.badge}
            </button>
          )}
          {supremeLaw && (
            <button
              type="button"
              class="hud-pill gold hud-pill-btn"
              onClick={() => {
                sfx.click();
                setHudTip({ title: `⏳ ${supremeLaw.name}`, body: supremeLaw.description });
              }}
            >
              ⏳ {supremeLaw.badge}
            </button>
          )}
          {secMethod && (
            <button
              type="button"
              class="hud-pill gold hud-pill-btn"
              onClick={() => {
                sfx.click();
                setHudTip({ title: `☯ 辅修心法 · ${secMethod.name}`, body: secMethod.description });
              }}
            >
              ☯ {secMethod.badge}
            </button>
          )}
          {secMethod2 && (
            <button
              type="button"
              class="hud-pill gold hud-pill-btn"
              onClick={() => {
                sfx.click();
                setHudTip({ title: `☯ 第二辅修 · ${secMethod2.name}`, body: secMethod2.description });
              }}
            >
              ☯ {secMethod2.badge}
            </button>
          )}
          <button
            type="button"
            class={`hud-pill hud-pill-btn${lowHp ? ' danger' : ''}`}
            onClick={() => {
              sfx.click();
              setHudTip({
                title: `❤ 气血（${run.hp} / ${run.maxHp}）`,
                body: '你的唯一生存数值，归零则道消身陨（除非持有替死木偶符或轮回法则）。击败每幕关底 Boss 时若剩余气血 ≥ 50%，触发【天道破境】金色法则三选一！',
              });
            }}
          >
            ❤ {run.hp}/{run.maxHp}
          </button>
          <span class="hud-pill">💎 {run.gold}</span>

          {run.ascension > 0 && (
            <button
              type="button"
              class={`hud-pill hud-pill-btn${run.ascension >= 15 ? ' danger' : ' gold'}`}
              title={`天道劫数 第 ${run.ascension} 重（点击查看已激活词条）`}
              onClick={() => {
                sfx.click();
                const activeTiers = ASCENSION_TIERS.filter((t) => t.level <= run.ascension);
                setHudTip({
                  title: `⛈ 天道劫数 · 第 ${run.ascension} 重${run.ascension >= 20 ? '（终极双尊车轮）' : ''}`,
                  body: activeTiers.map((t) => `【${t.title}】${t.desc}`).join(' ｜ '),
                });
              }}
            >
              ⛈劫{run.ascension}
            </button>
          )}

          {/* 掌天三秘钥进度徽章 */}
          <button
            type="button"
            class={`hud-pill hud-pill-btn${keys.length >= 3 ? ' gold' : ''}`}
            onClick={() => {
              sfx.click();
              const lines = (['crimson', 'verdant', 'golden'] as HeavenKeyId[]).map((kid) => {
                const info = HEAVEN_KEY_LABELS[kid];
                const ok = keys.includes(kid);
                return `${info.icon} ${info.name}（${ok ? '✓ 已得' : '未得'}）：${info.hint}`;
              });
              setHudTip({
                title: `🗝️ 掌天三秘钥（已集 ${keys.length} / 3 枚）`,
                body: `在击败第三幕仙界 Boss 前集齐全部 3 枚秘钥，即可轰碎中土南天门，开启隐藏第四幕【凌霄菩提宴】决战时间道祖古或今！\n${lines.join(' ｜ ')}`,
              });
            }}
          >
            🗝️{keys.length}/3
          </button>

          {run.stage >= 3 && (
            <button
              type="button"
              class={`hud-pill hud-pill-btn${shaVal >= 50 ? ' danger' : ' gold'}`}
              onClick={() => {
                sfx.click();
                setHudTip({
                  title: `☀️ 仙界天地煞气（当前 ${shaVal}%）`,
                  body:
                    shaVal < 50
                      ? '当前【仙窍清明】（煞气 <50%）：直接攻伐神通伤害额外 +10%！每次战后积累 18% 煞气，可在洞府【洗煞池】化煞为气血上限。'
                      : '当前【煞气反噬】（煞气 ≥50%）：开战时会被煞气侵体往弃牌堆塞入 1 张心魔！请前往【洞府洗煞池】涤清煞气并转化为永久气血上限！',
                });
              }}
            >
              ☯ 煞{shaVal}%
            </button>
          )}
          {run.daoTokens > 0 && (
            <button
              type="button"
              class="hud-pill gold hud-pill-btn"
              onClick={() => {
                sfx.click();
                setHudTip({
                  title: `✦ 掌天绿液道果（持有 ${run.daoTokens} 枚）`,
                  body: '可在任意【洞府丹庐】中不占回合免费消耗：1 枚催熟升级 3 张神通并回半血，2 枚逆天兼修第 2 门异派辅修心法！',
                });
              }}
            >
              ✦绿液×{run.daoTokens}
            </button>
          )}
          {!compact && karmaSeeds.length > 0 && (
            <button
              type="button"
              class="hud-pill hud-pill-btn"
              onClick={() => {
                sfx.click();
                setHudTip({
                  title: '🥚 跨界因果灵种',
                  body: karmaSeeds
                    .map((s) => `${s.id === 'egg-beetle' ? '噬金虫群' : s.id === 'egg-tihun' ? '啼魂冥兽' : '银月器灵'}（${s.hatched ? '已破壳助战' : '待飞升孵化'}）`)
                    .join(' · '),
                });
              }}
            >
              🥚×{karmaSeeds.length}
            </button>
          )}

          {/* 随身乾坤丹符袋 */}
          <div class="pouch-inline">
            {Array.from({ length: maxPouch }, (_, idx) => {
              const cid = run.consumables[idx];
              const def = cid ? CONSUMABLES[cid] : null;
              if (!def) {
                return (
                  <span key={idx} class="pouch-slot empty">
                    ·
                  </span>
                );
              }
              const usableNow = canUsePouch && !def.passiveRevive;
              return (
                <button
                  key={`${cid}-${idx}`}
                  type="button"
                  class={`pouch-slot filled${usableNow ? ' active' : ''}`}
                  onClick={() => {
                    sfx.click();
                    setSelectedPouchIdx(idx);
                  }}
                >
                  {def.icon}
                </button>
              );
            })}
          </div>
        </div>

        <div class="hud-group">
          {compact && onToggleFastPlay && (
            <button
              type="button"
              class={`btn btn-sm${fastPlay ? ' btn-primary' : ''}`}
              title="切换新手两步预览出牌 / 老手单击极速出牌"
              onClick={() => {
                sfx.click();
                onToggleFastPlay();
              }}
            >
              {fastPlay ? '⚡ 快出' : '👁 预览'}
            </button>
          )}
          <button
            type="button"
            class="btn btn-sm"
            onClick={() => {
              sfx.click();
              setGlossaryOpen(true);
            }}
          >
            ? 词条
          </button>
          <button
            type="button"
            class="btn btn-sm landscape-btn"
            onClick={toggleLandscapeFullscreen}
          >
            {isFullscreen ? '⤢ 退出' : '↻ 横屏'}
          </button>
          {!compact && run.challengeTarget && (
            <span
              class="hud-pill"
              style={{ borderColor: '#ffd875', color: '#ffe89c', fontSize: '11.5px' }}
              title={`正在挑战【${run.challengeTarget.challengerName}】的同种仙途记录！`}
            >
              ⚔️ 战帖【{run.challengeTarget.challengerName}】胜{run.stats.battlesWon}/{run.challengeTarget.targetWins} · 极伤{run.stats.maxSingleHit}/{run.challengeTarget.targetMaxHit}
            </span>
          )}
          {!compact && (
            <button
              type="button"
              class="btn btn-sm"
              title="点击复制本局天机种子码，可分享给道友挑战完全相同的仙途"
              onClick={() => {
                sfx.click();
                try {
                  navigator.clipboard?.writeText(String(run.seed));
                } catch {}
                setSeedCopied(true);
                setTimeout(() => setSeedCopied(false), 1800);
              }}
            >
              {seedCopied ? '✓ 已复制' : `🌱 #${run.seed}`}
            </button>
          )}
          {onOpenMap && (
            <button
              type="button"
              class="btn btn-sm"
              title="随时预览本幕星图规划后续路线（快捷键 M）"
              onClick={() => {
                sfx.click();
                onOpenMap();
              }}
            >
              🗺 星图
            </button>
          )}
          <button type="button" class="btn btn-sm" onClick={onOpenDeck}>
            牌库({run.deck.length})
          </button>
          <button type="button" class="btn btn-sm" onClick={onToggleBgm}>
            {bgmOn ? '🎵 仙乐' : '🎵 静'}
          </button>
          <button type="button" class="btn btn-sm" onClick={onToggleMute} aria-label="切换音效">
            {muted ? '🔇' : '🔊'}
          </button>
          <button
            type="button"
            class="btn btn-sm"
            title="音量与护眼/省电设置"
            onClick={() => {
              sfx.click();
              setSettingsOpen(true);
            }}
          >
            ⚙
          </button>
          <button type="button" class="btn btn-sm btn-danger" onClick={onAbandon}>
            兵解
          </button>
        </div>
      </div>

      {!compact && (run.relics.length > 0 || run.materials.length > 0) && (
        <div class="relic-strip">
          {run.relics.map((id) => {
            const rel = RELICS[id];
            if (!rel) return null;
            return (
              <button
                key={id}
                type="button"
                class={`relic-chip${rel.rarity === 'law' ? ' law' : ''}`}
                onClick={() => {
                  sfx.click();
                  setHudTip({
                    title: `${rel.rarity === 'law' ? '★ 天道法则' : '◈ 随身古宝'} · ${rel.name}`,
                    body: rel.description,
                  });
                }}
              >
                {rel.rarity === 'law' ? '★ ' : '◈ '}
                {rel.name}
              </button>
            );
          })}
          {run.materials.map((m, idx) => {
            const def = ENCHANTS[m];
            return (
              <button
                key={`${m}-${idx}`}
                type="button"
                class="relic-chip"
                style={{ borderColor: '#b68cff', color: '#e2d1ff' }}
                onClick={() => {
                  sfx.click();
                  setHudTip({
                    title: `❖ 附魔灵材 · ${def.materialName}`,
                    body: `可在【洞府丹庐】熔入任意神通牌，赋予永久词条【${def.name}】：${def.description}`,
                  });
                }}
              >
                ❖ {def.materialName}
              </button>
            );
          })}
        </div>
      )}

      {selectedPouchDef && selectedPouchIdx !== null && (
        <div class="modal-backdrop" onClick={() => setSelectedPouchIdx(null)}>
          <div class="panel modal-box" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)' }}>
              {selectedPouchDef.icon} {selectedPouchDef.name}
            </h3>
            <p style={{ margin: '0 0 10px', fontSize: '14px', lineHeight: 1.6 }}>{selectedPouchDef.description}</p>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '14px' }}>
              {selectedPouchDef.passiveRevive
                ? '💡 被动护身灵符：受到致命伤害时自动替死生效，无需手动使用。'
                : canUsePouch
                  ? '⚡ 战斗中 0 真元瞬发，不占出牌回合！'
                  : '💡 请在进入斗法战斗后点击使用（0 真元瞬发）。'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              {onDiscardConsumable ? (
                <button
                  type="button"
                  class="btn btn-sm btn-danger"
                  onClick={() => {
                    const idx = selectedPouchIdx;
                    setSelectedPouchIdx(null);
                    sfx.click();
                    onDiscardConsumable(idx);
                  }}
                >
                  🗑 丢弃腾格
                </button>
              ) : <span />}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" class="btn btn-sm" onClick={() => setSelectedPouchIdx(null)}>
                  收起
                </button>
                {canUsePouch && !selectedPouchDef.passiveRevive && onUseConsumable && (
                  <button
                    type="button"
                    class="btn btn-sm btn-primary confirm-pouch-btn"
                    onClick={() => {
                      const idx = selectedPouchIdx;
                      const kind = selectedPouchDef.kind;
                      setSelectedPouchIdx(null);
                      if (kind === 'pill') sfx.pill();
                      else sfx.talisman();
                      onUseConsumable(idx);
                    }}
                  >
                    ⚡ 立即使用
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {hudTip && (
        <div class="modal-backdrop" onClick={() => setHudTip(null)}>
          <div class="panel modal-box" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)' }}>{hudTip.title}</h3>
            <p style={{ margin: '0 0 14px', fontSize: '14px', lineHeight: 1.6, color: 'var(--text)' }}>{hudTip.body}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" class="btn btn-sm btn-primary" onClick={() => setHudTip(null)}>
                知道了
              </button>
            </div>
          </div>
        </div>
      )}

      {settingsOpen && (
        <div class="modal-backdrop" onClick={() => setSettingsOpen(false)}>
          <div class="panel modal-box" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>⚙ 视听与手感设置</h3>
              <button type="button" class="btn btn-sm" onClick={() => setSettingsOpen(false)}>关闭</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13.5px' }}>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <span>🔊 战斗音效音量 ({Math.round(vols.sfx * 100)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(vols.sfx * 100)}
                  onInput={(e) => {
                    const v = Number((e.target as HTMLInputElement).value) / 100;
                    setSfxVolume(v);
                    setVols((cur) => ({ ...cur, sfx: v }));
                  }}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <span>🎵 仙乐配乐音量 ({Math.round(vols.bgm * 100)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(vols.bgm * 100)}
                  onInput={(e) => {
                    const v = Number((e.target as HTMLInputElement).value) / 100;
                    setBgmVolume(v);
                    setVols((cur) => ({ ...cur, bgm: v }));
                  }}
                />
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={visPrefs.reducedShake}
                  onChange={(e) => {
                    const next = { ...visPrefs, reducedShake: (e.target as HTMLInputElement).checked };
                    setVisPrefs(next);
                    setVisualPrefs(next);
                  }}
                />
                <span>👁 护眼模式（关闭重击屏幕震动与顿帧）</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={visPrefs.lowPowerParticles}
                  onChange={(e) => {
                    const next = { ...visPrefs, lowPowerParticles: (e.target as HTMLInputElement).checked };
                    setVisPrefs(next);
                    setVisualPrefs(next);
                  }}
                />
                <span>🔋 省电模式（关闭背景灵尘粒子特效）</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {glossaryOpen && (
        <div class="modal-backdrop" onClick={() => setGlossaryOpen(false)}>
          <div class="panel modal-box" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>📖 修仙词条白话指南 & 五行连招表</h3>
              <button type="button" class="btn btn-sm" onClick={() => setGlossaryOpen(false)}>
                关闭
              </button>
            </div>

            <div style={{ fontSize: '13px', color: 'var(--gold)', fontWeight: 700, marginBottom: '6px' }}>
              ✦ 七大五行灵印连招（先打前牌留印，再打后牌自动爆发！）
            </div>
            <div class="glossary-grid" style={{ marginBottom: '14px' }}>
              {ALL_SEAL_RECIPES.map((r) => (
                <div key={r.name} class="glossary-item">
                  <strong>
                    {r.combo} · 【{r.name}】
                  </strong>
                  <span>{r.effect}</span>
                </div>
              ))}
            </div>

            <div style={{ fontSize: '13px', color: 'var(--gold)', fontWeight: 700, marginBottom: '6px' }}>
              ✦ 战斗专有名词白话速查
            </div>
            <div class="glossary-grid">
              {Object.values(KEYWORD_GLOSSARY).map((g) => (
                <div key={g.term} class="glossary-item">
                  <strong>{g.plainTitle}</strong>
                  <span>{g.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
