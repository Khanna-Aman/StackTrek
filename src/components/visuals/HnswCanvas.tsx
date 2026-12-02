import React from 'react';
import styled from 'styled-components';
import { HnswFrame, HnswGraph } from '@/engine/hnsw';
import { useTheme } from '@/state/ThemeContext';
import { darkTheme, lightTheme } from '@/styles/theme';

interface HnswCanvasProps {
  graph: HnswGraph;
  frame: HnswFrame;
  query: { x: number; y: number };
  visibleLayer: 'all' | 0 | 1 | 2;
  viewMode?: 'stack' | 'flat';
  onQueryMove?: (pt: { x: number; y: number }) => void;
  compact?: boolean;
}

const SvgWrap = styled.svg<{ $interactive: boolean }>`
  width: 100%;
  height: auto;
  display: block;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  cursor: ${({ $interactive }) => ($interactive ? 'crosshair' : 'default')};
  user-select: none;
`;

// 2D Flat Canvas constants
const FLAT_W = 560;
const FLAT_H = 300;
const fx = (x: number) => (x / 100) * (FLAT_W - 36) + 18;
const fy = (y: number) => (y / 100) * (FLAT_H - 36) + 18;

// 2.5D Isometric Stacked Planes constants
const ISO_W = 600;
const ISO_H = 366;
const PLANE_W = 420;
const PLANE_H = 88;
const SHEAR_X = 54;
const LEFT_TOP_X = 148;
const LAYER_BASE_Y: Record<0 | 1 | 2, number> = { 2: 34, 1: 144, 0: 254 };

function projectIso(x: number, y: number, layer: 0 | 1 | 2): { px: number; py: number } {
  const u = x / 100;
  const v = y / 100;
  return {
    px: LEFT_TOP_X + u * PLANE_W - v * SHEAR_X,
    py: LAYER_BASE_Y[layer] + v * PLANE_H,
  };
}

