import { useEffect, useRef, useState } from 'preact/hooks';
import { ACT_TITLES } from '../../content/lineages';
import { ACT_PROLOGUES } from '../../content/story';
import { getReachableNodeIds } from '../../core/map-generator';
import { HEAVEN_KEY_LABELS } from '../../core/run-manager';
import type { HeavenKeyId, MapNode, MapNodeType, NodeAnomalyId, RunState } from '../../core/types';

const NODE_ICONS: Record<MapNodeType, string> = {
  battle: '⚔',
  elite: '👹',
  'fury-elite': '🔥',
  mystery: '❓',
  event: '☯',
  abode: '⚗',
  shop: '💰',
  auction: '🏮',
  remnant: '🪦',
  boss: '⛈',
};

const NODE_ROLE_TAGS: Record<MapNodeType, string> = {
  battle: '斗法',
  elite: '精英·古宝',
  'fury-elite': '凶煞·赤钥',
  mystery: '天机迷雾',
  event: '红尘奇遇',
  abode: '洞府·青钥',
  shop: '坊市·金钥',
  auction: '盲拍夺宝',
  remnant: '前世遗蜕',
  boss: '镇幕大劫',
};

const ANOMALY_BADGES: Record<NodeAnomalyId, { label: string; color: string }> = {
  'spirit-gorge': { label: '⚡灵眼+1元', color: '#8ff5e2' },
  'ancient-fiend': { label: '🩸古魔必掉宝', color: '#ff8da6' },
  'hermit-trove': { label: '💰遗藏双倍金', color: '#ffe599' },
};

interface StarMapViewProps {
  run: RunState;
  readOnly?: boolean;
  onSelectNode: (nodeId: string) => void;
}

interface PositionedNode {
  node: MapNode;
  xPct: number;
  yPx: number;
}

type EdgeStatus = 'traveled' | 'next-active' | 'future' | 'bypassed';

interface MapEdge {
  key: string;
  fromId: string;
  toId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  status: EdgeStatus;
}

const LEGEND_ITEMS: { type: MapNodeType; label: string }[] = [
  { type: 'battle', label: '斗法' },
  { type: 'elite', label: '精英' },
  { type: 'fury-elite', label: '凶煞' },
  { type: 'abode', label: '洞府' },
  { type: 'shop', label: '坊市' },
  { type: 'event', label: '奇遇' },
  { type: 'mystery', label: '迷雾' },
  { type: 'auction', label: '盲拍' },
  { type: 'remnant', label: '遗蜕' },
  { type: 'boss', label: '大劫' },
];

