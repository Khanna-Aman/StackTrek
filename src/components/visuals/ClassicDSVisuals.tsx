import React from 'react';
import { HashTableState, QueueState } from '@/engine/structures';
import { useTheme } from '@/state/ThemeContext';
import { darkTheme, lightTheme } from '@/styles/theme';

export const RadialQueueCanvas: React.FC<{
  queue: QueueState;
  activeIndices?: number[];
  highlightIndices?: number[];
}> = ({ queue, activeIndices = [], highlightIndices = [] }) => {
  const { mode } = useTheme();
  const t = mode === 'dark' ? darkTheme : lightTheme;

  const cx = 200;
  const cy = 128;
  const rRing = 82;

  return (
    <svg
      viewBox="0 0 400 256"
      style={{ width: '100%', maxWidth: '460px', margin: '0 auto', display: 'block' }}
      role="img"
      aria-label="Circular Queue Radial Ring Dial"
    >
      <circle
        cx={cx}
        cy={cy}
        r={rRing}
        fill="none"
        stroke={t.colors.borderStrong}
        strokeWidth={2}
        strokeDasharray="4 4"
      />
      <text
        x={cx}
        y={cy - 4}
        textAnchor="middle"
        fontSize="11"
        fontFamily="JetBrains Mono, monospace"
        fill={t.colors.textSecondary}
      >
        count {queue.count}/{queue.capacity}
      </text>
      <text
        x={cx}
        y={cy + 14}
        textAnchor="middle"
        fontSize="10"
        fontFamily="JetBrains Mono, monospace"
        fill={t.colors.accent}
      >
        H={queue.head} · T={queue.tail}
      </text>

      {queue.items.map((val, idx) => {
        const angle = (idx / queue.capacity) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * rRing;
        const y = cy + Math.sin(angle) * rRing;
        const isHL = highlightIndices.includes(idx);
        const isAct = activeIndices.includes(idx);
        const isHead = idx === queue.head;
        const isTail = idx === queue.tail;

        const stroke = isHL
          ? t.colors.emerald
          : isAct
            ? t.colors.amber
            : val !== null
              ? t.colors.accent
              : t.colors.borderStrong;
        const fill = isHL
          ? t.colors.emeraldSoft
          : isAct
            ? t.colors.amberSoft
            : t.colors.surface;

        const labelX = cx + Math.cos(angle) * (rRing + 34);
        const labelY = cy + Math.sin(angle) * (rRing + 34);

        return (
          <g key={idx}>
            <g transform={`translate(${x},${y})`}>
              <circle r={22} fill={fill} stroke={stroke} strokeWidth={2} />
              <text
                textAnchor="middle"
                dy="-0.25em"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
                fill={t.colors.textMuted}
              >
                [{idx}]
              </text>
              <text
                textAnchor="middle"
                dy="0.95em"
                fontSize="12"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
                fill={t.colors.text}
              >
                {val === null ? '·' : val}
              </text>
            </g>
            {(isHead || isTail) && (
              <text
                x={labelX}
                y={labelY + 3}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
                fill={isHead && isTail ? t.colors.violet : isHead ? t.colors.emerald : t.colors.amber}
              >
                {isHead && isTail ? 'H/T' : isHead ? 'HEAD' : 'TAIL'}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const LinkedListSvgCanvas: React.FC<{
  values: number[];
  doubly: boolean;
  activeIndices?: number[];
  highlightIndices?: number[];
}> = ({ values, doubly, activeIndices = [], highlightIndices = [] }) => {
  const { mode } = useTheme();
  const t = mode === 'dark' ? darkTheme : lightTheme;
  const uid = React.useId().replace(/:/g, '');
  const fwdMarkerId = `ll-fwd-${uid}`;
  const revMarkerId = `ll-rev-${uid}`;
  const nodeW = 74;
  const gap = 36;
  const totalW = Math.max(380, values.length * (nodeW + gap) + 70);

  return (
    <svg
      viewBox={`0 0 ${totalW} 145`}
      style={{ width: '100%', height: 'auto' }}
      role="img"
      aria-label="Linked List pointer diagram"
    >
      <defs>
        <marker
          id={fwdMarkerId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={t.colors.accent} />
        </marker>
        <marker
          id={revMarkerId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={t.colors.amber} />
        </marker>
      </defs>

      {values.length === 0 ? (
        <text
          x={totalW / 2}
          y={75}
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="13"
          fill={t.colors.textMuted}
        >
          HEAD → null
        </text>
      ) : (
        values.map((val, idx) => {
          const x = 22 + idx * (nodeW + gap);
          const y = 52;
          const isHL = highlightIndices.includes(idx);
          const isAct = activeIndices.includes(idx);
          const stroke = isHL
            ? t.colors.emerald
            : isAct
              ? t.colors.amber
              : t.colors.accent;
          const fill = isHL
            ? t.colors.emeraldSoft
            : isAct
              ? t.colors.amberSoft
              : t.colors.surface;

          return (
            <g key={`${idx}-${val}`}>
              {idx === 0 && (
                <text
                  x={x + nodeW / 2}
                  y={36}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  fill={t.colors.emerald}
                >
                  HEAD
                </text>
              )}
              <rect
                x={x}
                y={y}
                width={nodeW}
                height={42}
                rx={7}
                fill={fill}
                stroke={stroke}
                strokeWidth={1.8}
              />
              <line
                x1={x + nodeW - 22}
                y1={y}
                x2={x + nodeW - 22}
                y2={y + 42}
                stroke={t.colors.borderStrong}
                strokeWidth={1}
              />
              <text
                x={x + (nodeW - 22) / 2}
                y={y + 25}
                textAnchor="middle"
                fontFamily="JetBrains Mono, monospace"
                fontSize="13"
                fontWeight="700"
                fill={t.colors.text}
              >
                {val}
              </text>
              <circle cx={x + nodeW - 11} cy={y + 21} r={3.5} fill={t.colors.accent} />

              {idx < values.length - 1 ? (
                <>
                  <path
                    d={`M ${x + nodeW - 7} ${y + 18} Q ${x + nodeW + gap / 2} ${y + 5}, ${x + nodeW + gap - 2} ${y + 18}`}
                    fill="none"
                    stroke={t.colors.accent}
                    strokeWidth={1.6}
                    markerEnd={`url(#${fwdMarkerId})`}
                  />
                  {doubly && (
                    <path
                      d={`M ${x + nodeW + gap - 2} ${y + 31} Q ${x + nodeW + gap / 2} ${y + 44}, ${x + nodeW + 2} ${y + 31}`}
                      fill="none"
                      stroke={t.colors.amber}
                      strokeWidth={1.4}
                      markerEnd={`url(#${revMarkerId})`}
                    />
                  )}
                </>
              ) : (
                <text
                  x={x + nodeW + 14}
                  y={y + 25}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                  fill={t.colors.textMuted}
                >
                  → null
                </text>
              )}
            </g>
          );
        })
      )}
    </svg>
  );
};

export const HashFunnelCanvas: React.FC<{
  table: HashTableState;
  activeIndices?: number[];
  highlightIndices?: number[];
  lastKey?: number;
}> = ({ table, activeIndices = [], highlightIndices = [], lastKey }) => {
  const { mode } = useTheme();
  const t = mode === 'dark' ? darkTheme : lightTheme;
  const h = Math.max(220, table.capacity * 32 + 24);
  const maxChain = Math.max(1, ...table.buckets.map(b => b.filter(x => x !== null).length));
  const svgW = Math.max(520, 286 + maxChain * 54);
  const targetBucket =
    lastKey !== undefined ? ((lastKey % table.capacity) + table.capacity) % table.capacity : 0;

  return (
    <svg
      viewBox={`0 0 ${svgW} ${h}`}
      style={{ width: '100%', height: 'auto' }}
      role="img"
      aria-label="Hash Table funnel and buckets"
    >
      {lastKey !== undefined && (
        <g>
          <rect
            x={14}
            y={h / 2 - 28}
            width={126}
            height={56}
            rx={8}
            fill={t.colors.elevated}
            stroke={t.colors.accent}
            strokeWidth={1.6}
          />
          <text
            x={77}
            y={h / 2 - 6}
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="10"
            fill={t.colors.textMuted}
          >
            h({lastKey}) mod {table.capacity}
          </text>
          <text
            x={77}
            y={h / 2 + 14}
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="13"
            fontWeight="700"
            fill={t.colors.accent}
          >
            bucket[{targetBucket}]
          </text>
          <path
            d={`M 140 ${h / 2} C 175 ${h / 2}, 175 ${24 + targetBucket * 32}, 205 ${24 + targetBucket * 32}`}
            fill="none"
            stroke={t.colors.accent}
            strokeWidth={1.8}
            strokeDasharray="4 3"
          />
        </g>
      )}

      {table.buckets.map((bucket, idx) => {
        const y = 10 + idx * 32;
        const isHL = highlightIndices.includes(idx);
        const isAct = activeIndices.includes(idx);
        const stroke = isHL
          ? t.colors.emerald
          : isAct
            ? t.colors.amber
            : t.colors.borderStrong;
        const fill = isHL
          ? t.colors.emeraldSoft
          : isAct
            ? t.colors.amberSoft
            : t.colors.surface;

        const nonEmpty = bucket.filter((x): x is number => x !== null);

        return (
          <g key={idx}>
            <rect
              x={208}
              y={y}
              width={52}
              height={26}
              rx={5}
              fill={fill}
              stroke={stroke}
              strokeWidth={1.5}
            />
            <text
              x={234}
              y={y + 17}
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize="11"
              fontWeight="700"
              fill={t.colors.text}
            >
              [{idx}]
            </text>

            {nonEmpty.length === 0 ? (
              <text
                x={276}
                y={y + 17}
                fontFamily="JetBrains Mono, monospace"
                fontSize="10.5"
                fill={t.colors.textMuted}
              >
                · empty
              </text>
            ) : (
              nonEmpty.map((val, j) => {
                const bx = 274 + j * 54;
                return (
                  <g key={`${idx}-${j}`}>
                    <line
                      x1={j === 0 ? 260 : bx - 10}
                      y1={y + 13}
                      x2={bx}
                      y2={y + 13}
                      stroke={t.colors.accent}
                      strokeWidth={1.4}
                    />
                    <rect
                      x={bx}
                      y={y + 1}
                      width={44}
                      height={24}
                      rx={5}
                      fill={t.colors.accentSoft}
                      stroke={t.colors.accent}
                      strokeWidth={1.2}
                    />
                    <text
                      x={bx + 22}
                      y={y + 17}
                      textAnchor="middle"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="11"
                      fontWeight="700"
                      fill={t.colors.text}
                    >
                      {val}
                    </text>
                  </g>
                );
              })
            )}
          </g>
        );
      })}
    </svg>
  );
};