export const HnswCanvas: React.FC<HnswCanvasProps> = ({
  graph,
  frame,
  query,
  visibleLayer,
  viewMode = 'stack',
  onQueryMove,
  compact = false,
}) => {
  const { mode } = useTheme();
  const t = mode === 'dark' ? darkTheme : lightTheme;
  const byId = new Map(graph.points.map(p => [p.id, p]));

  const handleFlatClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onQueryMove) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * FLAT_W;
    const py = ((e.clientY - rect.top) / rect.height) * FLAT_H;
    const gx = Math.max(5, Math.min(95, ((px - 18) / (FLAT_W - 36)) * 100));
    const gy = Math.max(7, Math.min(93, ((py - 18) / (FLAT_H - 36)) * 100));
    onQueryMove({ x: Number(gx.toFixed(1)), y: Number(gy.toFixed(1)) });
  };

  const handleIsoClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onQueryMove) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * ISO_W;
    const svgY = ((e.clientY - rect.top) / rect.height) * ISO_H;
    const baseY =
      svgY < 134 ? LAYER_BASE_Y[2] : svgY < 244 ? LAYER_BASE_Y[1] : LAYER_BASE_Y[0];
    const v = Math.max(0.07, Math.min(0.93, (svgY - baseY) / PLANE_H));
    const u = Math.max(0.05, Math.min(0.95, (svgX - LEFT_TOP_X + v * SHEAR_X) / PLANE_W));
    onQueryMove({ x: Number((u * 100).toFixed(1)), y: Number((v * 100).toFixed(1)) });
  };

  if (viewMode === 'flat') {
    const clusterBadges = [
      { name: 'Retrieval', x: 18, y: 12 },
      { name: 'Ranking', x: 78, y: 12 },
      { name: 'Graphs', x: 18, y: 94 },
      { name: 'Systems', x: 78, y: 94 },
    ];
    const showLayer = (layer: 0 | 1 | 2) => visibleLayer === 'all' || visibleLayer === layer;
    const qx = fx(query.x);
    const qy = fy(query.y);

    return (
      <SvgWrap
        viewBox={`0 0 ${FLAT_W} ${FLAT_H}`}
        $interactive={Boolean(onQueryMove)}
        onClick={handleFlatClick}
        role="img"
        aria-label="Interactive 2D HNSW vector graph"
      >
        <rect x={0} y={0} width={FLAT_W} height={FLAT_H} fill={t.colors.bg} />

        {!compact &&
          clusterBadges.map(b => (
            <text
              key={b.name}
              x={fx(b.x)}
              y={fy(b.y)}
              textAnchor="middle"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              fill={t.colors.textMuted}
              opacity={0.6}
            >
              {b.name.toUpperCase()}
            </text>
          ))}

        {showLayer(0) &&
          graph.edgesByLayer[0].map((e, i) => {
            const a = byId.get(e.from);
            const b = byId.get(e.to);
            if (!a || !b) return null;
            return (
              <line
                key={`l0-${i}`}
                x1={fx(a.x)}
                y1={fy(a.y)}
                x2={fx(b.x)}
                y2={fy(b.y)}
                stroke={t.colors.border}
                strokeWidth={1}
                opacity={0.55}
              />
            );
          })}

        {showLayer(1) &&
          graph.edgesByLayer[1].map((e, i) => {
            const a = byId.get(e.from);
            const b = byId.get(e.to);
            if (!a || !b) return null;
            return (
              <line
                key={`l1-${i}`}
                x1={fx(a.x)}
                y1={fy(a.y)}
                x2={fx(b.x)}
                y2={fy(b.y)}
                stroke={t.colors.accent}
                strokeWidth={1.35}
                strokeDasharray="4 3"
                opacity={0.48}
              />
            );
          })}

        {showLayer(2) &&
          graph.edgesByLayer[2].map((e, i) => {
            const a = byId.get(e.from);
            const b = byId.get(e.to);
            if (!a || !b) return null;
            return (
              <line
                key={`l2-${i}`}
                x1={fx(a.x)}
                y1={fy(a.y)}
                x2={fx(b.x)}
                y2={fy(b.y)}
                stroke={t.colors.violet}
                strokeWidth={1.9}
                opacity={0.7}
              />
            );
          })}

        {frame.hopTrail.map((hop, i) => {
          const a = byId.get(hop.from);
          const b = byId.get(hop.to);
          if (!a || !b) return null;
          return (
            <line
              key={`hop-${i}`}
              x1={fx(a.x)}
              y1={fy(a.y)}
              x2={fx(b.x)}
              y2={fy(b.y)}
              stroke={
                hop.layer === 2 ? t.colors.violet : hop.layer === 1 ? t.colors.accent : t.colors.amber
              }
              strokeWidth={2.4}
              opacity={0.92}
            />
          );
        })}

        {frame.phase === 'done' &&
          frame.bestIds.map(id => {
            const pt = byId.get(id);
            if (!pt) return null;
            return (
              <line
                key={`res-${id}`}
                x1={qx}
                y1={qy}
                x2={fx(pt.x)}
                y2={fy(pt.y)}
                stroke={t.colors.emerald}
                strokeWidth={1.6}
                strokeDasharray="3 3"
              />
            );
          })}

        {graph.points.map(pt => {
          const isBest = frame.bestIds.includes(pt.id);
          const isCurrent = frame.currentId === pt.id;
          const isVisited = frame.visitedIds.includes(pt.id);
          const r = pt.maxLayer === 2 ? 7 : pt.maxLayer === 1 ? 5.5 : 4.2;

          return (
            <g key={pt.id} transform={`translate(${fx(pt.x)},${fy(pt.y)})`}>
              {isBest && (
                <circle
                  r={r + 5}
                  fill="none"
                  stroke={t.colors.emerald}
                  strokeWidth={1.8}
                  opacity={0.9}
                />
              )}
              <circle
                r={r}
                fill={
                  isCurrent
                    ? t.colors.amber
                    : isBest
                      ? t.colors.emerald
                      : isVisited
                        ? t.colors.accent
                        : pt.maxLayer === 2
                          ? t.colors.violet
                          : t.colors.surface
                }
                stroke={
                  isBest
                    ? t.colors.emerald
                    : pt.maxLayer === 2
                      ? t.colors.violet
                      : t.colors.borderStrong
                }
                strokeWidth={1.5}
              />
              {pt.maxLayer === 2 && (
                <text
                  y={-10}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fill={t.colors.violet}
                >
                  L2#{pt.id}
                </text>
              )}
            </g>
          );
        })}

        <g transform={`translate(${qx},${qy})`}>
          <circle r={11} fill={t.colors.coralSoft} stroke={t.colors.coral} strokeWidth={1.6} />
          <circle r={4.5} fill={t.colors.coral} />
          <text
            x={13}
            y={4}
            fontSize="11"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
            fill={t.colors.coral}
          >
            Q
          </text>
        </g>
      </SvgWrap>
    );
  }

  // 2.5D Isometric Stacked Glass Planes Mode (L0 bottom -> L1 mid -> L2 top)
  const layerMeta: Record<
    0 | 1 | 2,
    { label: string; sub: string; color: string; glassFill: string; activeGlassFill: string }
  > = {
    2: {
      label: 'L2 EXPRESS',
      sub: 'Coarse Skips',
      color: t.colors.violet,
      glassFill: mode === 'dark' ? 'rgba(23, 30, 40, 0.72)' : 'rgba(255, 255, 255, 0.84)',
      activeGlassFill: mode === 'dark' ? 'rgba(167, 139, 250, 0.13)' : 'rgba(109, 40, 217, 0.08)',
    },
    1: {
      label: 'L1 MID',
      sub: 'Bridge Hubs',
      color: t.colors.accent,
      glassFill: mode === 'dark' ? 'rgba(23, 30, 40, 0.74)' : 'rgba(255, 255, 255, 0.86)',
      activeGlassFill: mode === 'dark' ? 'rgba(34, 211, 238, 0.11)' : 'rgba(14, 116, 144, 0.08)',
    },
    0: {
      label: 'L0 BASE',
      sub: 'All Vectors',
      color: t.colors.emerald,
      glassFill: mode === 'dark' ? 'rgba(23, 30, 40, 0.78)' : 'rgba(255, 255, 255, 0.90)',
      activeGlassFill: mode === 'dark' ? 'rgba(16, 185, 129, 0.10)' : 'rgba(5, 150, 105, 0.08)',
    },
  };

  const corners: [number, number][] = [
    [0, 0],
    [100, 0],
    [100, 100],
    [0, 100],
  ];

  const q2 = projectIso(query.x, query.y, 2);
  const q1 = projectIso(query.x, query.y, 1);
  const q0 = projectIso(query.x, query.y, 0);

  return (
    <SvgWrap
      viewBox={`0 0 ${ISO_W} ${ISO_H}`}
      $interactive={Boolean(onQueryMove)}
      onClick={handleIsoClick}
      role="img"
      aria-label="Interactive 2.5D Isometric Stacked HNSW vector graph"
    >
      <rect x={0} y={0} width={ISO_W} height={ISO_H} fill={t.colors.bg} />

      {/* Subtle 3D volume corner guide rails */}
      {corners.map(([cx, cy], idx) => {
        const top = projectIso(cx, cy, 2);
        const bot = projectIso(cx, cy, 0);
        return (
          <line
            key={`rail-${idx}`}
            x1={top.px}
            y1={top.py}
            x2={bot.px}
            y2={bot.py}
            stroke={t.colors.borderStrong}
            strokeWidth={1}
            strokeDasharray="3 4"
            opacity={0.28}
          />
        );
      })}

      {/* Draw bottom-to-top for natural 2.5D depth occlusion */}
      {([0, 1, 2] as const).map(layer => {
        const meta = layerMeta[layer];
        const dimmed = visibleLayer !== 'all' && visibleLayer !== layer;
        const isActiveLayer = frame.layer === layer;
        const polyPts = corners
          .map(([cx, cy]) => {
            const p = projectIso(cx, cy, layer);
            return `${p.px},${p.py}`;
          })
          .join(' ');
        const midX1 = projectIso(50, 0, layer);
        const midX2 = projectIso(50, 100, layer);
        const midY1 = projectIso(0, 50, layer);
        const midY2 = projectIso(100, 50, layer);

        const layerNodes = graph.points.filter(p => p.maxLayer >= layer);
        const layerHops = frame.hopTrail.filter(h => h.layer === layer);
        const labelY = LAYER_BASE_Y[layer] + 38;

        return (
          <g key={`plane-${layer}`} opacity={dimmed ? 0.22 : 1}>
            {/* Left-side layer telemetry badge */}
            <g>
              <text
                x={14}
                y={labelY}
                fontSize="10"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
                fill={isActiveLayer ? meta.color : t.colors.textSecondary}
              >
                {meta.label}
              </text>
              <text
                x={14}
                y={labelY + 13}
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
                fill={t.colors.textMuted}
              >
                {layerNodes.length} nodes
              </text>
              {isActiveLayer && (
                <g transform={`translate(18, ${labelY + 24})`}>
                  <circle r={3.2} fill={meta.color} />
                  <text
                    x={8}
                    y={3}
                    fontSize="8"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                    fill={meta.color}
                  >
                    ACTIVE
                  </text>
                </g>
              )}
            </g>

            {/* Tilted glass parallelogram */}
            <polygon
              points={polyPts}
              fill={isActiveLayer ? meta.activeGlassFill : meta.glassFill}
              stroke={isActiveLayer ? meta.color : t.colors.borderStrong}
              strokeWidth={isActiveLayer ? 1.8 : 1.1}
            />

            {/* Subtle internal cluster quadrant crosshairs */}
            <line
              x1={midX1.px}
              y1={midX1.py}
              x2={midX2.px}
              y2={midX2.py}
              stroke={t.colors.borderStrong}
              strokeWidth={0.8}
              strokeDasharray="2 3"
              opacity={0.35}
            />
            <line
              x1={midY1.px}
              y1={midY1.py}
              x2={midY2.px}
              y2={midY2.py}
              stroke={t.colors.borderStrong}
              strokeWidth={0.8}
              strokeDasharray="2 3"
              opacity={0.35}
            />

            {/* Edges inside this layer */}
            {graph.edgesByLayer[layer].map((e, i) => {
              const a = byId.get(e.from);
              const b = byId.get(e.to);
              if (!a || !b) return null;
              const pa = projectIso(a.x, a.y, layer);
              const pb = projectIso(b.x, b.y, layer);
              return (
                <line
                  key={`iso-e-${layer}-${i}`}
                  x1={pa.px}
                  y1={pa.py}
                  x2={pb.px}
                  y2={pb.py}
                  stroke={layer === 0 ? t.colors.borderStrong : meta.color}
                  strokeWidth={layer === 2 ? 1.65 : layer === 1 ? 1.2 : 0.85}
                  strokeDasharray={layer === 1 ? '4 3' : undefined}
                  opacity={layer === 2 ? 0.65 : layer === 1 ? 0.45 : 0.28}
                />
              );
            })}

            {/* Active traversal hop edges within this layer */}
            {layerHops.map((hop, i) => {
              const a = byId.get(hop.from);
              const b = byId.get(hop.to);
              if (!a || !b) return null;
              const pa = projectIso(a.x, a.y, layer);
              const pb = projectIso(b.x, b.y, layer);
              return (
                <line
                  key={`iso-hop-${layer}-${i}`}
                  x1={pa.px}
                  y1={pa.py}
                  x2={pb.px}
                  y2={pb.py}
                  stroke={layer === 2 ? t.colors.violet : layer === 1 ? t.colors.accent : t.colors.amber}
                  strokeWidth={2.5}
                  opacity={0.95}
                />
              );
            })}

            {/* Top-K final winner rays on L0 */}
            {layer === 0 &&
              frame.phase === 'done' &&
              frame.bestIds.map(id => {
                const pt = byId.get(id);
                if (!pt) return null;
                const p = projectIso(pt.x, pt.y, 0);
                return (
                  <line
                    key={`iso-win-${id}`}
                    x1={q0.px}
                    y1={q0.py}
                    x2={p.px}
                    y2={p.py}
                    stroke={t.colors.emerald}
                    strokeWidth={1.7}
                    strokeDasharray="3 3"
                  />
                );
              })}

            {/* Nodes on this plane */}
            {layerNodes.map(pt => {
              const p = projectIso(pt.x, pt.y, layer);
              const isBestL0 = layer === 0 && frame.bestIds.includes(pt.id);
              const isCurrent = isActiveLayer && frame.currentId === pt.id;
              const isVisited = frame.visitedIds.includes(pt.id);
              const r = layer === 2 ? 5.8 : layer === 1 ? 4.6 : 3.6;

              return (
                <g key={`iso-n-${layer}-${pt.id}`} transform={`translate(${p.px},${p.py})`}>
                  {isBestL0 && (
                    <circle
                      r={r + 4.2}
                      fill="none"
                      stroke={t.colors.emerald}
                      strokeWidth={1.6}
                      opacity={0.92}
                    />
                  )}
                  <circle
                    r={r}
                    fill={
                      isCurrent
                        ? t.colors.amber
                        : isBestL0
                          ? t.colors.emerald
                          : isVisited
                            ? meta.color
                            : layer === 2
                              ? t.colors.violet
                              : t.colors.surface
                    }
                    stroke={
                      isCurrent
                        ? t.colors.amber
                        : isBestL0
                          ? t.colors.emerald
                          : layer === 2
                            ? t.colors.violet
                            : t.colors.borderStrong
                    }
                    strokeWidth={1.4}
                  />
                  {(layer === 2 || isCurrent) && (
                    <text
                      y={-8}
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                      fill={isCurrent ? t.colors.amber : meta.color}
                    >
                      #{pt.id}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Vertical Elevator Drop Shafts between L2 -> L1 -> L0 */}
      {frame.layerDrops.map((drop, i) => {
        const pt = byId.get(drop.nodeId);
        if (!pt) return null;
        const pFrom = projectIso(pt.x, pt.y, drop.fromLayer);
        const pTo = projectIso(pt.x, pt.y, drop.toLayer);
        const strokeColor = drop.fromLayer === 2 ? t.colors.violet : t.colors.accent;
        const midX = pFrom.px;
        const midY = (pFrom.py + pTo.py) / 2;
        return (
          <g key={`drop-${drop.nodeId}-${drop.fromLayer}-${i}`}>
            <line
              x1={pFrom.px}
              y1={pFrom.py}
              x2={pTo.px}
              y2={pTo.py}
              stroke={strokeColor}
              strokeWidth={2.2}
              strokeDasharray="4 3"
              opacity={0.95}
            />
            <polygon
              points={`${midX},${midY + 5} ${midX - 4},${midY - 3} ${midX + 4},${midY - 3}`}
              fill={strokeColor}
            />
            <circle cx={pTo.px} cy={pTo.py} r={5.2} fill="none" stroke={strokeColor} strokeWidth={1.6} />
          </g>
        );
      })}

      {/* Vertical Query Vector Q Laser Column through L2 -> L1 -> L0 */}
      <g>
        <line
          x1={q2.px}
          y1={q2.py}
          x2={q0.px}
          y2={q0.py}
          stroke={t.colors.coral}
          strokeWidth={1.3}
          strokeDasharray="3 3"
          opacity={0.78}
        />
        <circle cx={q2.px} cy={q2.py} r={3.8} fill={t.colors.coralSoft} stroke={t.colors.coral} strokeWidth={1.2} />
        <circle cx={q1.px} cy={q1.py} r={3.8} fill={t.colors.coralSoft} stroke={t.colors.coral} strokeWidth={1.2} />
        <g transform={`translate(${q0.px},${q0.py})`}>
          <circle r={9.5} fill={t.colors.coralSoft} stroke={t.colors.coral} strokeWidth={1.6} />
          <circle r={4} fill={t.colors.coral} />
          <text
            x={12}
            y={4}
            fontSize="11"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
            fill={t.colors.coral}
          >
            Q
          </text>
        </g>
      </g>
    </SvgWrap>
  );
};
