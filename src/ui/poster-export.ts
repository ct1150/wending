import { CARDS } from '../content/cards';
import { LINEAGES, REALM_NAMES, SUPREME_LAWS, TRUE_SPIRITS } from '../content/lineages';
import { buildDaoChronicle } from '../content/story';
import { RELICS, TREASURES } from '../content/treasures';
import type { RunState } from '../core/types';

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const ch of text) {
    const next = cur + ch;
    if (ctx.measureText(next).width > maxWidth && cur) {
      lines.push(cur);
      cur = ch;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** 零依赖生成 900x1280 暗金水墨国风战绩纪念画卷 PNG 并触发下载 */
export function exportRunPosterPng(run: RunState, karmaEarned: number): boolean {
  try {
    const W = 900;
    const H = 1280;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const isWin = run.phase === 'victory';
    const isTrueWin = isWin && (run.stage === 4 || run.act === 10);

    // 1. 宣纸墨金背景与祥云渐层
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, isTrueWin ? '#132333' : isWin ? '#172826' : '#26141a');
    bg.addColorStop(0.5, '#0d151d');
    bg.addColorStop(1, '#080c12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, 220, 20, W / 2, 220, 420);
    glow.addColorStop(0, isTrueWin ? 'rgba(164, 244, 255, 0.24)' : 'rgba(255, 216, 117, 0.2)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, 640);

    // 2. 双层描金画卷边框与四角回纹
    ctx.strokeStyle = isTrueWin ? '#9ef0ff' : '#e5c27b';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = 'rgba(229, 194, 123, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(42, 42, W - 84, H - 84);

    // 3. 顶部大标题与篆印
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9ff3e6';
    ctx.font = '700 20px "Noto Serif SC", "Microsoft YaHei", serif';
    ctx.fillText('BAISHI WENDING · 百世问鼎 · 仙途道纪画卷', W / 2, 92);

    ctx.fillStyle = isTrueWin ? '#d8fbff' : isWin ? '#ffe89c' : '#ffb0b8';
    ctx.font = '900 44px "Noto Serif SC", "Microsoft YaHei", serif';
    ctx.fillText(isWin ? (run.endingTitle ?? '问道飞升').slice(0, 18) : '尘缘已尽 · 步入轮回', W / 2, 156);

    ctx.fillStyle = '#dbe5e0';
    ctx.font = '600 22px "Noto Serif SC", "Microsoft YaHei", serif';
    const sub = `第 ${run.generation} 世 · ${run.name} · ${LINEAGES[run.lineage].name} · ${REALM_NAMES[run.realm]}`;
    ctx.fillText(sub, W / 2, 202);

    // 4. 四项核心战绩徽章条
    const stats = [
      { k: '最高一击', v: String(run.stats.maxSingleHit ?? 0) },
      { k: '胜场 / 共鸣', v: `${run.stats.battlesWon} / ${run.stats.resonancesTriggered}` },
      { k: '最终气血', v: String(run.maxHp) },
      { k: '结算道果', v: `+${karmaEarned}` },
    ];
    const boxW = 186;
    const startX = (W - boxW * 4 - 36) / 2;
    stats.forEach((st, idx) => {
      const bx = startX + idx * (boxW + 12);
      ctx.fillStyle = 'rgba(20, 32, 42, 0.86)';
      ctx.fillRect(bx, 236, boxW, 82);
      ctx.strokeStyle = 'rgba(229, 194, 123, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, 236, boxW, 82);
      ctx.fillStyle = '#9db5b0';
      ctx.font = '600 16px "Microsoft YaHei", sans-serif';
      ctx.fillText(st.k, bx + boxW / 2, 266);
      ctx.fillStyle = '#ffe599';
      ctx.font = '800 26px "Microsoft YaHei", sans-serif';
      ctx.fillText(st.v, bx + boxW / 2, 302);
    });

    // 5. 《百世道纪》传记卡片
    let y = 352;
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(16, 24, 30, 0.88)';
    ctx.fillRect(68, y, W - 136, 250);
    ctx.strokeStyle = 'rgba(229, 194, 123, 0.4)';
    ctx.strokeRect(68, y, W - 136, 250);

    ctx.fillStyle = '#ffe599';
    ctx.font = '700 22px "Noto Serif SC", "Microsoft YaHei", serif';
    ctx.fillText(`📜 《百世道纪 · 第 ${run.generation} 世传》`, 94, y + 40);

    ctx.fillStyle = '#e0ebe6';
    ctx.font = '500 18px "Microsoft YaHei", sans-serif';
    let ly = y + 76;
    for (const para of buildDaoChronicle(run)) {
      for (const line of wrapLines(ctx, para, W - 188)) {
        if (ly < y + 236) {
          ctx.fillText(line, 94, ly);
          ly += 28;
        }
      }
      ly += 6;
    }

    // 6. 血脉 · 法则 · 法宝铭牌
    y = 632;
    ctx.fillStyle = '#ffe599';
    ctx.font = '700 22px "Noto Serif SC", "Microsoft YaHei", serif';
    ctx.fillText('✦ 登仙造化 · 血脉法则与本命法宝', 72, y);
    y += 18;
    const tags: string[] = [];
    if (run.trueSpirit && TRUE_SPIRITS[run.trueSpirit]) tags.push(`真灵：${TRUE_SPIRITS[run.trueSpirit].name}`);
    if (run.supremeLaw && SUPREME_LAWS[run.supremeLaw]) tags.push(`法则：${SUPREME_LAWS[run.supremeLaw].name}`);
    for (const tid of run.treasures) {
      if (TREASURES[tid]) tags.push(`法宝：${TREASURES[tid].name}`);
    }
    if (run.ascension > 0) tags.push(`天道劫数：${run.ascension} 重`);
    if (run.runMode === 'boss-rush') tags.push('模式：三界大能连战');
    if (run.pureMode) tags.push('纯净无天赋');

    ctx.font = '600 17px "Microsoft YaHei", sans-serif';
    let tx = 72;
    let ty = y + 30;
    for (const tg of tags) {
      const tw = ctx.measureText(tg).width + 26;
      if (tx + tw > W - 72) {
        tx = 72;
        ty += 42;
      }
      ctx.fillStyle = 'rgba(30, 52, 62, 0.85)';
      ctx.fillRect(tx, ty - 24, tw, 32);
      ctx.strokeStyle = 'rgba(159, 243, 230, 0.45)';
      ctx.strokeRect(tx, ty - 24, tw, 32);
      ctx.fillStyle = '#dffcf6';
      ctx.fillText(tg, tx + 13, ty - 2);
      tx += tw + 10;
    }

    // 7. 核心神通卡墙（玄天钻晶 / 仙品 / 宝品优先）
    y = ty + 52;
    ctx.fillStyle = '#ffe599';
    ctx.font = '700 22px "Noto Serif SC", "Microsoft YaHei", serif';
    ctx.fillText(`🃏 终局核心神通（全牌库 ${run.deck.length} 张）`, 72, y);
    y += 16;

    const rarityRank: Record<string, number> = { supreme: 5, mythic: 4, rare: 3, common: 2, starter: 1, curse: 0 };
    const topCards = [...run.deck]
      .sort((a, b) => (rarityRank[CARDS[b.defId]?.rarity ?? 'starter'] ?? 0) - (rarityRank[CARDS[a.defId]?.rarity ?? 'starter'] ?? 0))
      .slice(0, 12);

    const cardCols = 3;
    const cw = 240;
    const ch = 46;
    topCards.forEach((inst, idx) => {
      const def = CARDS[inst.defId];
      if (!def) return;
      const col = idx % cardCols;
      const row = Math.floor(idx / cardCols);
      const cx = 72 + col * (cw + 18);
      const cy = y + 12 + row * (ch + 12);
      const isSup = def.rarity === 'supreme';
      const isMyth = def.rarity === 'mythic';
      ctx.fillStyle = isSup ? 'rgba(34, 68, 96, 0.92)' : isMyth ? 'rgba(66, 48, 22, 0.9)' : 'rgba(20, 32, 40, 0.88)';
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = isSup ? '#a4f4ff' : isMyth ? '#ffd978' : def.rarity === 'rare' ? '#6cc3f7' : '#52b886';
      ctx.lineWidth = isSup ? 2 : 1.2;
      ctx.strokeRect(cx, cy, cw, ch);
      ctx.fillStyle = isSup ? '#e6fcff' : isMyth ? '#ffe89c' : '#e4ece8';
      ctx.font = '700 17px "Microsoft YaHei", sans-serif';
      const label = `${isSup ? '❖' : isMyth ? '✦' : '◈'} ${def.name}${inst.upgraded ? '+' : ''}`;
      ctx.fillText(label.slice(0, 14), cx + 12, cy + 29);
    });

    // 8. 随身古宝一行摘要 + 底部种子码与网址
    const relicNames = run.relics
      .map((id) => RELICS[id]?.name)
      .filter(Boolean)
      .slice(0, 8)
      .join(' · ');
    ctx.fillStyle = '#9db5b0';
    ctx.font = '500 16px "Microsoft YaHei", sans-serif';
    ctx.fillText(`◈ 随身古宝（${run.relics.length} 件）：${relicNames || '无'}`, 72, H - 122);

    ctx.strokeStyle = 'rgba(229, 194, 123, 0.35)';
    ctx.beginPath();
    ctx.moveTo(68, H - 96);
    ctx.lineTo(W - 68, H - 96);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9ff3e6';
    ctx.font = '700 18px "Microsoft YaHei", sans-serif';
    ctx.fillText(`🌱 同局复现种子码：#${run.seed}   |   在线试玩：wending.868656.xyz`, W / 2, H - 58);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `百世问鼎-第${run.generation}世-${run.name}.png`;
    a.click();
    return true;
  } catch {
    return false;
  }
}
