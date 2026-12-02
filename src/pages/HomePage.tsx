import React, { useMemo, useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Database,
  Sparkles,
  Activity,
  Cpu,
  Gauge,
  BookOpen,
  Gamepad2,
  Terminal,
  GitCompare,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, Eyebrow, MonoTag } from '@/components/workbench/WorkbenchStyles';
import { HnswCanvas } from '@/components/visuals/HnswCanvas';
import { TopKHeapTreeCanvas } from '@/components/visuals/TopKHeapTreeCanvas';
import { DualPathfindingStage } from '@/components/visuals/DualPathfindingStage';
import { buildDemoHnswGraph, traceHNSWSearch } from '@/engine/hnsw';
import { traceTopKMinHeap } from '@/engine/retrieval';
import { traceDualGridRace } from '@/engine/algorithms';
import { useProgress } from '@/state/ProgressContext';

type ObservatoryTab = 'hnsw' | 'race' | 'topk';

const HeroGrid = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  gap: 1.25rem;
  align-items: stretch;
  margin-bottom: 1.5rem;

  @media (max-width: 980px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const HeroLeft = styled(Card)`
  padding: 1.5rem;
  justify-content: space-between;
  gap: 1.15rem;
`;

const HeroTitle = styled.h1`
  font-size: clamp(1.75rem, 3vw, 2.45rem);
  line-height: 1.12;
  font-weight: 700;
`;

const AccentSpan = styled.span`
  color: ${({ theme }) => theme.colors.accent};
`;

const HeroCopy = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.96rem;
  max-width: 54ch;
  margin-top: 0.5rem;
`;

const HeroActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
`;

const SpecStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6rem;
  padding-top: 0.85rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: 640px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const SpecCell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;

  strong {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: 1.1rem;
    color: ${({ theme }) => theme.colors.text};
  }

  span {
    font-size: 0.74rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

const ObservatoryCard = styled(Card)`
  padding: 1.1rem;
  justify-content: space-between;
`;

const ObsTabRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
`;

const ObsTabBtn = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.36rem 0.7rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.accent : theme.colors.border)};
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.accentSoft : theme.colors.elevated};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.accent : theme.colors.textSecondary};
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const TracksGrid = styled.section`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.9rem;
  margin-bottom: 1.35rem;

  @media (max-width: 1080px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @media (max-width: 600px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const TrackCard = styled(Card)`
  cursor: pointer;
  transition: border-color 140ms ease, transform 140ms ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    transform: translateY(-2px);
  }
`;

const IconChip = styled.div`
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: ${({ theme }) => theme.colors.accentSoft};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.accent};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const PracticeStrip = styled(Card)`
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
`;

const DEMO_CANDIDATES = [
  { id: 'd1', label: 'doc_14', score: 0.41 },
  { id: 'd2', label: 'doc_07', score: 0.87 },
  { id: 'd3', label: 'doc_22', score: 0.64 },
  { id: 'd4', label: 'doc_03', score: 0.95 },
  { id: 'd5', label: 'doc_19', score: 0.51 },
  { id: 'd6', label: 'doc_11', score: 0.92 },
  { id: 'd7', label: 'doc_08', score: 0.72 },
  { id: 'd8', label: 'doc_31', score: 0.89 },
];

const RACE_ROWS = 7;
const RACE_COLS = 10;
const RACE_START = { r: 1, c: 1 };
const RACE_GOAL = { r: 5, c: 8 };

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { progress, level } = useProgress();

  const [obsTab, setObsTab] = useState<ObservatoryTab>('hnsw');
  const [hnswView, setHnswView] = useState<'stack' | 'flat'>('stack');
  const [autoPlay, setAutoPlay] = useState(true);

  // HNSW Observatory state
  const hnswGraph = useMemo(() => buildDemoHnswGraph(), []);
  const [hnswQuery, setHnswQuery] = useState({ x: 68, y: 31 });
  const hnswTrace = useMemo(
    () => traceHNSWSearch(hnswGraph, hnswQuery, 4, 8),
    [hnswGraph, hnswQuery]
  );
  const [hnswStep, setHnswStep] = useState(0);

  // Dual Race state
  const [raceWalls, setRaceWalls] = useState<Set<string>>(
    () => new Set(['1,4', '2,4', '3,4', '4,4', '5,4', '2,7', '3,7', '4,7'])
  );
  const raceTrace = useMemo(
    () => traceDualGridRace(RACE_ROWS, RACE_COLS, raceWalls, {}, RACE_START, RACE_GOAL),
    [raceWalls]
  );
  const raceMax = Math.max(raceTrace.dijkstra.frames.length, raceTrace.astar.frames.length);
  const [raceStep, setRaceStep] = useState(0);

  // Top-K Heap state
  const topKTrace = useMemo(() => traceTopKMinHeap(DEMO_CANDIDATES, 3), []);
  const [topKStep, setTopKStep] = useState(0);

  useEffect(() => {
    setHnswStep(0);
  }, [hnswQuery]);

  useEffect(() => {
    if (!autoPlay) return;
    const interval = obsTab === 'race' ? 180 : 900;
    const id = window.setInterval(() => {
      if (obsTab === 'hnsw') {
        setHnswStep(prev => (prev + 1) % hnswTrace.frames.length);
      } else if (obsTab === 'race') {
        setRaceStep(prev => (prev + 1) % Math.max(1, raceMax));
      } else {
        setTopKStep(prev => (prev + 1) % topKTrace.frames.length);
      }
    }, interval);
    return () => window.clearInterval(id);
  }, [autoPlay, obsTab, hnswTrace.frames.length, raceMax, topKTrace.frames.length]);

  const toggleRaceWall = (r: number, c: number) => {
    if ((r === RACE_START.r && c === RACE_START.c) || (r === RACE_GOAL.r && c === RACE_GOAL.c)) {
      return;
    }
    const key = `${r},${c}`;
    setRaceWalls(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    setRaceStep(0);
  };

  const hnswFrame = hnswTrace.frames[Math.min(hnswStep, hnswTrace.frames.length - 1)];
  const topKFrame = topKTrace.frames[Math.min(topKStep, topKTrace.frames.length - 1)];

  return (
    <div>
      <HeroGrid>
        <HeroLeft>
          <div>
            <Eyebrow>Visual Observatory · Data Structures &amp; AI Retrieval</Eyebrow>
            <HeroTitle>
              See <AccentSpan>Vector Graphs</AccentSpan>, Pathfinding &amp; Data Structures Move.
            </HeroTitle>
            <HeroCopy>
              An interactive visual observatory built for intuition — click anywhere inside 2D HNSW
              embeddings to trace multi-layer hops, race Dijkstra against A*, and step through live
              SVG memory structures.
            </HeroCopy>
          </div>

          <HeroActions>
            <Button onClick={() => navigate('/retrieval')}>
              <Sparkles size={15} />
              Open AI Retrieval Lab
              <ArrowRight size={15} />
            </Button>
            <Button $variant="outline" onClick={() => navigate('/structures')}>
              <Database size={15} />
              8 Data Structures
            </Button>
            <Button $variant="secondary" onClick={() => navigate('/algorithms/graph')}>
              <Activity size={15} />
              Algorithms &amp; Grids
            </Button>
          </HeroActions>

          <SpecStrip aria-label="Implemented visual modules">
            <SpecCell>
              <strong>8</strong>
              <span>SVG Data Structures</span>
            </SpecCell>
            <SpecCell>
              <strong>4</strong>
              <span>AI Retrieval Labs</span>
            </SpecCell>
            <SpecCell>
              <strong>16</strong>
              <span>Algo &amp; Race Traces</span>
            </SpecCell>
            <SpecCell>
              <strong>3</strong>
              <span>Empirical Benchmarks</span>
            </SpecCell>
          </SpecStrip>
        </HeroLeft>

        <ObservatoryCard aria-label="Interactive visual observatory">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <ObsTabRow role="tablist" aria-label="Observatory mode">
              <ObsTabBtn
                type="button"
                role="tab"
                aria-selected={obsTab === 'hnsw'}
                $active={obsTab === 'hnsw'}
                onClick={() => setObsTab('hnsw')}
              >
                <Sparkles size={13} />
                HNSW Vector Search
              </ObsTabBtn>
              <ObsTabBtn
                type="button"
                role="tab"
                aria-selected={obsTab === 'race'}
                $active={obsTab === 'race'}
                onClick={() => setObsTab('race')}
              >
                <GitCompare size={13} />
                A* vs Dijkstra
              </ObsTabBtn>
              <ObsTabBtn
                type="button"
                role="tab"
                aria-selected={obsTab === 'topk'}
                $active={obsTab === 'topk'}
                onClick={() => setObsTab('topk')}
              >
                <Layers size={13} />
                Top-K Heap Tree
              </ObsTabBtn>
            </ObsTabRow>

            {obsTab === 'hnsw' && (
              <MonoTag $tone="emerald">
                Evals: {hnswFrame.distanceEvals}/{hnswTrace.bruteForceEvals} · Recall@4{' '}
                {Math.round(hnswTrace.recallAtK * 100)}%
              </MonoTag>
            )}
            {obsTab === 'race' && (
              <MonoTag $tone="emerald">
                A* saved {raceTrace.expandedSavedPct}% node expansions
              </MonoTag>
            )}
            {obsTab === 'topk' && (
              <MonoTag $tone="emerald">
                Heap comps: {topKFrame.heapComparisons} vs ~{topKFrame.fullSortComparisonsEstimate}
              </MonoTag>
            )}
          </div>

          {obsTab === 'hnsw' && (
            <div>
              <HnswCanvas
                graph={hnswGraph}
                frame={hnswFrame}
                query={hnswQuery}
                visibleLayer="all"
                viewMode={hnswView}
                onQueryMove={pt => {
                  setHnswQuery(pt);
                  setAutoPlay(true);
                }}
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '0.45rem',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.74rem',
                  gap: '0.5rem',
                }}
              >
                <span>Click any plane to relocate Query Q · {hnswFrame.explanation}</span>
              </div>
            </div>
          )}

          {obsTab === 'race' && (
            <div>
              <DualPathfindingStage
                rows={RACE_ROWS}
                cols={RACE_COLS}
                walls={raceWalls}
                start={RACE_START}
                goal={RACE_GOAL}
                race={raceTrace}
                stepIndex={raceStep}
                onToggleWall={toggleRaceWall}
              />
              <div
                style={{
                  marginTop: '0.45rem',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.74rem',
                  opacity: 0.85,
                }}
              >
                Click any cell to toggle shared obstacle walls across both algorithms.
              </div>
            </div>
          )}

          {obsTab === 'topk' && (
            <div>
              <TopKHeapTreeCanvas candidates={DEMO_CANDIDATES} frame={topKFrame} k={3} />
              <div
                style={{
                  marginTop: '0.45rem',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.74rem',
                  opacity: 0.85,
                }}
              >
                {topKFrame.explanation}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Button $variant="ghost" $size="sm" onClick={() => setAutoPlay(p => !p)}>
                {autoPlay ? 'Pause loop' : 'Resume loop'}
              </Button>
              {obsTab === 'hnsw' && (
                <Button
                  $variant="secondary"
                  $size="sm"
                  onClick={() => setHnswView(v => (v === 'stack' ? 'flat' : 'stack'))}
                >
                  {hnswView === 'stack' ? '2D Flat' : '2.5D Stack'}
                </Button>
              )}
            </div>
            <Button
              $variant="outline"
              $size="sm"
              onClick={() =>
                navigate(
                  obsTab === 'hnsw'
                    ? '/retrieval/hnsw'
                    : obsTab === 'race'
                      ? '/algorithms/graph'
                      : '/retrieval/top-k'
                )
              }
            >
              Inspect Full Controls
              <ArrowRight size={14} />
            </Button>
          </div>
        </ObservatoryCard>
      </HeroGrid>

      <TracksGrid aria-label="Core workbench tracks">
        <TrackCard onClick={() => navigate('/structures')}>
          <IconChip>
            <Database size={18} />
          </IconChip>
          <h2 style={{ fontSize: '1.02rem' }}>Data Structures (8)</h2>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            Radial Circular Queue dial, SVG Linked List pointer arcs, Hash modulus funnel, BST,
            Heap, and Graph matrix.
          </p>
          <MonoTag $tone="accent">/structures</MonoTag>
        </TrackCard>

        <TrackCard onClick={() => navigate('/retrieval')}>
          <IconChip>
            <Cpu size={18} />
          </IconChip>
          <h2 style={{ fontSize: '1.02rem' }}>AI Retrieval Lab (4)</h2>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            2D HNSW multi-layer ANN search, Top-K Min-Heap tree, keystroke SVG Trie, and BM25
            Inverted Index.
          </p>
          <MonoTag $tone="emerald">/retrieval</MonoTag>
        </TrackCard>

        <TrackCard onClick={() => navigate('/algorithms')}>
          <IconChip>
            <Activity size={18} />
          </IconChip>
          <h2 style={{ fontSize: '1.02rem' }}>Algorithms &amp; Races (16)</h2>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            Side-by-side Dijkstra vs A* split-grid race, 5 sorting traces, 3 searches, and 4 DP
            tables.
          </p>
          <MonoTag $tone="amber">/algorithms</MonoTag>
        </TrackCard>

        <TrackCard onClick={() => navigate('/benchmarks')}>
          <IconChip>
            <Gauge size={18} />
          </IconChip>
          <h2 style={{ fontSize: '1.02rem' }}>Benchmark Lab (3)</h2>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            Measure real CPU latency and comparison scaling curves up to N=10,000 with CSV export.
          </p>
          <MonoTag $tone="coral">/benchmarks</MonoTag>
        </TrackCard>
      </TracksGrid>

      <PracticeStrip aria-label="Practice tracks">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <strong style={{ fontSize: '0.96rem' }}>
            Practice &amp; Reference Modules (L{level} · {progress.xp} XP)
          </strong>
          <span style={{ fontSize: '0.83rem', opacity: 0.8 }}>
            8 guided tutorials, 4 playable mini-games, Python/TS/C++/Java code atlas, and 10
            Web-Worker JS challenges.
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          <Button $size="sm" $variant="secondary" onClick={() => navigate('/tutorials')}>
            <BookOpen size={14} /> Tutorials
          </Button>
          <Button $size="sm" $variant="secondary" onClick={() => navigate('/games')}>
            <Gamepad2 size={14} /> Mini-Games
          </Button>
          <Button $size="sm" $variant="secondary" onClick={() => navigate('/challenges')}>
            <Terminal size={14} /> JS Worker
          </Button>
          <Button $size="sm" $variant="outline" onClick={() => navigate('/code-examples')}>
            Code Atlas
          </Button>
        </div>
      </PracticeStrip>
    </div>
  );
};
