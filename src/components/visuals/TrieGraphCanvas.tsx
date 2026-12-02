import React from 'react';
import { TrieVisualGraph } from '@/engine/retrieval';
import { useTheme } from '@/state/ThemeContext';
import { darkTheme, lightTheme } from '@/styles/theme';

interface TrieGraphCanvasProps {
  graph: TrieVisualGraph;
}

export const TrieGraphCanvas: React.FC<TrieGraphCanvasProps> = ({ graph }) => {
  const { mode } = useTheme();
  const t = mode === 'dark' ? darkTheme : lightTheme;

  return (
    <svg
      viewBox={`0 0 ${graph.width} ${graph.height}`}
      style={{
        width: '100%',
        height: 'auto',
        background: t.colors.bg,
        borderRadius: '8px',
        border: `1px solid ${t.colors.border}`,
      }}
      role="img"
      aria-label="Live Trie prefix graph"
    >
      {graph.edges.map(e => (
        <line
          key={`${e.fromId}-${e.toId}`}
          x1={e.x1}
          y1={e.y1}
          x2={e.x2}
          y2={e.y2}
          stroke={
            e.onActivePath
              ? t.colors.accent
              : e.isSubtreeMatch
                ? t.colors.emerald
                : t.colors.border
          }
          strokeWidth={e.onActivePath ? 2.4 : e.isSubtreeMatch ? 1.5 : 1}
          opacity={e.isSubtreeMatch ? 0.95 : 0.25}
        />
      ))}

      {graph.nodes.map(n => {
        const stroke = n.onActivePath
          ? t.colors.accent
          : n.isTerminal && n.isSubtreeMatch
            ? t.colors.emerald
            : n.isSubtreeMatch
              ? t.colors.borderStrong
              : t.colors.border;
        const fill = n.onActivePath
          ? t.colors.accentSoft
          : n.isTerminal && n.isSubtreeMatch
            ? t.colors.emeraldSoft
            : t.colors.surface;
        return (
          <g
            key={n.id}
            transform={`translate(${n.x},${n.y})`}
            opacity={n.isSubtreeMatch ? 1 : 0.28}
          >
            <circle r={n.depth === 0 ? 12 : 10.5} fill={fill} stroke={stroke} strokeWidth={1.6} />
            <text
              textAnchor="middle"
              dy="0.35em"
              fontSize="10"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              fill={t.colors.text}
            >
              {n.char}
            </text>
            {n.isTerminal && n.weight !== null && (
              <text
                y={20}
                textAnchor="middle"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
                fill={t.colors.emerald}
              >
                w:{n.weight}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
