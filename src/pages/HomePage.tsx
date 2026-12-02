import React, { useMemo, useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Database,
  Sparkles,
  Activity,
  Terminal,
  Cpu,
  Gauge,
  BookOpen,
  Gamepad2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, Eyebrow, MonoTag } from '@/components/workbench/WorkbenchStyles';
import { traceTopKMinHeap } from '@/engine/retrieval';
import { useProgress } from '@/state/ProgressContext';

const HeroGrid = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 1.25rem;
  align-items: stretch;
  margin-bottom: 1.5rem;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

const HeroLeft = styled(Card)`
  padding: 1.6rem;
  justify-content: space-between;
  gap: 1.25rem;
`;

const HeroTitle = styled.h1`
  font-size: clamp(1.75rem, 3.2vw, 2.55rem);
  line-height: 1.12;
  font-weight: 700;
`;

const AccentSpan = styled.span`
  color: ${({ theme }) => theme.colors.accent};
`;

const HeroCopy = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.98rem;
  max-width: 56ch;
`;

const HeroActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

const SpecStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.65rem;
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
    font-size: 1.15rem;
    color: ${({ theme }) => theme.colors.text};
  }

  span {
    font-size: 0.76rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

const LiveMiniStage = styled(Card)`
  padding: 1.2rem;
  background-color: ${({ theme }) => theme.colors.surface};
`;

const StageTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

const MiniCanvas = styled.div`
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.bg};
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
`;

const StreamBar = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.4rem;
`;

const CandidatePill = styled.div<{ $state: 'active' | 'kept' | 'past' | 'pending' }>`
  padding: 0.35rem 0.45rem;
  border-radius: 5px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.72rem;
  border: 1px solid
    ${({ $state, theme }) => {
      if ($state === 'active') return theme.colors.amber;
      if ($state === 'kept') return theme.colors.emerald;
      return theme.colors.border;
    }};
  background-color: ${({ $state, theme }) => {
    if ($state === 'active') return theme.colors.amberSoft;
    if ($state === 'kept') return theme.colors.emeraldSoft;
    return theme.colors.elevated;
  }};
  color: ${({ $state, theme }) =>
    $state === 'past' ? theme.colors.textMuted : theme.colors.text};
  display: flex;
  justify-content: space-between;
`;

const HeapSlotRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
`;

const HeapSlot = styled.div`
  padding: 0.5rem 0.6rem;
  border-radius: 6px;
  border: 1px solid ${({ theme }) => theme.colors.accent};
  background-color: ${({ theme }) => theme.colors.accentSoft};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.78rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;

  small {
    color: ${({ theme }) => theme.colors.textSecondary};
    font-size: 0.68rem;
  }
