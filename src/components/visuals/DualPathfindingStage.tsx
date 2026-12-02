import React from 'react';
import styled from 'styled-components';
import { DualGridRaceResult, GridFrame, GridPoint } from '@/engine/algorithms';
import { MonoTag } from '@/components/workbench/WorkbenchStyles';

interface DualPathfindingStageProps {
  rows: number;
  cols: number;
  walls: Set<string>;
  start: GridPoint;
  goal: GridPoint;
  race: DualGridRaceResult;
  stepIndex: number;
  onToggleWall: (r: number, c: number) => void;
}

const Split = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;

  @media (max-width: 780px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Pane = styled.div`
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
  padding: 0.65rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const PaneTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.35rem;
`;

const MiniGrid = styled.div<{ $cols: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $cols }) => $cols}, minmax(0, 1fr));
  gap: 2px;
`;

const Cell = styled.button<{
  $role: 'start' | 'goal' | 'wall' | 'path' | 'current' | 'frontier' | 'visited' | 'empty';
}>`
  aspect-ratio: 1;
  width: 100%;
  min-height: 18px;
  border-radius: 3px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.62rem;
  font-weight: 700;
  cursor: pointer;
  color: ${({ $role, theme }) =>
    $role === 'start' || $role === 'goal' || $role === 'path' || $role === 'current'
      ? theme.mode === 'light'
        ? '#FFFFFF'
        : '#071318'
      : 'inherit'};
  background-color: ${({ $role, theme }) => {
    switch ($role) {
      case 'start':
        return theme.colors.accent;
      case 'goal':
        return theme.colors.emerald;
      case 'wall':
        return theme.colors.borderStrong;
      case 'path':
        return theme.colors.emerald;
      case 'current':
        return theme.colors.amber;
      case 'frontier':
        return theme.colors.amberSoft;
      case 'visited':
        return theme.colors.accentSoft;
      default:
        return theme.colors.bg;
    }
  }};
`;

export const DualPathfindingStage: React.FC<DualPathfindingStageProps> = ({
  rows,
  cols,
  walls,
  start,
  goal,
  race,
  stepIndex,
  onToggleWall,
}) => {
  const dFrame: GridFrame =
    race.dijkstra.frames[Math.min(stepIndex, Math.max(0, race.dijkstra.frames.length - 1))];
  const aFrame: GridFrame =
    race.astar.frames[Math.min(stepIndex, Math.max(0, race.astar.frames.length - 1))];

  const renderGrid = (frame: GridFrame | undefined, label: string) => (
    <MiniGrid $cols={cols} role="grid" aria-label={label}>
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const key = `${r},${c}`;
          const role =
            r === start.r && c === start.c
              ? 'start'
              : r === goal.r && c === goal.c
                ? 'goal'
                : walls.has(key)
                  ? 'wall'
                  : frame?.path.includes(key)
                    ? 'path'
                    : frame?.current === key
                      ? 'current'
                      : frame?.frontier.includes(key)
                        ? 'frontier'
                        : frame?.visited.includes(key)
                          ? 'visited'
                          : 'empty';
          return (
            <Cell
              key={key}
              type="button"
              $role={role}
              onClick={() => onToggleWall(r, c)}
              aria-label={`${label} cell ${r},${c}`}
            >
              {role === 'start' ? 'S' : role === 'goal' ? 'G' : ''}
            </Cell>
          );
        })
      )}
    </MiniGrid>
  );

  return (
    <Split>
      <Pane>
        <PaneTop>
          <strong style={{ fontSize: '0.84rem' }}>Dijkstra (Uninformed g)</strong>
          <MonoTag $tone="amber">
            expanded: {dFrame?.visited.length ?? 0} · step{' '}
            {Math.min(stepIndex + 1, race.dijkstra.frames.length)}/{race.dijkstra.frames.length}
          </MonoTag>
        </PaneTop>
        {renderGrid(dFrame, 'Dijkstra Grid')}
      </Pane>

      <Pane>
        <PaneTop>
          <strong style={{ fontSize: '0.84rem' }}>A* (g + Manhattan h)</strong>
          <MonoTag $tone="emerald">
            expanded: {aFrame?.visited.length ?? 0} · {race.expandedSavedPct}% fewer
          </MonoTag>
        </PaneTop>
        {renderGrid(aFrame, 'A* Grid')}
      </Pane>
    </Split>
  );
};
