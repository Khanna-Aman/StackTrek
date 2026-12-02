import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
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
import { useProgress } from '@/state/ProgressContext';

const PegsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.85rem;
  min-height: 250px;
`;

const PegBtn = styled.button<{ $selected: boolean }>`
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1.5px solid
    ${({ $selected, theme }) => ($selected ? theme.colors.amber : theme.colors.borderStrong)};
  background-color: ${({ $selected, theme }) =>
    $selected ? theme.colors.amberSoft : theme.colors.bg};
  padding: 0.85rem 0.65rem;
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  justify-content: flex-start;
  gap: 0.35rem;
  cursor: pointer;
  position: relative;
  min-height: 220px;
`;

const PegLabel = styled.span`
  position: absolute;
  top: 0.45rem;
  left: 0.6rem;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.72rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Disk = styled.div<{ $size: number; $max: number }>`
  width: ${({ $size, $max }) => 26 + ($size / $max) * 68}%;
  height: 22px;
  border-radius: 5px;
  background-color: ${({ $size }) =>
    ['#22D3EE', '#10B981', '#F59E0B', '#A78BFA', '#F43F5E', '#38BDF8', '#34D399'][
      ($size - 1) % 7
    ]};
  color: #071318;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.72rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
`;

function initPegs(n: number): [number[], number[], number[]] {
  return [Array.from({ length: n }, (_, i) => n - i), [], []];
}

function solveMoves(n: number, from = 0, to = 2, aux = 1, acc: [number, number][] = []): [number, number][] {
  if (n === 0) return acc;
  solveMoves(n - 1, from, aux, to, acc);
  acc.push([from, to]);
  solveMoves(n - 1, aux, to, from, acc);
  return acc;
}

export const TowerOfHanoiGame: React.FC = () => {
  const navigate = useNavigate();
  const { recordGameResult } = useProgress();
  const [disks, setDisks] = useState(4);
  const [pegs, setPegs] = useState<[number[], number[], number[]]>(() => initPegs(4));
  const [selectedPeg, setSelectedPeg] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [status, setStatus] = useState('Click a source peg, then destination peg.');
  const [autoQueue, setAutoQueue] = useState<[number, number][]>([]);

  const optimal = (1 << disks) - 1;
  const won = pegs[2].length === disks;

  const resetGame = (d = disks) => {
    setAutoQueue([]);
    setPegs(initPegs(d));
    setSelectedPeg(null);
    setMoves(0);
    setStatus('Click a source peg, then destination peg.');
  };

  useEffect(() => {
    if (!autoQueue.length) return;
    const t = window.setTimeout(() => {
      const [[from, to], ...rest] = autoQueue;
      setPegs(prev => {
        const next: [number[], number[], number[]] = [[...prev[0]], [...prev[1]], [...prev[2]]];
        const disk = next[from].pop();
        if (disk !== undefined) next[to].push(disk);
        return next;
      });
      setMoves(m => m + 1);
      setAutoQueue(rest);
    }, 240);
    return () => window.clearTimeout(t);
  }, [autoQueue]);

  useEffect(() => {
    if (won && moves > 0 && autoQueue.length === 0) {
      setStatus(`Solved in ${moves} moves (optimal: ${optimal}).`);
      recordGameResult(
        'towerOfHanoi',
        prev => ({
          disks,
          minMoves: prev && prev.disks === disks ? Math.min(prev.minMoves, moves) : moves,
        }),
        45
      );
    }
  }, [won, moves, optimal, disks, autoQueue.length, recordGameResult]);

  const handlePegClick = (idx: number) => {
    if (won || autoQueue.length > 0) return;
    if (selectedPeg === null) {
      if (pegs[idx].length === 0) return;
      setSelectedPeg(idx);
      setStatus(`Selected Peg ${['A', 'B', 'C'][idx]}. Choose destination.`);
      return;
    }
    if (selectedPeg === idx) {
      setSelectedPeg(null);
      setStatus('Selection cleared.');
      return;
    }
    const srcDisk = pegs[selectedPeg][pegs[selectedPeg].length - 1];
    const dstTop = pegs[idx][pegs[idx].length - 1];
    if (dstTop !== undefined && srcDisk > dstTop) {
      setStatus(`Invalid move: disk ${srcDisk} cannot rest on smaller disk ${dstTop}.`);
      setSelectedPeg(null);
      return;
    }
    setPegs(prev => {
      const next: [number[], number[], number[]] = [[...prev[0]], [...prev[1]], [...prev[2]]];
      next[idx].push(next[selectedPeg].pop()!);
      return next;
    });
    setMoves(m => m + 1);
    setSelectedPeg(null);
    setStatus(`Moved disk ${srcDisk} to Peg ${['A', 'B', 'C'][idx]}.`);
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <PageHeader>
        <div>
          <Button $variant="ghost" $size="sm" onClick={() => navigate('/games')} style={{ marginBottom: '0.4rem' }}>
            <ArrowLeft size={14} /> All Games
          </Button>
          <Eyebrow>Recursive State Space · 2^n - 1 Optimal</Eyebrow>
          <PageTitle>Tower of Hanoi</PageTitle>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <MonoTag $tone="accent">Moves: {moves}</MonoTag>
          <MonoTag $tone="emerald">Optimal: {optimal}</MonoTag>
        </div>
      </PageHeader>

      <Card>
        <ControlsRow>
          <label style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            Disks:
            <Select
              value={disks}
              onChange={e => {
                const d = Number(e.target.value);
                setDisks(d);
                resetGame(d);
              }}
              aria-label="Number of disks"
            >
              {[3, 4, 5, 6].map(n => (
                <option key={n} value={n}>
                  {n} disks (opt {Math.pow(2, n) - 1})
                </option>
              ))}
            </Select>
          </label>
          <Button $size="sm" $variant="secondary" onClick={() => resetGame(disks)}>
            <RotateCcw size={14} /> Reset
          </Button>
          <Button
            $size="sm"
            $variant="outline"
            onClick={() => {
              resetGame(disks);
              setAutoQueue(solveMoves(disks));
              setStatus('Running optimal recursive solution...');
            }}
          >
            <Sparkles size={14} /> Auto-Solve
          </Button>
        </ControlsRow>

        <PegsGrid>
          {(['A', 'B', 'C'] as const).map((label, idx) => (
            <PegBtn
              key={label}
              type="button"
              $selected={selectedPeg === idx}
              onClick={() => handlePegClick(idx)}
              aria-label={`Peg ${label} with ${pegs[idx].length} disks`}
            >
              <PegLabel>Peg {label}</PegLabel>
              {pegs[idx].map(d => (
                <Disk key={d} $size={d} $max={disks}>
                  {d}
                </Disk>
              ))}
            </PegBtn>
          ))}
        </PegsGrid>

        <MonoTag $tone={won ? 'emerald' : 'accent'}>{status}</MonoTag>
      </Card>
    </div>
  );
};
