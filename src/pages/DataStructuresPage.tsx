import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  Database,
  List,
  Layers,
  ArrowRightLeft,
  GitBranch,
  Hash,
  TrendingUp,
  Network,
  LucideIcon,
} from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  PageSub,
  TabRow,
  TabBtn,
  WorkbenchGrid,
  Card,
  StageBox,
  ControlsRow,
  Input,
  Select,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import { PlaybackControls } from '@/components/workbench/PlaybackControls';
import { PseudocodeTrace } from '@/components/workbench/PseudocodeTrace';
import { TelemetryStrip } from '@/components/workbench/TelemetryStrip';
import { useTracePlayback } from '@/hooks/useTracePlayback';
import { useProgress } from '@/state/ProgressContext';
import {
  BSTNode,
  GraphState,
  HashTableState,
  HeapMode,
  QueueState,
  StructureTrace,
  buildAdjacencyMatrix,
  buildBST,
  createHashTable,
  traceArrayOp,
  traceBSTOp,
  traceHashOp,
  traceHeapOp,
  traceLinkedListOp,
  traceQueueOp,
  traceStackOp,
} from '@/engine/structures';

type StructureId =
  | 'array'
  | 'linked-list'
  | 'stack'
  | 'queue'
  | 'binary-tree'
  | 'hash-table'
  | 'heap'
  | 'graph';

const STRUCTURES: { id: StructureId; label: string; icon: LucideIcon }[] = [
  { id: 'array', label: 'Array', icon: Database },
  { id: 'linked-list', label: 'Linked List', icon: List },
  { id: 'stack', label: 'Stack', icon: Layers },
  { id: 'queue', label: 'Queue', icon: ArrowRightLeft },
  { id: 'binary-tree', label: 'Binary Tree', icon: GitBranch },
  { id: 'hash-table', label: 'Hash Table', icon: Hash },
  { id: 'heap', label: 'Binary Heap', icon: TrendingUp },
  { id: 'graph', label: 'Graph', icon: Network },
];

const CellRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
  align-items: center;
`;

const MemoryBox = styled.div<{ $tone?: 'active' | 'highlight' | 'normal' }>`
  min-width: 58px;
  padding: 0.55rem 0.65rem;
  border-radius: 6px;
  font-family: ${({ theme }) => theme.fonts.mono};
  text-align: center;
  border: 1.5px solid
    ${({ $tone, theme }) =>
      $tone === 'active'
        ? theme.colors.amber
        : $tone === 'highlight'
          ? theme.colors.emerald
          : theme.colors.borderStrong};
  background-color: ${({ $tone, theme }) =>
    $tone === 'active'
      ? theme.colors.amberSoft
      : $tone === 'highlight'
        ? theme.colors.emeraldSoft
        : theme.colors.surface};

  small {
    display: block;
    font-size: 0.65rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }

  strong {
    font-size: 0.95rem;
  }
`;

const StackTower = styled.div`
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  gap: 0.35rem;
  min-height: 210px;
  justify-content: flex-start;
`;

const TreeSvg = styled.svg`
  width: 100%;
  max-width: 620px;
  height: 250px;
  margin: 0 auto;
`;

const MatrixTable = styled.table`
  border-collapse: collapse;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.78rem;
  margin: 0 auto;

  th, td {
    border: 1px solid ${({ theme }) => theme.colors.border};
    padding: 0.35rem 0.55rem;
    text-align: center;
  }

  th {
    color: ${({ theme }) => theme.colors.accent};
  }
