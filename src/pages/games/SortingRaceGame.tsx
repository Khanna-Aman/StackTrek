import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Play, RotateCcw } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  Card,
  ControlsRow,
  Select,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import { SortAlgorithmId, traceSort } from '@/engine/algorithms';
import { useProgress } from '@/state/ProgressContext';

const Lanes = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;

  @media (max-width: 780px) {
    grid-template-columns: 1fr;
  }
`;

const LaneCard = styled(Card)<{ $winner: boolean }>`
  border-color: ${({ $winner, theme }) =>
    $winner ? theme.colors.emerald : theme.colors.border};
`;

const MiniBars = styled.div`
  height: 92px;
  display: flex;
  align-items: flex-end;
  gap: 3px;
`;

const MiniBar = styled.div<{ $h: number; $done: boolean }>`
  flex: 1;
  height: ${({ $h }) => Math.max(10, $h)}%;
  border-radius: 3px 3px 0 0;
  background-color: ${({ $done, theme }) =>
    $done ? theme.colors.emerald : theme.colors.accent};
`;

const RACERS: { id: SortAlgorithmId; label: string }[] = [
  { id: 'quick', label: 'Quick Sort' },
  { id: 'merge', label: 'Merge Sort' },
  { id: 'heap', label: 'Heap Sort' },
  { id: 'insertion', label: 'Insertion Sort' },
];

type InputShape = 'random' | 'nearly-sorted' | 'reversed';

function buildInput(shape: InputShape): number[] {
  if (shape === 'reversed') {
    return Array.from({ length: 18 }, (_, i) => 95 - i * 4);
  }
  if (shape === 'nearly-sorted') {
    const arr = Array.from({ length: 18 }, (_, i) => 12 + i * 4);
    [arr[3], arr[4]] = [arr[4], arr[3]];
    [arr[11], arr[13]] = [arr[13], arr[11]];
    return arr;
  }
  return Array.from({ length: 18 }, () => Math.floor(12 + Math.random() * 82));
}

export const SortingRaceGame: React.FC = () => {
  const navigate = useNavigate();
  const { recordGameResult } = useProgress();

  const [shape, setShape] = useState<InputShape>('random');
  const [input, setInput] = useState<number[]>(() => buildInput('random'));
  const [prediction, setPrediction] = useState<SortAlgorithmId>('quick');
  const [tick, setTick] = useState(0);
  const [racing, setRacing] = useState(false);

  const traces = useMemo(
    () =>
      RACERS.map(r => ({
        ...r,
        trace: traceSort(input, r.id),
      })),
    [input]
  );

  const maxSteps = Math.max(...traces.map(t => t.trace.frames.length));
  const finished = tick >= maxSteps - 1;

  const winner = useMemo(() => {
    return [...traces].sort(
      (a, b) =>
        a.trace.frames[a.trace.frames.length - 1].comparisons -
        b.trace.frames[b.trace.frames.length - 1].comparisons
    )[0];
  }, [traces]);

  useEffect(() => {
    if (!racing) return;
    const id = window.setInterval(() => {
      setTick(prev => {
        if (prev + 1 >= maxSteps - 1) {
          setRacing(false);
          const wonPred = winner.id === prediction;
          recordGameResult(
            'sortingRace',
            p => ({
              wins: (p?.wins ?? 0) + (wonPred ? 1 : 0),
              races: (p?.races ?? 0) + 1,
            }),
            wonPred ? 50 : 20
          );
          return maxSteps - 1;
        }
        return prev + 1;
      });
    }, 55);
    return () => window.clearInterval(id);
  }, [racing, maxSteps, winner.id, prediction, recordGameResult]);

  const resetRace = (nextShape = shape) => {
    setRacing(false);
    setTick(0);
    setInput(buildInput(nextShape));
  };

  return (
    <div style={{ maxWidth: '980px', margin: '0 auto' }}>
      <PageHeader>
        <div>
          <Button $variant="ghost" $size="sm" onClick={() => navigate('/games')} style={{ marginBottom: '0.4rem' }}>
            <ArrowLeft size={14} /> All Games
          </Button>
          <Eyebrow>Distribution-Aware Sorting Race</Eyebrow>
          <PageTitle>Sorting Algorithm Race</PageTitle>
        </div>
        {finished && (
          <MonoTag $tone={winner.id === prediction ? 'emerald' : 'amber'}>
            Fewest comparisons: {winner.label} (
            {winner.id === prediction ? 'Prediction hit!' : 'Review input bias'})
          </MonoTag>
        )}
      </PageHeader>

      <Card style={{ marginBottom: '1rem' }}>
        <ControlsRow>
          <label style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            Input Distribution:
            <Select
              value={shape}
              onChange={e => {
                const s = e.target.value as InputShape;
                setShape(s);
                resetRace(s);
              }}
              aria-label="Input distribution"
            >
              <option value="random">Random Permutation</option>
              <option value="nearly-sorted">Nearly Sorted (Adaptive test)</option>
              <option value="reversed">Strictly Reversed</option>
            </Select>
          </label>

          <label style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            Predict Winner:
            <Select
              value={prediction}
              onChange={e => setPrediction(e.target.value as SortAlgorithmId)}
              disabled={racing}
              aria-label="Predict winning algorithm"
            >
              {RACERS.map(r => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </Select>
          </label>

          <Button
            $size="sm"
            onClick={() => {
              setTick(0);
              setRacing(true);
            }}
            disabled={racing}
          >
            <Play size={14} /> Start Race
          </Button>

          <Button $size="sm" $variant="secondary" onClick={() => resetRace(shape)}>
            <RotateCcw size={14} /> New Input
          </Button>
        </ControlsRow>
      </Card>

      <Lanes>
        {traces.map(r => {
          const frameIdx = Math.min(tick, r.trace.frames.length - 1);
          const frame = r.trace.frames[frameIdx];
          const done = frameIdx >= r.trace.frames.length - 1;
          return (
            <LaneCard key={r.id} $winner={finished && winner.id === r.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{r.label}</strong>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <MonoTag $tone="amber">comps: {frame.comparisons}</MonoTag>
                  <MonoTag $tone={done ? 'emerald' : 'accent'}>
                    {done ? 'DONE' : `step ${frameIdx + 1}/${r.trace.frames.length}`}
                  </MonoTag>
                </div>
              </div>
              <MiniBars>
                {frame.values.map((v, i) => (
                  <MiniBar key={i} $h={v} $done={done} />
                ))}
              </MiniBars>
            </LaneCard>
          );
        })}
      </Lanes>
    </div>
  );
};
