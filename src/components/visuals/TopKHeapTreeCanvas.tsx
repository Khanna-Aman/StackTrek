import React from 'react';
import styled from 'styled-components';
import { ScoredCandidate, TopKFrame } from '@/engine/retrieval';
import { useTheme } from '@/state/ThemeContext';
import { darkTheme, lightTheme } from '@/styles/theme';

interface TopKHeapTreeCanvasProps {
  candidates: ScoredCandidate[];
  frame: TopKFrame;
  k: number;
}

const DualWrap = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 0.85rem;
  align-items: center;

  @media (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const TopKHeapTreeCanvas: React.FC<TopKHeapTreeCanvasProps> = ({
  candidates,
  frame,
  k,
}) => {
  const { mode } = useTheme();
  const t = mode === 'dark' ? darkTheme : lightTheme;

  const heap = frame.heap;
  const minGate = heap.length >= k && heap[0] ? heap[0].score : 0;

  // Binary heap tree coordinates inside 280x200 viewBox
  const nodes: { item: ScoredCandidate; x: number; y: number; px?: number; py?: number; idx: number }[] = [];
  for (let i = 0; i < heap.length; i++) {
    const level = Math.floor(Math.log2(i + 1));
    const levelStart = (1 << level) - 1;
    const pos = i - levelStart;
    const slots = 1 << level;
    const x = ((pos + 0.5) / slots) * 240 + 20;
    const y = 48 + level * 58;
    let px: number | undefined;
    let py: number | undefined;
    if (i > 0) {
      const p = nodes[Math.floor((i - 1) / 2)];
      px = p.x;
      py = p.y;
    }
    nodes.push({ item: heap[i], x, y, px, py, idx: i });
  }

  return (
    <DualWrap>
      {/* Left: SVG Binary Min-Heap Tree */}
      <svg
        viewBox="0 0 280 216"
        style={{
          width: '100%',
          background: t.colors.bg,
          borderRadius: '8px',
          border: `1px solid ${t.colors.border}`,
        }}
        role="img"
        aria-label="Top-K Min-Heap tree"
      >
        <text
          x={12}
          y={16}
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          fill={t.colors.textMuted}
        >
          MIN-HEAP (K={k}) · ROOT=GATE
        </text>
        {nodes.map(
          n =>
            n.px !== undefined &&
            n.py !== undefined && (
              <line
                key={`e-${n.idx}`}
                x1={n.px}
                y1={n.py}
                x2={n.x}
                y2={n.y}
                stroke={t.colors.borderStrong}
                strokeWidth={1.8}
              />
            )
        )}
        {nodes.map(n => {
          const isRoot = n.idx === 0;
          return (
            <g key={`n-${n.item.id}-${n.idx}`} transform={`translate(${n.x},${n.y})`}>
              <circle
                r={21}
                fill={isRoot ? t.colors.amberSoft : t.colors.accentSoft}
                stroke={isRoot ? t.colors.amber : t.colors.accent}
                strokeWidth={2}
              />
              <text
                textAnchor="middle"
                dy="-0.15em"
                fontSize="9"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
                fill={t.colors.text}
              >
                {n.item.label}
              </text>
              <text
                textAnchor="middle"
                dy="1.05em"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
                fill={isRoot ? t.colors.amber : t.colors.accent}
              >
                {n.item.score.toFixed(2)}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Right: Score Bars with Live Min-Heap Eviction Threshold Line */}
      <svg
        viewBox="0 0 280 205"
        style={{
          width: '100%',
          background: t.colors.bg,
          borderRadius: '8px',
          border: `1px solid ${t.colors.border}`,
        }}
        role="img"
        aria-label="Candidate stream scores with heap threshold"
      >
        <text
          x={12}
          y={16}
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          fill={t.colors.textMuted}
        >
          STREAM SCORES VS GATE ({minGate.toFixed(2)})
        </text>

        {candidates.map((cand, idx) => {
          const barW = (240 / Math.max(1, candidates.length)) - 4;
          const x = 18 + idx * (barW + 4);
          const barH = Math.max(10, cand.score * 145);
          const y = 182 - barH;
          const inHeap = heap.some(h => h.id === cand.id);
          const isActive = idx === frame.streamIndex;
          const fill = isActive
            ? t.colors.amber
            : inHeap
              ? t.colors.emerald
              : idx < frame.streamIndex
                ? t.colors.borderStrong
                : t.colors.accent;
          return (
            <g key={cand.id}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={3}
                fill={fill}
                opacity={idx < frame.streamIndex && !inHeap && !isActive ? 0.42 : 0.95}
              />
              <text
                x={x + barW / 2}
                y={195}
                textAnchor="middle"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
                fill={t.colors.textMuted}
              >
                {idx + 1}
              </text>
            </g>
          );
        })}

        {/* Threshold line */}
        {minGate > 0 && (
          <g>
            <line
              x1={14}
              y1={182 - minGate * 145}
              x2={268}
              y2={182 - minGate * 145}
              stroke={t.colors.amber}
              strokeWidth={1.6}
              strokeDasharray="4 3"
            />
          </g>
        )}
      </svg>
    </DualWrap>
  );
};
