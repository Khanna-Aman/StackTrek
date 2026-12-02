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

const W = 560;
const H = 300;
const sx = (x: number) => (x / 100) * (W - 36) + 18;
const sy = (y: number) => (y / 100) * (H - 36) + 18;

export const HnswCanvas: React.FC<HnswCanvasProps> = ({
  graph,
  frame,
  query,
  visibleLayer,
  onQueryMove,
  compact = false,
}) => {
  const { mode } = useTheme();
  const t = mode === 'dark' ? darkTheme : lightTheme;
  const byId = new Map(graph.points.map(p => [p.id, p]));

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onQueryMove) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const gx = Math.max(5, Math.min(95, ((px - 18) / (W - 36)) * 100));
    const gy = Math.max(7, Math.min(93, ((py - 18) / (H - 36)) * 100));
    onQueryMove({ x: Number(gx.toFixed(1)), y: Number(gy.toFixed(1)) });
  };

  const clusterBadges = [
    { name: 'Retrieval', x: 18, y: 12 },
    { name: 'Ranking', x: 78, y: 12 },
    { name: 'Graphs', x: 18, y: 94 },
    { name: 'Systems', x: 78, y: 94 },
  ];

  const showLayer = (layer: 0 | 1 | 2) => visibleLayer === 'all' || visibleLayer === layer;

  const qx = sx(query.x);
  const qy = sy(query.y);

  return (
    <SvgWrap
      viewBox={`0 0 ${W} ${H}`}
      $interactive={Boolean(onQueryMove)}
      onClick={handleClick}
      role="img"
      aria-label="Interactive 2D HNSW vector graph"
    >
      <rect x={0} y={0} width={W} height={H} fill={t.colors.bg} />

      {/* Subtle cluster quadrant labels */}
      {!compact &&
        clusterBadges.map(b => (
          <text
            key={b.name}
            x={sx(b.x)}
            y={sy(b.y)}
            textAnchor="middle"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
            fill={t.colors.textMuted}
            opacity={0.6}
          >
            {b.name.toUpperCase()}
          </text>
        ))}

      {/* Layer 0 base proximity edges */}
      {showLayer(0) &&
        graph.edgesByLayer[0].map((e, i) => {
          const a = byId.get(e.from);
          const b = byId.get(e.to);
          if (!a || !b) return null;
          return (
            <line
              key={`l0-${i}`}
              x1={sx(a.x)}
              y1={sy(a.y)}
              x2={sx(b.x)}
              y2={sy(b.y)}
              stroke={t.colors.border}
              strokeWidth={1}
              opacity={0.55}
            />
          );
        })}

      {/* Layer 1 mid edges */}
      {showLayer(1) &&
        graph.edgesByLayer[1].map((e, i) => {
          const a = byId.get(e.from);
          const b = byId.get(e.to);
          if (!a || !b) return null;
          return (
            <line
              key={`l1-${i}`}
              x1={sx(a.x)}
              y1={sy(a.y)}
              x2={sx(b.x)}
              y2={sy(b.y)}
              stroke={t.colors.accent}
              strokeWidth={1.35}
              strokeDasharray="4 3"
              opacity={0.48}
            />
          );
        })}

      {/* Layer 2 express highway edges */}
      {showLayer(2) &&
        graph.edgesByLayer[2].map((e, i) => {
          const a = byId.get(e.from);
          const b = byId.get(e.to);
          if (!a || !b) return null;
          return (
            <line
              key={`l2-${i}`}
              x1={sx(a.x)}
              y1={sy(a.y)}
              x2={sx(b.x)}
              y2={sy(b.y)}
              stroke={t.colors.violet}
              strokeWidth={1.9}
              opacity={0.7}
            />
          );
        })}

      {/* Active search hop trail */}
      {frame.hopTrail.map((hop, i) => {
        const a = byId.get(hop.from);
        const b = byId.get(hop.to);
        if (!a || !b) return null;
        return (
          <line
            key={`hop-${i}`}
            x1={sx(a.x)}
            y1={sy(a.y)}
            x2={sx(b.x)}
            y2={sy(b.y)}
            stroke={hop.layer === 2 ? t.colors.violet : hop.layer === 1 ? t.colors.accent : t.colors.amber}
            strokeWidth={2.4}
            opacity={0.92}
          />
        );
      })}

      {/* Lines from Query Q to Top-K winners when done */}
      {frame.phase === 'done' &&
        frame.bestIds.map(id => {
          const pt = byId.get(id);
          if (!pt) return null;
          return (
            <line
              key={`res-${id}`}
              x1={qx}
              y1={qy}
              x2={sx(pt.x)}
              y2={sy(pt.y)}
              stroke={t.colors.emerald}
              strokeWidth={1.6}
              strokeDasharray="3 3"
            />
          );
        })}

      {/* Vector points */}
      {graph.points.map(pt => {
        const isBest = frame.bestIds.includes(pt.id);
        const isCurrent = frame.currentId === pt.id;
        const isVisited = frame.visitedIds.includes(pt.id);
        const r = pt.maxLayer === 2 ? 7 : pt.maxLayer === 1 ? 5.5 : 4.2;

        return (
          <g key={pt.id} transform={`translate(${sx(pt.x)},${sy(pt.y)})`}>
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

      {/* Query vector pin */}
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
};
