import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  Card,
  ControlsRow,
  StageBox,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import { BSTNode, bstHeight, insertBSTImmediate } from '@/engine/structures';
import { useProgress } from '@/state/ProgressContext';
import { useTheme } from '@/state/ThemeContext';
import { darkTheme, lightTheme } from '@/styles/theme';

function makeQueue(): number[] {
  const pool = [15, 22, 28, 35, 41, 56, 63, 72, 84, 91];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 7);
}

interface SlotCandidate {
  parentVal: number;
  side: 'left' | 'right';
  x: number;
  y: number;
  px: number;
  py: number;
}

interface DrawnNode {
  val: number;
  x: number;
  y: number;
  px?: number;
  py?: number;
}

function collectLayout(
  node: BSTNode | null,
  depth = 0,
  x = 300,
  spread = 135,
  px?: number,
  py?: number
): { nodes: DrawnNode[]; slots: SlotCandidate[] } {
  if (!node) return { nodes: [], slots: [] };
  const y = 34 + depth * 58;
  const nextSpread = Math.max(42, spread * 0.55);
  const nodes: DrawnNode[] = [{ val: node.value, x, y, px, py }];
  const slots: SlotCandidate[] = [];

  if (node.left) {
    const sub = collectLayout(node.left, depth + 1, x - spread, nextSpread, x, y);
    nodes.push(...sub.nodes);
    slots.push(...sub.slots);
  } else {
    slots.push({ parentVal: node.value, side: 'left', x: x - spread, y: y + 58, px: x, py: y });
  }

  if (node.right) {
    const sub = collectLayout(node.right, depth + 1, x + spread, nextSpread, x, y);
    nodes.push(...sub.nodes);
    slots.push(...sub.slots);
  } else {
    slots.push({ parentVal: node.value, side: 'right', x: x + spread, y: y + 58, px: x, py: y });
  }

  return { nodes, slots };
}

function findExpectedPlacement(root: BSTNode, key: number): { parentVal: number; side: 'left' | 'right' } {
  let curr: BSTNode | null = root;
  while (curr) {
    if (key < curr.value) {
      if (!curr.left) return { parentVal: curr.value, side: 'left' };
      curr = curr.left;
    } else {
      if (!curr.right) return { parentVal: curr.value, side: 'right' };
      curr = curr.right;
    }
  }
  return { parentVal: root.value, side: 'right' };
}

export const TreeBuilderGame: React.FC = () => {
  const navigate = useNavigate();
  const { recordGameResult } = useProgress();
  const { mode } = useTheme();
  const t = mode === 'dark' ? darkTheme : lightTheme;

  const [queue, setQueue] = useState<number[]>(() => makeQueue());
  const [root, setRoot] = useState<BSTNode>(() => ({ value: 50, left: null, right: null }));
  const [idx, setIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState('Click the dashed child slot where the next key belongs.');

  const currentKey = queue[idx];
  const complete = idx >= queue.length;
  const layout = useMemo(() => collectLayout(root), [root]);

  const reset = () => {
    setQueue(makeQueue());
    setRoot({ value: 50, left: null, right: null });
    setIdx(0);
    setStreak(0);
    setMistakes(0);
    setFeedback('Click the dashed child slot where the next key belongs.');
  };

  const handleSlotClick = (slot: SlotCandidate) => {
    if (complete || currentKey === undefined) return;
    const expected = findExpectedPlacement(root, currentKey);
    if (slot.parentVal === expected.parentVal && slot.side === expected.side) {
      const nextRoot = insertBSTImmediate(root, currentKey);
      const nextStreak = streak + 1;
      const nextIdx = idx + 1;
      setRoot(nextRoot);
      setStreak(nextStreak);
      setIdx(nextIdx);
      if (nextIdx >= queue.length) {
        const acc = Math.round((queue.length / (queue.length + mistakes)) * 100);
        setFeedback(`BST complete! Height=${bstHeight(nextRoot)}, accuracy=${acc}%.`);
        recordGameResult(
          'treeBuilder',
          prev => ({
            bestStreak: Math.max(prev?.bestStreak ?? 0, nextStreak),
            accuracy: Math.max(prev?.accuracy ?? 0, acc),
          }),
          50
        );
      } else {
        setFeedback(`Correct! Inserted ${currentKey} as ${slot.side} child of ${slot.parentVal}.`);
      }
    } else {
      setStreak(0);
      setMistakes(m => m + 1);
      setFeedback(
        `Incorrect slot (${slot.side} of ${slot.parentVal}). Compare ${currentKey} from root 50 downward.`
      );
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <PageHeader>
        <div>
          <Button $variant="ghost" $size="sm" onClick={() => navigate('/games')} style={{ marginBottom: '0.4rem' }}>
            <ArrowLeft size={14} /> All Games
          </Button>
          <Eyebrow>Binary Search Tree Invariant Challenge</Eyebrow>
          <PageTitle>Interactive BST Builder</PageTitle>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <MonoTag $tone="accent">Height: {bstHeight(root)}</MonoTag>
          <MonoTag $tone="emerald">Streak: {streak}</MonoTag>
          <MonoTag $tone="coral">Mistakes: {mistakes}</MonoTag>
        </div>
      </PageHeader>

      <Card>
        <ControlsRow style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            {!complete ? (
              <MonoTag $tone="amber">Next Key to Insert: {currentKey}</MonoTag>
            ) : (
              <MonoTag $tone="emerald">All {queue.length} keys placed!</MonoTag>
            )}
            <MonoTag>{feedback}</MonoTag>
          </div>
          <Button $size="sm" $variant="secondary" onClick={reset}>
            <RotateCcw size={14} /> New Round
          </Button>
        </ControlsRow>

        <StageBox>
          <svg viewBox="0 0 600 280" style={{ width: '100%', maxHeight: '280px' }} role="img" aria-label="Interactive BST Builder tree">
            {layout.nodes.map(
              n =>
                n.px !== undefined &&
                n.py !== undefined && (
                  <line
                    key={`e-${n.val}`}
                    x1={n.px}
                    y1={n.py}
                    x2={n.x}
                    y2={n.y}
                    stroke={t.colors.borderStrong}
                    strokeWidth="2"
                  />
                )
            )}
            {!complete &&
              layout.slots.map(s => (
                <g
                  key={`slot-${s.parentVal}-${s.side}`}
                  onClick={() => handleSlotClick(s)}
                  style={{ cursor: 'pointer' }}
                >
                  <line
                    x1={s.px}
                    y1={s.py}
                    x2={s.x}
                    y2={s.y}
                    stroke={t.colors.accent}
                    strokeDasharray="4 4"
                    strokeWidth="1.5"
                    opacity="0.65"
                  />
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r="16"
                    fill={t.colors.accentSoft}
                    stroke={t.colors.accent}
                    strokeDasharray="3 3"
                    strokeWidth="1.5"
                  />
                  <text
                    x={s.x}
                    y={s.y}
                    textAnchor="middle"
                    dy="0.35em"
                    fill={t.colors.accent}
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {s.side === 'left' ? 'L' : 'R'}
                  </text>
                </g>
              ))}
            {layout.nodes.map(n => (
              <g key={`n-${n.val}`} transform={`translate(${n.x},${n.y})`}>
                <circle r="18" fill={t.colors.surface} stroke={t.colors.emerald} strokeWidth="2" />
                <text
                  textAnchor="middle"
                  dy="0.35em"
                  fill={t.colors.text}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="12"
                  fontWeight="700"
                >
                  {n.val}
                </text>
              </g>
            ))}
          </svg>
        </StageBox>
      </Card>
    </div>
  );
};