export function StarMapView({ run, readOnly, onSelectNode }: StarMapViewProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoverLegendType, setHoverLegendType] = useState<MapNodeType | null>(null);
  const [lockedLegendType, setLockedLegendType] = useState<MapNodeType | null>(null);
  const [markMode, setMarkMode] = useState(false);
  const [markedIds, setMarkedIds] = useState<string[]>([]);
  const [prologueOpen, setPrologueOpen] = useState(false);
  const focusNodeRef = useRef<HTMLButtonElement | null>(null);
  const prologue = ACT_PROLOGUES[run.act];
  const activeLegendType = hoverLegendType ?? lockedLegendType;
  const markedSet = new Set(markedIds);
  const toggleMark = (nid: string) => {
    setMarkedIds((prev) => (prev.includes(nid) ? prev.filter((x) => x !== nid) : [...prev, nid]));
  };

  const typeCounts = new Map<MapNodeType, number>();
  for (const n of run.map) {
    const dt = n.revealedType ?? n.type;
    typeCounts.set(dt, (typeCounts.get(dt) ?? 0) + 1);
  }
  const presentLegendItems = LEGEND_ITEMS.filter((item) => (typeCounts.get(item.type) ?? 0) > 0);

  const reachableIds = getReachableNodeIds(run.map, run.currentNodeId);
  const reachable = new Set(reachableIds);
  const maxRow = Math.max(...run.map.map((n) => n.row));
  const nodeById = new Map(run.map.map((n) => [n.id, n]));
  const currentNode = run.currentNodeId ? nodeById.get(run.currentNodeId) ?? null : null;

  const downstreamSet = new Set<string>();
  const queue = [...reachableIds];
  while (queue.length > 0) {
    const nid = queue.shift()!;
    if (downstreamSet.has(nid)) continue;
    downstreamSet.add(nid);
    const nd = nodeById.get(nid);
    if (nd) {
      for (const nextId of nd.nextIds) {
        if (!downstreamSet.has(nextId)) queue.push(nextId);
      }
    }
  }

  const rowStepPx = 112;
  const originX = 50;
  const originY = 52;
  const firstRowY = 178;
  const totalHeightPx = firstRowY + maxRow * rowStepPx + 96;
  const svgW = 1000;
  const svgH = totalHeightPx;

  const rowCounts = new Map<number, number>();
  for (const n of run.map) {
    rowCounts.set(n.row, (rowCounts.get(n.row) ?? 0) + 1);
  }

  const posMap = new Map<string, PositionedNode>();
  for (const n of run.map) {
    const countInRow = rowCounts.get(n.row) ?? 1;
    let xPct = 50;
    let yJitter = 0;
    if (n.type === 'boss' || countInRow === 1) {
      xPct = 50;
    } else {
      const base = n.col === 0 ? 22 : n.col === 1 ? 50 : 78;
      const wave = Math.sin((n.row + 1) * 1.7 + n.col * 2.3) * 3.8;
      xPct = Math.max(19, Math.min(81, base + wave));
      yJitter = n.col === 1 ? -6 : n.row % 2 === 0 ? 7 : -5;
    }
    const yPx = firstRowY + n.row * rowStepPx + yJitter;
    posMap.set(n.id, { node: n, xPct, yPx });
  }

  const edges: MapEdge[] = [];
  const row0Nodes = run.map.filter((n) => n.row === 0);
  for (const r0 of row0Nodes) {
    const p2 = posMap.get(r0.id)!;
    const status: EdgeStatus = r0.visited
      ? 'traveled'
      : currentNode === null
        ? 'next-active'
        : 'bypassed';
    edges.push({
      key: `origin->${r0.id}`,
      fromId: 'origin',
      toId: r0.id,
      x1: (originX / 100) * svgW,
      y1: originY,
      x2: (p2.xPct / 100) * svgW,
      y2: p2.yPx,
      status,
    });
  }

  for (const node of run.map) {
    const p1 = posMap.get(node.id)!;
    for (const targetId of node.nextIds) {
      const p2 = posMap.get(targetId);
      if (!p2) continue;
      let status: EdgeStatus = 'bypassed';
      if (node.visited && p2.node.visited) {
        status = 'traveled';
      } else if (run.currentNodeId === node.id && reachable.has(targetId)) {
        status = 'next-active';
      } else if (downstreamSet.has(node.id) && downstreamSet.has(targetId)) {
        status = 'future';
      }
      edges.push({
        key: `${node.id}->${targetId}`,
        fromId: node.id,
        toId: targetId,
        x1: (p1.xPct / 100) * svgW,
        y1: p1.yPx,
        x2: (p2.xPct / 100) * svgW,
        y2: p2.yPx,
        status,
      });
    }
  }

  useEffect(() => {
    if (currentNode && currentNode.row >= 2 && focusNodeRef.current) {
      focusNodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [run.currentNodeId]);

  const actInfo = ACT_TITLES[run.act];
  const hpHealthy = run.hp >= run.maxHp * 0.5;
  const stepNum = currentNode ? currentNode.row + 2 : 1;
  const totalSteps = maxRow + 1;
  const keys = run.heavenKeys ?? [];

  const mountainBands = Array.from({ length: Math.max(2, Math.ceil(svgH / 320)) }, (_, idx) => {
    const baseY = 230 + idx * 310;
    const flip = idx % 2 === 1;
    const d = flip
      ? `M 0 ${baseY + 55} Q 180 ${baseY - 45} 360 ${baseY + 18} T 740 ${baseY - 28} T 1000 ${baseY + 30} L 1000 ${baseY + 110} L 0 ${baseY + 110} Z`
      : `M 0 ${baseY + 25} Q 220 ${baseY - 52} 440 ${baseY + 14} T 820 ${baseY - 36} T 1000 ${baseY + 22} L 1000 ${baseY + 110} L 0 ${baseY + 110} Z`;
    return { key: `mt-${idx}`, d, baseY };
  });

  const stageItems = [
    { stage: 1, label: '🌏 第一幕·人界', routeAct: run.routeActs?.[0] },
    { stage: 2, label: '🌌 第二幕·灵界', routeAct: run.routeActs?.[1] },
    { stage: 3, label: '☀️ 第三幕·仙界', routeAct: run.routeActs?.[2] },
    { stage: 4, label: '⚡ 终幕·凌霄天庭', routeAct: run.routeActs?.[3] },
  ];

  return (
    <main class="map-stage">
      <div class="map-header">
        {/* 3+1 大幕平行抽卷进度条 + 掌天三秘钥状态 */}
        <div class="world-progress-bar">
          {stageItems.map((st) => {
            const isCurrent = run.stage === st.stage;
            const isPassed = run.stage > st.stage;
            const subTag = st.routeAct
              ? ACT_TITLES[st.routeAct].partName.split(' · ')[1]
              : st.stage === 4
                ? `三钥 ${keys.length}/3`
                : '待抽卷';
            return (
              <div
                key={st.stage}
                class={`world-stage-pill${isCurrent ? ' active' : isPassed ? ' passed' : ''}`}
              >
                <strong>{st.label}</strong>
                <span style={{ fontSize: '11px', opacity: 0.9 }}>（{subTag}）</span>
              </div>
            );
          })}
        </div>

        <h2>{actInfo.name}</h2>
        <p>{actInfo.subtitle}</p>

        {/* 水墨开卷判词（轻量非阻塞，可一键折起） */}
        {prologue && (
          <div class="prologue-scroll panel">
            <div class="prologue-head">
              <span class="prologue-tag">📜 {prologue.scrollTag}</span>
              <strong class="prologue-couplet">「{prologue.couplet}」</strong>
              <button
                type="button"
                class="btn btn-sm"
                style={{ padding: '2px 8px', fontSize: '11px' }}
                onClick={() => setPrologueOpen((v) => !v)}
              >
                {prologueOpen ? '收起卷首' : '展开判词'}
              </button>
            </div>
            {prologueOpen && <p class="prologue-lore">{prologue.lore}</p>}
          </div>
        )}

        {/* 本幕抽中的平行地域法则 + 守关首领预告横幅 + 三钥进度 */}
        <div
          class="panel"
          style={{
            width: '100%',
            padding: '10px 14px',
            marginBottom: '8px',
            borderColor: 'rgba(255, 224, 140, 0.5)',
            background: 'linear-gradient(90deg, rgba(22, 42, 48, 0.9), rgba(14, 24, 32, 0.92))',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12.5px',
          }}
        >
          <div>
            <strong style={{ color: '#ffe599' }}>✦ {actInfo.lawName}：</strong>
            <span style={{ color: 'var(--text)' }}>{actInfo.lawDesc}</span>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ color: '#ffb3a7' }}>
              ⛈ 本幕镇守：<strong>{actInfo.bossName}</strong>
            </span>
            <span class="hud-pill" style={{ padding: '2px 8px', fontSize: '11.5px' }}>
              秘钥：
              {(['crimson', 'verdant', 'golden'] as HeavenKeyId[]).map((kid) => {
                const owned = keys.includes(kid);
                const info = HEAVEN_KEY_LABELS[kid];
                return (
                  <span
                    key={kid}
                    title={`${info.name}：${info.hint}`}
                    style={{ opacity: owned ? 1 : 0.28, marginLeft: '3px' }}
                  >
                    {info.icon}
                  </span>
                );
              })}
            </span>
          </div>
        </div>

        {/* 寻仙罗盘指引条 */}
        <div class="map-compass-bar panel">
          <div class="compass-main">
            <span class="compass-loc">
              📍 当前：{currentNode ? `${currentNode.label}（已历 ${currentNode.row + 1}/${totalSteps} 重）` : `初入山门（待选第 ${stepNum}/${totalSteps} 重仙缘）`}
            </span>
            <span class="compass-hint">
              ➔ 点击<strong>金色流光灵脉</strong>指向的<strong>「可前往」</strong>灵窍（❓迷雾踏入即揭晓奇遇/秘匣/七五折鬼市/伏击）
            </span>
          </div>
          <div class="compass-legend">
            <span><i class="lg-dot next" /> 金色流光：下一步可选</span>
            <span><i class="lg-dot future" /> 青玉虚线：后续可通</span>
            <span><i class="lg-dot traveled" /> 鎏金实线：已历足迹</span>
            <span>
              破境气血：
              <strong style={{ color: hpHealthy ? 'var(--green)' : '#ffada4' }}>
                {Math.round((run.hp / run.maxHp) * 100)}%
              </strong>
              （≥50% 天道破境）
            </span>
          </div>

          {/* STS2 交互式图例高亮筛选栏（悬停即时高亮，点击锁定筛选） */}
          <div class="sts2-map-legend" role="toolbar" aria-label="星图节点类型图例">
            <span class="sts2-legend-title">🔍 图例定位：</span>
            {presentLegendItems.map((item) => {
              const count = typeCounts.get(item.type) ?? 0;
              const isActive = activeLegendType === item.type;
              const isLocked = lockedLegendType === item.type;
              return (
                <button
                  key={item.type}
                  type="button"
                  class={`sts2-legend-pill${isActive ? ' active' : ''}${isLocked ? ' locked' : ''}`}
                  onMouseEnter={() => setHoverLegendType(item.type)}
                  onMouseLeave={() => setHoverLegendType((prev) => (prev === item.type ? null : prev))}
                  onClick={() => setLockedLegendType((prev) => (prev === item.type ? null : item.type))}
                  title={`悬停高亮或点击锁定本幕所有「${item.label}」节点`}
                >
                  <span class="sts2-legend-icon">{NODE_ICONS[item.type]}</span>
                  <span>{item.label}</span>
                  <span class="sts2-legend-count">{count}</span>
                </button>
              );
            })}
            {lockedLegendType && (
              <button
                type="button"
                class="sts2-legend-clear"
                onClick={() => setLockedLegendType(null)}
              >
                ✕ 取消锁定
              </button>
            )}
            <button
              type="button"
              class={`sts2-legend-pill${markMode ? ' locked' : ''}`}
              style={{ marginLeft: lockedLegendType ? '0' : 'auto' }}
              onClick={() => setMarkMode((v) => !v)}
              title="开启画笔模式左键标红圈规划路线（常规模式下也可直接右键点击任意节点标圈）"
            >
              🖌 {markMode ? '标线中' : '路线标圈'}
              {markedIds.length > 0 ? <span class="sts2-legend-count">{markedIds.length}</span> : null}
            </button>
            {markedIds.length > 0 && (
              <button
                type="button"
                class="sts2-legend-clear"
                style={{ marginLeft: 0 }}
                onClick={() => setMarkedIds([])}
              >
                清空标圈
              </button>
            )}
          </div>
        </div>
      </div>

      <section class="panel map-canvas xianxia-scroll" style={{ height: `${totalHeightPx}px` }}>
        <svg
          class="map-lines"
          viewBox={`0 0 ${svgW} ${svgH}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="arrow-next"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 L 2.2 5 Z" fill="#ffe89c" />
            </marker>
            <linearGradient id="inkMountain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="rgba(86, 138, 148, 0.13)" />
              <stop offset="100%" stop-color="rgba(12, 24, 31, 0)" />
            </linearGradient>
          </defs>

          <g opacity="0.08" stroke="#dfc495" fill="none">
            <circle cx="500" cy={svgH * 0.48} r="220" stroke-width="1.5" stroke-dasharray="8 8" />
            <circle cx="500" cy={svgH * 0.48} r="155" stroke-width="1" />
          </g>

          {mountainBands.map((m) => (
            <g key={m.key}>
              <path d={m.d} fill="url(#inkMountain)" />
              <path
                d={`M 90 ${m.baseY - 18} Q 180 ${m.baseY - 34} 270 ${m.baseY - 16} T 430 ${m.baseY - 20}`}
                fill="none"
                stroke="rgba(223, 196, 149, 0.1)"
                stroke-width="2"
                stroke-linecap="round"
              />
            </g>
          ))}

          {edges.map((e) => {
            const dy = e.y2 - e.y1;
            const cy1 = e.y1 + dy * 0.46;
            const cy2 = e.y2 - dy * 0.46;
            const trimStart = e.fromId === 'origin' ? 20 : 28;
            const trimEnd = e.status === 'next-active' ? 38 : 30;
            const sy1 = e.y1 + trimStart;
            const sy2 = e.y2 - trimEnd;
            const d = `M ${e.x1} ${sy1} C ${e.x1} ${cy1}, ${e.x2} ${cy2}, ${e.x2} ${sy2}`;
            const isHoverOut = hoveredNodeId !== null && e.fromId === hoveredNodeId && e.status !== 'bypassed';

            if (e.status === 'next-active') {
              return (
                <g key={e.key} class="edge-group is-next">
                  <path
                    d={d}
                    class="map-edge-glow"
                    fill="none"
                    stroke="rgba(255, 222, 130, 0.34)"
                    stroke-width="12"
                    stroke-linecap="round"
                  />
                  <path
                    d={d}
                    class="map-edge-path is-next"
                    fill="none"
                    stroke="#ffe89c"
                    stroke-width="3.8"
                    stroke-dasharray="13 8"
                    stroke-linecap="round"
                    marker-end="url(#arrow-next)"
                  />
                </g>
              );
            }

            if (e.status === 'traveled') {
              return (
                <path
                  key={e.key}
                  d={d}
                  class="map-edge-path is-traveled"
                  fill="none"
                  stroke="rgba(229, 191, 118, 0.88)"
                  stroke-width="3.4"
                  stroke-linecap="round"
                />
              );
            }

            if (e.status === 'future') {
              return (
                <path
                  key={e.key}
                  d={d}
                  class={`map-edge-path is-future${isHoverOut ? ' is-hovered' : ''}`}
                  fill="none"
                  stroke={isHoverOut ? '#ffe89c' : 'rgba(138, 218, 206, 0.52)'}
                  stroke-width={isHoverOut ? '3.2' : '2.3'}
                  stroke-dasharray="7 7"
                  stroke-linecap="round"
                />
              );
            }

            return (
              <path
                key={e.key}
                d={d}
                class="map-edge-path is-bypassed"
                fill="none"
                stroke="rgba(150, 170, 175, 0.14)"
                stroke-width="1.5"
                stroke-dasharray="4 7"
              />
            );
          })}
        </svg>

        {/* 顶部山门启程仙台 */}
        <div
          class={`origin-gate${currentNode === null ? ' is-current' : ' is-passed'}`}
          style={{ left: `${originX}%`, top: `${originY}px` }}
        >
          <span class="origin-pill">
            ⛩ {actInfo.originGate}
            {currentNode === null ? '（当前所在）' : ''}
          </span>
        </div>

        {/* 错落仙山灵窍圆印节点 */}
        {Array.from(posMap.values()).map(({ node, xPct, yPx }) => {
          const canPick = reachable.has(node.id);
          const isCurrent = run.currentNodeId === node.id;
          const isFuture = downstreamSet.has(node.id);
          const isBypassed = !node.visited && !isCurrent && !isFuture;
          const displayType: MapNodeType = node.revealedType ?? node.type;
          const anomalyInfo = node.anomaly ? ANOMALY_BADGES[node.anomaly] : null;
          const isLegendMatch = activeLegendType !== null && displayType === activeLegendType;
          const isLegendDim = activeLegendType !== null && !isLegendMatch;
          const isMarked = markedSet.has(node.id);

          return (
            <button
              key={node.id}
              ref={isCurrent || (currentNode === null && node.row === 0 && canPick) ? focusNodeRef : undefined}
              type="button"
              class={[
                'map-node-btn',
                'medallion-node',
                displayType,
                canPick ? 'reachable' : '',
                node.visited ? 'visited' : '',
                isCurrent ? 'current' : '',
                isBypassed ? 'bypassed' : '',
                isLegendMatch ? 'is-legend-match' : '',
                isLegendDim ? 'is-legend-dim' : '',
                isMarked ? 'is-route-marked' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ left: `${xPct}%`, top: `${yPx}px` }}
              aria-disabled={!canPick && !markMode}
              onMouseEnter={() => setHoveredNodeId(node.id)}
              onMouseLeave={() => setHoveredNodeId((prev) => (prev === node.id ? null : prev))}
              onContextMenu={(e) => {
                e.preventDefault();
                toggleMark(node.id);
              }}
              onClick={() => {
                if (markMode) {
                  toggleMark(node.id);
                  return;
                }
                if (!readOnly && canPick) onSelectNode(node.id);
                else setHoveredNodeId((prev) => (prev === node.id ? null : node.id));
              }}
            >
              {isCurrent && <span class="node-flag current-flag">📍 当前道躯</span>}
              {canPick && <span class="node-flag next-flag">⚡ 可前往</span>}

              <span class="medallion-disc">
                <span class="medallion-ring" />
                <span class="node-icon">{NODE_ICONS[displayType]}</span>
              </span>

              <span class="medallion-plaque">
                <span class="node-title">{node.label}</span>
                <span class="node-cost" style={anomalyInfo && !node.visited ? { color: anomalyInfo.color, fontWeight: 700 } : undefined}>
                  {node.visited && !isCurrent
                    ? '✓ 已历'
                    : anomalyInfo
                      ? `${NODE_ROLE_TAGS[displayType]} · ${anomalyInfo.label}`
                      : NODE_ROLE_TAGS[displayType]}
                </span>
              </span>
            </button>
          );
        })}
      </section>
    </main>
  );
}