`;

interface TreeLayoutNode {
  value: number;
  x: number;
  y: number;
  px?: number;
  py?: number;
}

function layoutBST(
  node: BSTNode | null,
  depth = 0,
  x = 300,
  spread = 135,
  px?: number,
  py?: number
): TreeLayoutNode[] {
  if (!node) return [];
  const y = 32 + depth * 56;
  const current: TreeLayoutNode = { value: node.value, x, y, px, py };
  return [
    current,
    ...layoutBST(node.left, depth + 1, x - spread, Math.max(36, spread * 0.54), x, y),
    ...layoutBST(node.right, depth + 1, x + spread, Math.max(36, spread * 0.54), x, y),
  ];
}

function layoutHeap(arr: number[]): TreeLayoutNode[] {
  const out: TreeLayoutNode[] = [];
  const levels = Math.max(1, Math.ceil(Math.log2(arr.length + 1)));
  for (let i = 0; i < arr.length; i++) {
    const level = Math.floor(Math.log2(i + 1));
    const levelStart = (1 << level) - 1;
    const posInLevel = i - levelStart;
    const slots = 1 << level;
    const x = ((posInLevel + 0.5) / slots) * 560 + 20;
    const y = 30 + level * Math.min(62, 180 / levels);
    let px: number | undefined;
    let py: number | undefined;
    if (i > 0) {
      const pIdx = Math.floor((i - 1) / 2);
      const pNode = out[pIdx];
      px = pNode.x;
      py = pNode.y;
    }
    out.push({ value: arr[i], x, y, px, py });
  }
  return out;
}

export const DataStructuresPage: React.FC = () => {
  const { type } = useParams<{ type?: string }>();
  const navigate = useNavigate();
  const { markStructureVisited } = useProgress();

  const activeId: StructureId = STRUCTURES.some(s => s.id === type)
    ? (type as StructureId)
    : 'array';

  useEffect(() => {
    markStructureVisited(activeId);
  }, [activeId, markStructureVisited]);

  const [inputValue, setInputValue] = useState(42);
  const [inputIndex, setInputIndex] = useState(2);

  // Array state & trace
  const [arrayState, setArrayState] = useState<number[]>([12, 27, 44, 58, 73]);
  const [arrayTrace, setArrayTrace] = useState<StructureTrace<number[]>>(() =>
    traceArrayOp([12, 27, 44, 58, 73], { type: 'insert', index: 2, value: 42 })
  );

  // Linked list state & trace
  const [doubly, setDoubly] = useState(false);
  const [listState, setListState] = useState<number[]>([10, 24, 38, 52]);
  const [listTrace, setListTrace] = useState<StructureTrace<number[]>>(() =>
    traceLinkedListOp([10, 24, 38, 52], { type: 'insertTail', value: 64 }, false)
  );

  // Stack state & trace
  const [stackState, setStackState] = useState<number[]>([15, 30, 45]);
  const [stackTrace, setStackTrace] = useState<StructureTrace<number[]>>(() =>
    traceStackOp([15, 30, 45], { type: 'push', value: 60 })
  );

  // Queue state & trace
  const [queueState, setQueueState] = useState<QueueState>({
    items: [11, 22, 33, null, null, null],
    head: 0,
    tail: 3,
    count: 3,
    capacity: 6,
  });
  const [queueTrace, setQueueTrace] = useState<StructureTrace<QueueState>>(() =>
    traceQueueOp(
      { items: [11, 22, 33, null, null, null], head: 0, tail: 3, count: 3, capacity: 6 },
      { type: 'enqueue', value: 44 }
    )
  );

  // BST state & trace
  const [bstRoot, setBstRoot] = useState<BSTNode | null>(() => buildBST([40, 20, 60, 10, 30, 50, 70]));
  const [bstTrace, setBstTrace] = useState<StructureTrace<BSTNode | null>>(() =>
    traceBSTOp(buildBST([40, 20, 60, 10, 30, 50, 70]), { type: 'search', value: 30 })
  );

  // Hash Table state & trace
  const [hashMode, setHashMode] = useState<'chaining' | 'probing'>('chaining');
  const [hashState, setHashState] = useState<HashTableState>(() =>
    createHashTable([10, 17, 24, 5, 12], 7, 'chaining')
  );
  const [hashTrace, setHashTrace] = useState<StructureTrace<HashTableState>>(() =>
    traceHashOp(createHashTable([10, 17, 24, 5, 12], 7, 'chaining'), { type: 'insert', key: 31 })
  );

  // Binary Heap state & trace
  const [heapMode, setHeapMode] = useState<HeapMode>('min');
  const [heapState, setHeapState] = useState<number[]>([8, 14, 19, 25, 32, 41]);
  const [heapTrace, setHeapTrace] = useState<StructureTrace<number[]>>(() =>
    traceHeapOp([8, 14, 19, 25, 32, 41], 'min', { type: 'insert', value: 5 })
  );

  // Graph representation state
  const [graph, setGraph] = useState<GraphState>({
    nodes: ['A', 'B', 'C', 'D', 'E'],
    directed: false,
    edges: [
      { from: 'A', to: 'B', weight: 4 },
      { from: 'A', to: 'C', weight: 2 },
      { from: 'B', to: 'D', weight: 5 },
      { from: 'C', to: 'D', weight: 1 },
      { from: 'C', to: 'E', weight: 6 },
      { from: 'D', to: 'E', weight: 3 },
    ],
  });

  const activeTrace: StructureTrace<unknown> = useMemo(() => {
    switch (activeId) {
      case 'array':
        return arrayTrace as StructureTrace<unknown>;
      case 'linked-list':
        return listTrace as StructureTrace<unknown>;
      case 'stack':
        return stackTrace as StructureTrace<unknown>;
      case 'queue':
        return queueTrace as StructureTrace<unknown>;
      case 'binary-tree':
        return bstTrace as StructureTrace<unknown>;
      case 'hash-table':
        return hashTrace as StructureTrace<unknown>;
      case 'heap':
        return heapTrace as StructureTrace<unknown>;
      case 'graph':
        return {
          frames: [
            {
              state: graph,
              codeLine: 0,
              explanation: `Graph holds |V|=${graph.nodes.length} vertices and |E|=${graph.edges.length} edges (${graph.directed ? 'directed' : 'undirected'}).`,
              vars: { V: graph.nodes.length, E: graph.edges.length },
            },
          ],
          pseudocode: [
            'adj[u].push({ to: v, weight })',
            'matrix[u][v] = weight',
            'toggle directed updates symmetry',
          ],
          timeComplexity: 'O(1) edge append',
          spaceComplexity: 'O(V + E) list / O(V²) matrix',
        };
    }
  }, [activeId, arrayTrace, listTrace, stackTrace, queueTrace, bstTrace, hashTrace, heapTrace, graph]);

  const playback = useTracePlayback(activeTrace.frames, 600);
  const frame = playback.currentFrame;

  // Operation runners that both compute trace and commit final state
  const runArray = (op: Parameters<typeof traceArrayOp>[1]) => {
    const tr = traceArrayOp(arrayState, op);
    setArrayTrace(tr);
    setArrayState(tr.frames[tr.frames.length - 1].state);
  };

  const runList = (op: Parameters<typeof traceLinkedListOp>[1]) => {
    const tr = traceLinkedListOp(listState, op, doubly);
    setListTrace(tr);
    setListState(tr.frames[tr.frames.length - 1].state);
  };

  const runStack = (op: Parameters<typeof traceStackOp>[1]) => {
    const tr = traceStackOp(stackState, op);
    setStackTrace(tr);
    setStackState(tr.frames[tr.frames.length - 1].state);
  };

  const runQueue = (op: Parameters<typeof traceQueueOp>[1]) => {
    const tr = traceQueueOp(queueState, op);
    setQueueTrace(tr);
    setQueueState(tr.frames[tr.frames.length - 1].state);
  };

  const runBST = (op: Parameters<typeof traceBSTOp>[1]) => {
    const tr = traceBSTOp(bstRoot, op);
    setBstTrace(tr);
    setBstRoot(tr.frames[tr.frames.length - 1].state);
  };

  const runHash = (op: Parameters<typeof traceHashOp>[1]) => {
    const tr = traceHashOp(hashState, op);
    setHashTrace(tr);
    setHashState(tr.frames[tr.frames.length - 1].state);
  };

  const runHeap = (op: Parameters<typeof traceHeapOp>[2]) => {
    const tr = traceHeapOp(heapState, heapMode, op);
    setHeapTrace(tr);
    setHeapState(tr.frames[tr.frames.length - 1].state);
  };

  const renderStage = () => {
    if (activeId === 'array') {
      const vals = frame.state as number[];
      return (
        <CellRow>
          {vals.map((v, idx) => {
            const tone = frame.highlightIndices?.includes(idx)
              ? 'highlight'
              : frame.activeIndices?.includes(idx)
                ? 'active'
                : 'normal';
            return (
              <MemoryBox key={`${idx}-${v}`} $tone={tone}>
                <small>[{idx}]</small>
                <strong>{v}</strong>
              </MemoryBox>
            );
          })}
        </CellRow>
      );
    }

    if (activeId === 'linked-list') {
      const vals = frame.state as number[];
      return (
        <CellRow>
          {vals.length === 0 && <MonoTag>HEAD → null</MonoTag>}
          {vals.map((v, idx) => {
            const tone = frame.highlightIndices?.includes(idx)
              ? 'highlight'
              : frame.activeIndices?.includes(idx)
                ? 'active'
                : 'normal';
            return (
              <React.Fragment key={`${idx}-${v}`}>
                <MemoryBox $tone={tone}>
                  <small>{idx === 0 ? 'HEAD' : `node ${idx}`}</small>
                  <strong>{v}</strong>
                </MemoryBox>
                <span>{idx < vals.length - 1 ? (doubly ? '⇄' : '→') : '→ null'}</span>
              </React.Fragment>
            );
          })}
        </CellRow>
      );
    }

    if (activeId === 'stack') {
      const vals = frame.state as number[];
      return (
        <StackTower>
          {vals.length === 0 && <MonoTag>Empty Stack</MonoTag>}
          {vals.map((v, idx) => {
            const isTop = idx === vals.length - 1;
            const tone = frame.highlightIndices?.includes(idx)
              ? 'highlight'
              : frame.activeIndices?.includes(idx)
                ? 'active'
                : 'normal';
            return (
              <MemoryBox key={`${idx}-${v}`} $tone={tone} style={{ width: '160px' }}>
                <small>{isTop ? `TOP [${idx}]` : `[${idx}]`}</small>
                <strong>{v}</strong>
              </MemoryBox>
            );
          })}
        </StackTower>
      );
    }

    if (activeId === 'queue') {
      const q = frame.state as QueueState;
      return (
        <CellRow>
          {q.items.map((item, idx) => {
            const tone = frame.highlightIndices?.includes(idx)
              ? 'highlight'
              : frame.activeIndices?.includes(idx)
                ? 'active'
                : 'normal';
            const tag =
              idx === q.head && idx === q.tail
                ? 'H/T'
                : idx === q.head
                  ? 'HEAD'
                  : idx === q.tail
                    ? 'TAIL'
                    : `[${idx}]`;
            return (
              <MemoryBox key={idx} $tone={tone}>
                <small>{tag}</small>
                <strong>{item === null ? '·' : item}</strong>
              </MemoryBox>
            );
          })}
        </CellRow>
      );
    }

    if (activeId === 'binary-tree') {
      const nodes = layoutBST(frame.state as BSTNode | null);
      return (
        <TreeSvg viewBox="0 0 600 250" role="img" aria-label="Binary Search Tree visualization">
          {nodes.map(
            n =>
              n.px !== undefined &&
              n.py !== undefined && (
                <line
                  key={`edge-${n.value}`}
                  x1={n.px}
                  y1={n.py}
                  x2={n.x}
                  y2={n.y}
                  stroke="#475569"
                  strokeWidth="2"
                />
              )
          )}
          {nodes.map(n => {
            const isHL = frame.highlightIndices?.includes(n.value);
            const isAct = frame.activeIndices?.includes(n.value);
            return (
              <g key={`node-${n.value}`} transform={`translate(${n.x},${n.y})`}>
                <circle
                  r="19"
                  fill={isHL ? '#10B981' : isAct ? '#F59E0B' : '#171E28'}
                  stroke={isHL ? '#10B981' : isAct ? '#F59E0B' : '#22D3EE'}
                  strokeWidth="2"
                />
                <text
                  textAnchor="middle"
                  dy="0.35em"
                  fill={isHL || isAct ? '#071318' : '#E6EDF3'}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="12"
                  fontWeight="700"
                >
                  {n.value}
                </text>
              </g>
            );
          })}
        </TreeSvg>
      );
    }

    if (activeId === 'hash-table') {
      const ht = frame.state as HashTableState;
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          {ht.buckets.map((bucket, idx) => {
            const isHL = frame.highlightIndices?.includes(idx);
            const isAct = frame.activeIndices?.includes(idx);
            return (
              <div
                key={idx}
                style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}
              >
                <MemoryBox
                  $tone={isHL ? 'highlight' : isAct ? 'active' : 'normal'}
                  style={{ minWidth: '52px', padding: '0.35rem 0.5rem' }}
                >
                  <small>b[{idx}]</small>
                </MemoryBox>
                <span>→</span>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {bucket.length === 0 || (bucket.length === 1 && bucket[0] === null) ? (
                    <MonoTag>empty</MonoTag>
                  ) : (
                    bucket.map((val, j) => (
                      <MonoTag key={j} $tone="accent">
                        {val}
                      </MonoTag>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if (activeId === 'heap') {
      const vals = frame.state as number[];
      const nodes = layoutHeap(vals);
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <TreeSvg viewBox="0 0 600 215" role="img" aria-label="Binary Heap tree">
            {nodes.map(
              (n, i) =>
                n.px !== undefined &&
                n.py !== undefined && (
                  <line
                    key={`e-${i}`}
                    x1={n.px}
                    y1={n.py}
                    x2={n.x}
                    y2={n.y}
                    stroke="#475569"
                    strokeWidth="2"
                  />
                )
            )}
            {nodes.map((n, i) => {
              const isHL = frame.highlightIndices?.includes(i);
              const isAct = frame.activeIndices?.includes(i);
              return (
                <g key={`h-${i}`} transform={`translate(${n.x},${n.y})`}>
                  <circle
                    r="18"
                    fill={isHL ? '#10B981' : isAct ? '#F59E0B' : '#171E28'}
                    stroke={isHL ? '#10B981' : isAct ? '#F59E0B' : '#22D3EE'}
                    strokeWidth="2"
                  />
                  <text
                    textAnchor="middle"
                    dy="0.35em"
                    fill={isHL || isAct ? '#071318' : '#E6EDF3'}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="12"
                    fontWeight="700"
                  >
                    {n.value}
                  </text>
                </g>
              );
            })}
          </TreeSvg>
          <CellRow>
            {vals.map((v, i) => (
              <MonoTag key={`${i}-${v}`} $tone={i === 0 ? 'amber' : 'accent'}>
                [{i}]={v}
              </MonoTag>
            ))}
          </CellRow>
        </div>
      );
    }

    // Graph
    const mat = buildAdjacencyMatrix(graph);
    const coords: Record<string, { x: number; y: number }> = {};
    graph.nodes.forEach((n, idx) => {
      const angle = (idx / graph.nodes.length) * Math.PI * 2 - Math.PI / 2;
      coords[n] = { x: 180 + Math.cos(angle) * 85, y: 115 + Math.sin(angle) * 80 };
    });

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1rem',
          alignItems: 'center',
        }}
      >
        <svg viewBox="0 0 360 230" style={{ width: '100%', maxHeight: '220px' }}>
          {graph.edges.map((e, i) => {
            const p1 = coords[e.from];
            const p2 = coords[e.to];
            if (!p1 || !p2) return null;
            return (
              <g key={i}>
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#475569" strokeWidth="2" />
                <text
                  x={(p1.x + p2.x) / 2}
                  y={(p1.y + p2.y) / 2 - 4}
                  fill="#F59E0B"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  textAnchor="middle"
                >
                  {e.weight}
                </text>
              </g>
            );
          })}
          {graph.nodes.map(n => (
            <g key={n} transform={`translate(${coords[n].x},${coords[n].y})`}>
              <circle r="18" fill="#171E28" stroke="#22D3EE" strokeWidth="2" />
              <text
                textAnchor="middle"
                dy="0.35em"
                fill="#E6EDF3"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {n}
              </text>
            </g>
          ))}
        </svg>

        <MatrixTable>
          <thead>
            <tr>
              <th>×</th>
              {graph.nodes.map(n => (
                <th key={n}>{n}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {graph.nodes.map((n, r) => (
              <tr key={n}>
                <th>{n}</th>
                {mat[r].map((w, c) => (
                  <td key={c} style={{ opacity: w === 0 ? 0.35 : 1 }}>
                    {w}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </MatrixTable>
      </div>
    );
  };

  return (
    <div>
      <PageHeader>
        <div>
          <Eyebrow>Interactive Memory &amp; Pointer Inspector</Eyebrow>
          <PageTitle>Data Structures Workbench</PageTitle>
          <PageSub>
            Mutate any structure and scrub frame-by-frame with synchronized pseudocode traces.
          </PageSub>
        </div>
      </PageHeader>

      <TabRow role="tablist" aria-label="Data Structures">
        {STRUCTURES.map(ds => (
          <TabBtn
            key={ds.id}
            type="button"
            role="tab"
            aria-selected={activeId === ds.id}
            $active={activeId === ds.id}
            onClick={() => navigate(`/structures/${ds.id}`)}
          >
            <ds.icon size={15} />
            {ds.label}
          </TabBtn>
        ))}
      </TabRow>

      <WorkbenchGrid>
        <Card>
          <ControlsRow>
            <Input
              type="number"
              value={inputValue}
              onChange={e => setInputValue(Number(e.target.value) || 0)}
              style={{ width: '82px' }}
              aria-label="Operation value"
            />
            {activeId === 'array' && (
              <>
                <Input
                  type="number"
                  min={0}
                  max={arrayState.length}
                  value={inputIndex}
                  onChange={e => setInputIndex(Number(e.target.value) || 0)}
                  style={{ width: '70px' }}
                  aria-label="Target index"
                />
                <Button $size="sm" onClick={() => runArray({ type: 'insert', index: inputIndex, value: inputValue })}>
                  Insert
                </Button>
                <Button $size="sm" $variant="secondary" onClick={() => runArray({ type: 'delete', index: inputIndex })}>
                  Delete
                </Button>
                <Button $size="sm" $variant="outline" onClick={() => runArray({ type: 'search', value: inputValue })}>
                  Search
                </Button>
                <Button $size="sm" $variant="ghost" onClick={() => runArray({ type: 'reverse' })}>
                  Reverse
                </Button>
              </>
            )}

            {activeId === 'linked-list' && (
              <>
                <Button $size="sm" onClick={() => runList({ type: 'insertHead', value: inputValue })}>
                  Prepend
                </Button>
                <Button $size="sm" $variant="secondary" onClick={() => runList({ type: 'insertTail', value: inputValue })}>
                  Append
                </Button>
                <Button $size="sm" $variant="outline" onClick={() => runList({ type: 'deleteValue', value: inputValue })}>
                  Delete Val
                </Button>
                <Button $size="sm" $variant="ghost" onClick={() => runList({ type: 'reverse' })}>
                  Reverse
                </Button>
                <Button $size="sm" $variant="ghost" onClick={() => setDoubly(d => !d)}>
                  {doubly ? 'Doubly' : 'Singly'}
                </Button>
              </>
            )}

            {activeId === 'stack' && (
              <>
                <Button $size="sm" onClick={() => runStack({ type: 'push', value: inputValue })}>
                  Push
                </Button>
                <Button $size="sm" $variant="secondary" onClick={() => runStack({ type: 'pop' })}>
                  Pop
                </Button>
                <Button $size="sm" $variant="outline" onClick={() => runStack({ type: 'peek' })}>
                  Peek
                </Button>
              </>
            )}

            {activeId === 'queue' && (
              <>
                <Button $size="sm" onClick={() => runQueue({ type: 'enqueue', value: inputValue })}>
                  Enqueue
                </Button>
                <Button $size="sm" $variant="secondary" onClick={() => runQueue({ type: 'dequeue' })}>
                  Dequeue
                </Button>
              </>
            )}

            {activeId === 'binary-tree' && (
              <>
                <Button $size="sm" onClick={() => runBST({ type: 'insert', value: inputValue })}>
                  Insert
                </Button>
                <Button $size="sm" $variant="secondary" onClick={() => runBST({ type: 'search', value: inputValue })}>
                  Search
                </Button>
                <Button $size="sm" $variant="danger" onClick={() => runBST({ type: 'delete', value: inputValue })}>
                  Delete
                </Button>
                <Select
                  aria-label="Tree traversal order"
                  defaultValue=""
                  onChange={e => {
                    const order = e.target.value as 'inorder' | 'preorder' | 'postorder' | 'level';
                    if (order) runBST({ type: 'traverse', order });
                  }}
                >
                  <option value="" disabled>
                    Traverse...
                  </option>
                  <option value="inorder">Inorder (Sorted)</option>
                  <option value="preorder">Preorder</option>
                  <option value="postorder">Postorder</option>
                  <option value="level">Level-Order (BFS)</option>
                </Select>
              </>
            )}

            {activeId === 'hash-table' && (
              <>
                <Button $size="sm" onClick={() => runHash({ type: 'insert', key: inputValue })}>
                  Insert Key
                </Button>
                <Button $size="sm" $variant="secondary" onClick={() => runHash({ type: 'search', key: inputValue })}>
                  Lookup
                </Button>
                <Select
                  aria-label="Hash collision strategy"
                  value={hashMode}
                  onChange={e => {
                    const nextMode = e.target.value as 'chaining' | 'probing';
                    setHashMode(nextMode);
                    const fresh = createHashTable([10, 17, 24, 5, 12], 7, nextMode);
                    setHashState(fresh);
                    setHashTrace(traceHashOp(fresh, { type: 'insert', key: inputValue }));
                  }}
                >
                  <option value="chaining">Separate Chaining</option>
                  <option value="probing">Linear Probing</option>
                </Select>
              </>
            )}

            {activeId === 'heap' && (
              <>
                <Button $size="sm" onClick={() => runHeap({ type: 'insert', value: inputValue })}>
                  Insert
                </Button>
                <Button $size="sm" $variant="secondary" onClick={() => runHeap({ type: 'extract' })}>
                  Extract Root
                </Button>
                <Select
                  aria-label="Heap invariant mode"
                  value={heapMode}
                  onChange={e => {
                    const next = e.target.value as HeapMode;
                    setHeapMode(next);
                    const base = next === 'min' ? [8, 14, 19, 25, 32] : [45, 32, 28, 14, 19];
                    setHeapState(base);
                    setHeapTrace(traceHeapOp(base, next, { type: 'insert', value: inputValue }));
                  }}
                >
                  <option value="min">Min-Heap</option>
                  <option value="max">Max-Heap</option>
                </Select>
              </>
            )}

            {activeId === 'graph' && (
              <Button
                $size="sm"
                $variant="secondary"
                onClick={() => setGraph(g => ({ ...g, directed: !g.directed }))}
              >
                Mode: {graph.directed ? 'Directed' : 'Undirected'}
              </Button>
            )}
          </ControlsRow>

          <StageBox>{renderStage()}</StageBox>

          <PlaybackControls
            stepIndex={playback.stepIndex}
            totalSteps={playback.totalSteps}
            isPlaying={playback.isPlaying}
            speed={playback.speed}
            onStepBack={playback.stepBack}
            onTogglePlay={playback.togglePlay}
            onStepForward={playback.stepForward}
            onReset={playback.reset}
            onScrub={playback.scrub}
            onSpeedChange={playback.setSpeed}
          />
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <TelemetryStrip
            metrics={[
              { label: 'Time', value: activeTrace.timeComplexity, tone: 'emerald' },
              { label: 'Space', value: activeTrace.spaceComplexity, tone: 'accent' },
              { label: 'Frame', value: `${playback.stepIndex + 1}/${playback.totalSteps}` },
            ]}
          />
          <PseudocodeTrace
            title={`${STRUCTURES.find(s => s.id === activeId)?.label} Trace`}
            lines={activeTrace.pseudocode}
            activeLine={frame.codeLine}
            explanation={frame.explanation}
            variables={frame.vars}
          />
        </div>
      </WorkbenchGrid>
    </div>
  );
};
