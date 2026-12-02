import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  Card,
  ControlsRow,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import { useProgress } from '@/state/ProgressContext';

const TileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(64px, 1fr));
  gap: 0.5rem;
`;

const TileBtn = styled.button<{ $state: 'hidden' | 'low' | 'high' | 'found' }>`
  padding: 0.7rem 0.4rem;
  border-radius: 6px;
  font-family: ${({ theme }) => theme.fonts.mono};
  border: 1.5px solid
    ${({ $state, theme }) => {
      if ($state === 'found') return theme.colors.emerald;
      if ($state === 'low' || $state === 'high') return theme.colors.amber;
      return theme.colors.borderStrong;
    }};
  background-color: ${({ $state, theme }) => {
    if ($state === 'found') return theme.colors.emeraldSoft;
    if ($state === 'low' || $state === 'high') return theme.colors.amberSoft;
    return theme.colors.elevated;
  }};
  cursor: pointer;

  small {
    display: block;
    font-size: 0.65rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
  strong {
    font-size: 0.96rem;
  }
`;

function makeSortedBoard(size = 16) {
  const arr: number[] = [];
  let cur = Math.floor(2 + Math.random() * 6);
  for (let i = 0; i < size; i++) {
    arr.push(cur);
    cur += Math.floor(3 + Math.random() * 9);
  }
  const target = arr[Math.floor(Math.random() * size)];
  return { arr, target };
}

export const HiddenArrayGame: React.FC = () => {
  const navigate = useNavigate();
  const { recordGameResult } = useProgress();
  const [board, setBoard] = useState(() => makeSortedBoard(16));
  const [revealed, setRevealed] = useState<Record<number, number>>({});
  const [probes, setProbes] = useState(0);
  const [foundIdx, setFoundIdx] = useState<number | null>(null);

  const budget = Math.ceil(Math.log2(board.arr.length)) + 1;

  const reset = () => {
    setBoard(makeSortedBoard(16));
    setRevealed({});
    setProbes(0);
    setFoundIdx(null);
  };

  const probeTile = (idx: number) => {
    if (foundIdx !== null || revealed[idx] !== undefined) return;
    const val = board.arr[idx];
    const nextProbes = probes + 1;
    setRevealed(prev => ({ ...prev, [idx]: val }));
    setProbes(nextProbes);
    if (val === board.target) {
      setFoundIdx(idx);
      recordGameResult(
        'hiddenArray',
        prev => ({
          size: board.arr.length,
          minProbes: prev ? Math.min(prev.minProbes, nextProbes) : nextProbes,
        }),
        40
      );
    }
  };

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto' }}>
      <PageHeader>
        <div>
          <Button $variant="ghost" $size="sm" onClick={() => navigate('/games')} style={{ marginBottom: '0.4rem' }}>
            <ArrowLeft size={14} /> All Games
          </Button>
          <Eyebrow>Logarithmic Bisection · Strictly Ascending Hidden Array</Eyebrow>
          <PageTitle>Hidden Array Search</PageTitle>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <MonoTag $tone="accent">Target: {board.target}</MonoTag>
          <MonoTag $tone={probes <= budget ? 'emerald' : 'amber'}>
            Probes: {probes} (Binary target ≤ {budget})
          </MonoTag>
        </div>
      </PageHeader>

      <Card>
        <ControlsRow>
          <Button $size="sm" $variant="secondary" onClick={reset}>
            <RotateCcw size={14} /> New Hidden Array
          </Button>
          <MonoTag>
            {foundIdx !== null
              ? `Found ${board.target} at [${foundIdx}] in ${probes} probes!`
              : 'Click middle elements to bisect the range.'}
          </MonoTag>
        </ControlsRow>

        <TileGrid>
          {board.arr.map((_, idx) => {
            const val = revealed[idx];
            const state =
              foundIdx === idx
                ? 'found'
                : val === undefined
                  ? 'hidden'
                  : val < board.target
                    ? 'low'
                    : 'high';
            return (
              <TileBtn key={idx} type="button" $state={state} onClick={() => probeTile(idx)}>
                <small>[{idx}]</small>
                <strong>
                  {val === undefined
                    ? '?'
                    : val === board.target
                      ? val
                      : val < board.target
                        ? `${val} ↑`
                        : `${val} ↓`}
                </strong>
              </TileBtn>
            );
          })}
        </TileGrid>
      </Card>
    </div>
  );
};