`;

const TracksGrid = styled.section`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.9rem;
  margin-bottom: 1.5rem;

  @media (max-width: 1080px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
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

const PracticeStrip = styled.section`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.9rem;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
  }
`;

const DEMO_CANDIDATES = [
  { id: 'd1', label: 'doc_14', score: 0.412 },
  { id: 'd2', label: 'doc_07', score: 0.874 },
  { id: 'd3', label: 'doc_22', score: 0.635 },
  { id: 'd4', label: 'doc_03', score: 0.951 },
  { id: 'd5', label: 'doc_19', score: 0.508 },
  { id: 'd6', label: 'doc_11', score: 0.918 },
  { id: 'd7', label: 'doc_08', score: 0.722 },
  { id: 'd8', label: 'doc_31', score: 0.889 },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { progress, level } = useProgress();

  const demoTrace = useMemo(() => traceTopKMinHeap(DEMO_CANDIDATES, 3), []);
  const [frameIdx, setFrameIdx] = useState(0);
  const [autoTick, setAutoTick] = useState(true);

  useEffect(() => {
    if (!autoTick) return;
    const id = window.setInterval(() => {
      setFrameIdx(prev => (prev + 1) % demoTrace.frames.length);
    }, 1150);
    return () => window.clearInterval(id);
  }, [autoTick, demoTrace.frames.length]);

  const frame = demoTrace.frames[frameIdx];

  return (
    <div>
      <HeroGrid>
        <HeroLeft>
          <div>
            <Eyebrow>Precision Systems Workbench · Zero Backend</Eyebrow>
            <HeroTitle>
              Inspect <AccentSpan>Data Structures</AccentSpan>, Algorithms &amp; AI Retrieval
              Mechanics.
            </HeroTitle>
            <HeroCopy>
              Watch pointers mutate step by step, stream Top-K ranked candidates through a
              Min-Heap, execute JS solutions inside an isolated Web Worker, and measure
              real wall-clock scaling in your browser.
            </HeroCopy>
          </div>

          <HeroActions>
            <Button onClick={() => navigate('/structures')}>
              Open DS Workbench
              <ArrowRight size={16} />
            </Button>
            <Button $variant="outline" onClick={() => navigate('/retrieval')}>
              <Sparkles size={15} />
              AI Retrieval Lab
            </Button>
            <Button $variant="secondary" onClick={() => navigate('/challenges')}>
              <Terminal size={15} />
              JS Worker Challenges
            </Button>
          </HeroActions>

          <SpecStrip aria-label="Implemented workbench modules">
            <SpecCell>
              <strong>8</strong>
              <span>Core Data Structures</span>
            </SpecCell>
            <SpecCell>
              <strong>3</strong>
              <span>Retrieval &amp; Ranking Labs</span>
            </SpecCell>
            <SpecCell>
              <strong>14</strong>
              <span>Sorting, Graph &amp; DP Traces</span>
            </SpecCell>
            <SpecCell>
              <strong>10 + 4</strong>
              <span>Challenges &amp; Playable Games</span>
            </SpecCell>
          </SpecStrip>
        </HeroLeft>

        <LiveMiniStage aria-label="Live Top-K Min-Heap retrieval preview">
          <StageTop>
            <div>
              <Eyebrow>Live Preview · O(N log K)</Eyebrow>
              <h2 style={{ fontSize: '1.02rem' }}>Top-3 Candidate Min-Heap Stream</h2>
            </div>
            <MonoTag $tone="emerald">
              Comps: {frame.heapComparisons} vs ~{frame.fullSortComparisonsEstimate} sort
            </MonoTag>
          </StageTop>

          <MiniCanvas>
            <div style={{ fontSize: '0.76rem', color: 'inherit', opacity: 0.8 }}>
              Candidate Score Stream (N=8, K=3):
            </div>
            <StreamBar>
              {DEMO_CANDIDATES.map((cand, idx) => {
                const inHeap = frame.heap.some(h => h.id === cand.id);
                const state =
                  idx === frame.streamIndex
                    ? 'active'
                    : inHeap
                      ? 'kept'
                      : idx < frame.streamIndex
                        ? 'past'
                        : 'pending';
                return (
                  <CandidatePill key={cand.id} $state={state}>
                    <span>{cand.label}</span>
                    <span>{cand.score.toFixed(2)}</span>
                  </CandidatePill>
                );
              })}
            </StreamBar>

            <div style={{ fontSize: '0.76rem', opacity: 0.85, marginTop: '0.2rem' }}>
              Retained Min-Heap Slots (heap[0] = eviction threshold):
            </div>
            <HeapSlotRow>
              {[0, 1, 2].map(slot => {
                const item = frame.heap[slot];
                return (
                  <HeapSlot key={slot}>
                    <small>{slot === 0 ? 'root · min' : `slot[${slot}]`}</small>
                    <strong>{item ? `${item.label} (${item.score.toFixed(3)})` : '—'}</strong>
                  </HeapSlot>
                );
              })}
            </HeapSlotRow>

            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.76rem',
                paddingTop: '0.35rem',
                borderTop: '1px solid rgba(148,163,184,0.2)',
              }}
            >
              {frame.explanation}
            </div>
          </MiniCanvas>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button
              $variant="ghost"
              $size="sm"
              onClick={() => setAutoTick(prev => !prev)}
            >
              {autoTick ? 'Pause preview' : 'Resume preview'}
            </Button>
            <Button $variant="outline" $size="sm" onClick={() => navigate('/retrieval/top-k')}>
              Inspect Full Top-K Lab
              <ArrowRight size={14} />
            </Button>
          </div>
        </LiveMiniStage>
      </HeroGrid>

      <TracksGrid aria-label="Core workbench tracks">
        <TrackCard onClick={() => navigate('/structures')}>
          <IconChip>
            <Database size={18} />
          </IconChip>
          <h3 style={{ fontSize: '1.02rem' }}>Data Structures (8)</h3>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            Arrays, Linked Lists, Stacks, Circular Queues, BSTs, Hash Tables, Binary Heaps, and
            Weighted Graphs with step-level pseudocode sync.
          </p>
          <MonoTag $tone="accent">/structures</MonoTag>
        </TrackCard>

        <TrackCard onClick={() => navigate('/retrieval')}>
          <IconChip>
            <Cpu size={18} />
          </IconChip>
          <h3 style={{ fontSize: '1.02rem' }}>AI Retrieval &amp; Ranking</h3>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            Interactive Top-K Min-Heap selection, Weighted Trie autocomplete, and BM25 Inverted
            Index scoring for search and RAG pipelines.
          </p>
          <MonoTag $tone="emerald">/retrieval</MonoTag>
        </TrackCard>

        <TrackCard onClick={() => navigate('/algorithms')}>
          <IconChip>
            <Activity size={18} />
          </IconChip>
          <h3 style={{ fontSize: '1.02rem' }}>Algorithms &amp; Pathfinding</h3>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            5 Sorting algorithms, 3 Search algorithms, interactive BFS/DFS/Dijkstra/A* grid, and
            4 Dynamic Programming table builders.
          </p>
          <MonoTag $tone="amber">/algorithms</MonoTag>
        </TrackCard>

        <TrackCard onClick={() => navigate('/benchmarks')}>
          <IconChip>
            <Gauge size={18} />
          </IconChip>
          <h3 style={{ fontSize: '1.02rem' }}>Empirical Benchmark Lab</h3>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            Run live timing &amp; comparison-count experiments in-browser across N=50 to N=10,000
            and export CSV/JSON measurements.
          </p>
          <MonoTag $tone="coral">/benchmarks</MonoTag>
        </TrackCard>
      </TracksGrid>

      <PracticeStrip aria-label="Practice and progress tracks">
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={17} />
              <strong>8 Guided Tutorials &amp; Code Atlas</strong>
            </div>
            <MonoTag>{progress.completedTutorials.length}/8 done</MonoTag>
          </div>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            Step-by-step concept checks plus idiomatic Python, TypeScript, C++, and Java
            references.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button $size="sm" onClick={() => navigate('/tutorials')}>
              Start Tutorials
            </Button>
            <Button $size="sm" $variant="outline" onClick={() => navigate('/code-examples')}>
              Code Atlas
            </Button>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Terminal size={17} />
              <strong>10 Sandboxed JS Challenges</strong>
            </div>
            <MonoTag $tone="emerald">
              {Object.keys(progress.solvedChallenges).length}/10 solved
            </MonoTag>
          </div>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            Write and run JavaScript solutions in an isolated Web Worker with a 2000ms loop
            kill-switch.
          </p>
          <div>
            <Button $size="sm" onClick={() => navigate('/challenges')}>
              Open Challenge Runner
            </Button>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Gamepad2 size={17} />
              <strong>4 Playable Mini-Games</strong>
            </div>
            <MonoTag $tone="accent">L{level} · {progress.xp} XP</MonoTag>
          </div>
          <p style={{ fontSize: '0.84rem', opacity: 0.8 }}>
            Tower of Hanoi, Binary Search Hidden Array, Multi-Algo Sorting Race, and Interactive
            BST Builder.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button $size="sm" onClick={() => navigate('/games')}>
              Play Mini-Games
            </Button>
            <Button $size="sm" $variant="outline" onClick={() => navigate('/progress')}>
              Export Progress
            </Button>
          </div>
        </Card>
      </PracticeStrip>
    </div>
  );
};
