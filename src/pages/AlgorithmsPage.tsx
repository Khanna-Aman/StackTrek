import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowUpDown, Search, GitBranch, Zap, Shuffle } from 'lucide-react';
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
import { DualPathfindingStage } from '@/components/visuals/DualPathfindingStage';
import { useTracePlayback } from '@/hooks/useTracePlayback';
import {
  DPAlgoId,
  GridAlgoId,
  SearchAlgorithmId,
  SortAlgorithmId,
  traceDualGridRace,
  traceFibonacciDP,
  traceGridSearch,
  traceKadaneDP,
  traceKnapsackDP,
  traceLcsDP,
  traceSearch,
  traceSort,
} from '@/engine/algorithms';

type AlgTab = 'sorting' | 'searching' | 'graph' | 'dynamic';

const BarCanvas = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 0.35rem;
  height: 230px;
  padding-top: 1rem;
`;

const Bar = styled.div<{ $heightPct: number; $tone: 'default' | 'compare' | 'swap' | 'pivot' | 'sorted' }>`
  flex: 1;
  max-width: 36px;
  min-width: 16px;
  height: ${({ $heightPct }) => Math.max(12, $heightPct)}%;
  border-radius: 4px 4px 0 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 4px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.68rem;
  font-weight: 700;
  color: ${({ $tone, theme }) =>
    theme.mode === 'light' || $tone === 'swap' ? '#FFFFFF' : '#071318'};
  background-color: ${({ $tone, theme }) => {
    switch ($tone) {
      case 'compare':
        return theme.colors.amber;
      case 'swap':
        return theme.colors.coral;
      case 'pivot':
        return theme.colors.violet;
      case 'sorted':
        return theme.colors.emerald;
      default:
        return theme.colors.accent;
    }
  }};
  transition: height 160ms ease, background-color 140ms ease;
`;

const SearchRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  justify-content: center;
`;

const SearchCell = styled.div<{ $state: 'active' | 'found' | 'eliminated' | 'normal' }>`
  min-width: 50px;
  padding: 0.55rem 0.6rem;
  border-radius: 6px;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.mono};
  border: 1.5px solid
    ${({ $state, theme }) => {
      if ($state === 'found') return theme.colors.emerald;
      if ($state === 'active') return theme.colors.amber;
      return theme.colors.border;
    }};
  background-color: ${({ $state, theme }) => {
    if ($state === 'found') return theme.colors.emeraldSoft;
    if ($state === 'active') return theme.colors.amberSoft;
    return theme.colors.surface;
  }};
  opacity: ${({ $state }) => ($state === 'eliminated' ? 0.32 : 1)};

  small {
    display: block;
    font-size: 0.65rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

const GridBoard = styled.div<{ $cols: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $cols }) => $cols}, 28px);
  gap: 3px;
  justify-content: center;
  max-width: 100%;

  @media (max-width: 480px) {
    width: 100%;
    grid-template-columns: repeat(${({ $cols }) => $cols}, minmax(20px, 1fr));
  }
`;

const GridCellBtn = styled.button<{
  $role: 'start' | 'goal' | 'wall' | 'path' | 'current' | 'frontier' | 'visited' | 'empty';
}>`
  width: 28px;
  height: 28px;

  @media (max-width: 480px) {
    width: 100%;
    height: auto;
    aspect-ratio: 1;
  }
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.65rem;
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
        return theme.colors.surface;
    }
  }};
`;

const DPTable = styled.table`
  border-collapse: collapse;
  margin: 0 auto;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.76rem;

  th, td {
    border: 1px solid ${({ theme }) => theme.colors.border};
    padding: 0.38rem 0.52rem;
    text-align: center;
    min-width: 38px;
  }

  th {
    color: ${({ theme }) => theme.colors.accent};
    background-color: ${({ theme }) => theme.colors.elevated};
  }
`;

const DPCell = styled.td<{ $tone: 'active' | 'highlight' | 'source' | 'none' }>`
  background-color: ${({ $tone, theme }) => {
    switch ($tone) {
      case 'active':
        return theme.colors.amberSoft;
      case 'highlight':
        return theme.colors.emeraldSoft;
      case 'source':
        return theme.colors.accentSoft;
      default:
        return 'transparent';
    }
  }};
  font-weight: ${({ $tone }) => ($tone === 'active' || $tone === 'highlight' ? 700 : 400)};
`;

const DEFAULT_SORT_INPUT = [48, 19, 73, 31, 92, 14, 65, 27, 84, 53, 11, 39];
const GRID_ROWS = 8;
const GRID_COLS = 12;
const GRID_START = { r: 1, c: 1 };
const GRID_GOAL = { r: 6, c: 10 };

export const AlgorithmsPage: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const navigate = useNavigate();

  const activeTab: AlgTab =
    category === 'searching' || category === 'graph' || category === 'dynamic'
      ? category
      : 'sorting';

  // Sorting
  const [sortAlgo, setSortAlgo] = useState<SortAlgorithmId>('quick');
  const [sortInput, setSortInput] = useState<number[]>(DEFAULT_SORT_INPUT);
  const sortTrace = useMemo(() => traceSort(sortInput, sortAlgo), [sortInput, sortAlgo]);
  const sortPlay = useTracePlayback(sortTrace.frames, 360, activeTab === 'sorting');

  // Searching
  const [searchAlgo, setSearchAlgo] = useState<SearchAlgorithmId>('binary');
  const [searchTarget, setSearchTarget] = useState(53);
  const searchTrace = useMemo(
    () => traceSearch([11, 14, 19, 27, 31, 39, 48, 53, 65, 73, 84, 92], searchTarget, searchAlgo),
    [searchTarget, searchAlgo]
  );
  const searchPlay = useTracePlayback(searchTrace.frames, 600, activeTab === 'searching');

  // Graph grid
  const [gridMode, setGridMode] = useState<'race' | GridAlgoId>('race');
  const [walls, setWalls] = useState<Set<string>>(
    () => new Set(['1,5', '2,5', '3,5', '4,5', '5,5', '3,8', '4,8', '5,8', '6,8'])
  );
  const dualRace = useMemo(
    () => traceDualGridRace(GRID_ROWS, GRID_COLS, walls, {}, GRID_START, GRID_GOAL),
    [walls]
  );
  const gridTrace = useMemo(
    () =>
      gridMode === 'race'
        ? dualRace.astar
        : traceGridSearch(GRID_ROWS, GRID_COLS, walls, {}, GRID_START, GRID_GOAL, gridMode),
    [walls, gridMode, dualRace.astar]
  );
  const raceFrames = useMemo(() => {
    const len = Math.max(dualRace.dijkstra.frames.length, dualRace.astar.frames.length);
    return Array.from({ length: len }, (_, i) => i);
  }, [dualRace.dijkstra.frames.length, dualRace.astar.frames.length]);
  const gridPlay = useTracePlayback(
    gridTrace.frames,
    120,
    activeTab === 'graph' && gridMode !== 'race'
  );
  const racePlay = useTracePlayback(
    raceFrames,
    120,
    activeTab === 'graph' && gridMode === 'race'
  );

  // Dynamic programming
  const [dpAlgo, setDpAlgo] = useState<DPAlgoId>('knapsack');
  const [fibN, setFibN] = useState(8);
  const [lcsA, setLcsA] = useState('STACK');
  const [lcsB, setLcsB] = useState('TREK');
  const dpTrace = useMemo(() => {
    switch (dpAlgo) {
      case 'fibonacci':
        return traceFibonacciDP(fibN);
      case 'lcs':
        return traceLcsDP(lcsA || 'A', lcsB || 'A');
      case 'kadane':
        return traceKadaneDP([-2, 1, -3, 4, -1, 2, 1, -5, 4]);
      default:
        return traceKnapsackDP(
          [
            { weight: 1, value: 15 },
            { weight: 3, value: 20 },
            { weight: 4, value: 30 },
          ],
          5
        );
    }
  }, [dpAlgo, fibN, lcsA, lcsB]);
  const dpPlay = useTracePlayback(dpTrace.frames, 340, activeTab === 'dynamic');

  const shuffleSort = () => {
    const next = Array.from({ length: 12 }, () => Math.floor(10 + Math.random() * 88));
    setSortInput(next);
  };

  const toggleWall = (r: number, c: number) => {
    if ((r === GRID_START.r && c === GRID_START.c) || (r === GRID_GOAL.r && c === GRID_GOAL.c)) {
      return;
    }
    const key = `${r},${c}`;
    setWalls(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div>
      <PageHeader>
        <div>
          <Eyebrow>Step-Synchronized Algorithm Execution</Eyebrow>
          <PageTitle>Algorithms &amp; Pathfinding Lab</PageTitle>
          <PageSub>
            Explore sorting invariants, logarithmic search bounds, weighted shortest-path search,
            and DP state transitions.
          </PageSub>
        </div>
      </PageHeader>

      <TabRow role="tablist" aria-label="Algorithm categories">
        <TabBtn
          type="button"
          role="tab"
          aria-selected={activeTab === 'sorting'}
          $active={activeTab === 'sorting'}
          onClick={() => navigate('/algorithms/sorting')}
        >
          <ArrowUpDown size={15} />
          Sorting (5)
        </TabBtn>
        <TabBtn
          type="button"
          role="tab"
          aria-selected={activeTab === 'searching'}
          $active={activeTab === 'searching'}
          onClick={() => navigate('/algorithms/searching')}
        >
          <Search size={15} />
          Searching (3)
        </TabBtn>
        <TabBtn
          type="button"
          role="tab"
          aria-selected={activeTab === 'graph'}
          $active={activeTab === 'graph'}
          onClick={() => navigate('/algorithms/graph')}
        >
          <GitBranch size={15} />
          Graph &amp; Split Race (5)
        </TabBtn>
        <TabBtn
          type="button"
          role="tab"
          aria-selected={activeTab === 'dynamic'}
          $active={activeTab === 'dynamic'}
          onClick={() => navigate('/algorithms/dynamic')}
        >
          <Zap size={15} />
          Dynamic Programming (4)
        </TabBtn>
      </TabRow>

      {activeTab === 'sorting' && (
        <WorkbenchGrid>
          <Card>
            <ControlsRow>
              <Select
                aria-label="Sorting algorithm"
                value={sortAlgo}
                onChange={e => setSortAlgo(e.target.value as SortAlgorithmId)}
              >
                <option value="quick">Quick Sort</option>
                <option value="merge">Merge Sort</option>
                <option value="heap">Heap Sort</option>
                <option value="insertion">Insertion Sort</option>
                <option value="bubble">Bubble Sort</option>
              </Select>
              <Button $variant="secondary" $size="sm" onClick={shuffleSort}>
                <Shuffle size={14} />
                Randomize Array
              </Button>
            </ControlsRow>

            <StageBox>
              <BarCanvas>
                {sortPlay.currentFrame.values.map((v, idx) => {
                  const f = sortPlay.currentFrame;
                  const tone = f.swapping.includes(idx)
                    ? 'swap'
                    : f.pivot === idx
                      ? 'pivot'
                      : f.comparing.includes(idx)
                        ? 'compare'
                        : f.sorted.includes(idx)
                          ? 'sorted'
                          : 'default';
                  return (
                    <Bar key={idx} $heightPct={v} $tone={tone}>
                      {v}
                    </Bar>
                  );
                })}
              </BarCanvas>
            </StageBox>

            <PlaybackControls
              stepIndex={sortPlay.stepIndex}
              totalSteps={sortPlay.totalSteps}
              isPlaying={sortPlay.isPlaying}
              speed={sortPlay.speed}
              onStepBack={sortPlay.stepBack}
              onTogglePlay={sortPlay.togglePlay}
              onStepForward={sortPlay.stepForward}
              onReset={sortPlay.reset}
              onScrub={sortPlay.scrub}
              onSpeedChange={sortPlay.setSpeed}
            />
          </Card>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <TelemetryStrip
              metrics={[
                { label: 'Time', value: sortTrace.timeComplexity, tone: 'emerald' },
                { label: 'Space', value: sortTrace.spaceComplexity, tone: 'accent' },
                { label: 'Comparisons', value: sortPlay.currentFrame.comparisons, tone: 'amber' },
                { label: 'Writes/Swaps', value: sortPlay.currentFrame.swaps, tone: 'coral' },
              ]}
            />
            <PseudocodeTrace
              title={`${sortAlgo.toUpperCase()} SORT`}
              lines={sortTrace.pseudocode}
              activeLine={sortPlay.currentFrame.codeLine}
              explanation={sortPlay.currentFrame.explanation}
              variables={sortPlay.currentFrame.vars}
            />
          </div>
        </WorkbenchGrid>
      )}

      {activeTab === 'searching' && (
        <WorkbenchGrid>
          <Card>
            <ControlsRow>
              <Select
                aria-label="Searching algorithm"
                value={searchAlgo}
                onChange={e => setSearchAlgo(e.target.value as SearchAlgorithmId)}
              >
                <option value="binary">Binary Search</option>
                <option value="jump">Jump Search</option>
                <option value="linear">Linear Search</option>
              </Select>
              <label style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                Target:
                <Input
                  type="number"
                  value={searchTarget}
                  onChange={e => setSearchTarget(Number(e.target.value) || 0)}
                  style={{ width: '76px' }}
                  aria-label="Search target"
                />
              </label>
            </ControlsRow>

            <StageBox>
              <SearchRow>
                {searchPlay.currentFrame.values.map((v, idx) => {
                  const f = searchPlay.currentFrame;
                  const state =
                    f.foundIndex === idx
                      ? 'found'
                      : f.active.includes(idx)
                        ? 'active'
                        : f.eliminated.includes(idx)
                          ? 'eliminated'
                          : 'normal';
                  return (
                    <SearchCell key={idx} $state={state}>
                      <small>[{idx}]</small>
                      <strong>{v}</strong>
                    </SearchCell>
                  );
                })}
              </SearchRow>
            </StageBox>

            <PlaybackControls
              stepIndex={searchPlay.stepIndex}
              totalSteps={searchPlay.totalSteps}
              isPlaying={searchPlay.isPlaying}
              speed={searchPlay.speed}
              onStepBack={searchPlay.stepBack}
              onTogglePlay={searchPlay.togglePlay}
              onStepForward={searchPlay.stepForward}
              onReset={searchPlay.reset}
              onScrub={searchPlay.scrub}
              onSpeedChange={searchPlay.setSpeed}
            />
          </Card>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <TelemetryStrip
              metrics={[
                { label: 'Complexity', value: searchTrace.timeComplexity, tone: 'emerald' },
                { label: 'Comparisons', value: searchPlay.currentFrame.comparisons, tone: 'amber' },
                {
                  label: 'Result',
                  value: searchTrace.foundIndex === -1 ? 'Not Found' : `idx ${searchTrace.foundIndex}`,
                  tone: 'accent',
                },
              ]}
            />
            <PseudocodeTrace
              title={`${searchAlgo.toUpperCase()} SEARCH`}
              lines={searchTrace.pseudocode}
              activeLine={searchPlay.currentFrame.codeLine}
              explanation={searchPlay.currentFrame.explanation}
              variables={searchPlay.currentFrame.vars}
            />
          </div>
        </WorkbenchGrid>
      )}

      {activeTab === 'graph' && (
        <WorkbenchGrid>
          <Card>
            <ControlsRow>
              <Select
                aria-label="Pathfinding algorithm"
                value={gridMode}
                onChange={e => setGridMode(e.target.value as 'race' | GridAlgoId)}
              >
                <option value="race">Split Race: Dijkstra vs A*</option>
                <option value="astar">A* (Manhattan Heuristic)</option>
                <option value="dijkstra">Dijkstra Shortest Path</option>
                <option value="bfs">Breadth-First Search (BFS)</option>
                <option value="dfs">Depth-First Search (DFS)</option>
              </Select>
              <Button $variant="secondary" $size="sm" onClick={() => setWalls(new Set())}>
                Clear Walls
              </Button>
              <MonoTag>Click grid cells to toggle walls</MonoTag>
            </ControlsRow>

            {gridMode === 'race' ? (
              <>
                <DualPathfindingStage
                  rows={GRID_ROWS}
                  cols={GRID_COLS}
                  walls={walls}
                  start={GRID_START}
                  goal={GRID_GOAL}
                  race={dualRace}
                  stepIndex={racePlay.stepIndex}
                  onToggleWall={toggleWall}
                />
                <PlaybackControls
                  stepIndex={racePlay.stepIndex}
                  totalSteps={racePlay.totalSteps}
                  isPlaying={racePlay.isPlaying}
                  speed={racePlay.speed}
                  onStepBack={racePlay.stepBack}
                  onTogglePlay={racePlay.togglePlay}
                  onStepForward={racePlay.stepForward}
                  onReset={racePlay.reset}
                  onScrub={racePlay.scrub}
                  onSpeedChange={racePlay.setSpeed}
                />
              </>
            ) : (
              <>
                <StageBox>
                  <GridBoard $cols={GRID_COLS} role="grid" aria-label="Interactive pathfinding grid">
                    {Array.from({ length: GRID_ROWS }, (_, r) =>
                      Array.from({ length: GRID_COLS }, (_, c) => {
                        const key = `${r},${c}`;
                        const f = gridPlay.currentFrame;
                        const role =
                          r === GRID_START.r && c === GRID_START.c
                            ? 'start'
                            : r === GRID_GOAL.r && c === GRID_GOAL.c
                              ? 'goal'
                              : walls.has(key)
                                ? 'wall'
                                : f.path.includes(key)
                                  ? 'path'
                                  : f.current === key
                                    ? 'current'
                                    : f.frontier.includes(key)
                                      ? 'frontier'
                                      : f.visited.includes(key)
                                        ? 'visited'
                                        : 'empty';
                        return (
                          <GridCellBtn
                            key={key}
                            type="button"
                            $role={role}
                            onClick={() => toggleWall(r, c)}
                            aria-label={`Grid cell row ${r} col ${c} ${role}`}
                          >
                            {role === 'start' ? 'S' : role === 'goal' ? 'G' : ''}
                          </GridCellBtn>
                        );
                      })
                    )}
                  </GridBoard>
                </StageBox>

                <PlaybackControls
                  stepIndex={gridPlay.stepIndex}
                  totalSteps={gridPlay.totalSteps}
                  isPlaying={gridPlay.isPlaying}
                  speed={gridPlay.speed}
                  onStepBack={gridPlay.stepBack}
                  onTogglePlay={gridPlay.togglePlay}
                  onStepForward={gridPlay.stepForward}
                  onReset={gridPlay.reset}
                  onScrub={gridPlay.scrub}
                  onSpeedChange={gridPlay.setSpeed}
                />
              </>
            )}
          </Card>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {gridMode === 'race' ? (
              <>
                <TelemetryStrip
                  metrics={[
                    { label: 'Dijkstra Total', value: dualRace.dijkstraExpanded, tone: 'amber' },
                    { label: 'A* Total', value: dualRace.astarExpanded, tone: 'emerald' },
                    { label: 'A* Savings', value: `${dualRace.expandedSavedPct}%`, tone: 'accent' },
                  ]}
                />
                <PseudocodeTrace
                  title="DIJKSTRA VS A* RACE"
                  lines={dualRace.astar.pseudocode}
                  activeLine={
                    dualRace.astar.frames[
                      Math.min(racePlay.stepIndex, dualRace.astar.frames.length - 1)
                    ]?.codeLine ?? 0
                  }
                  explanation={`Dijkstra ignores goal direction; A* prioritizes f = g + Manhattan(h), expanding ${dualRace.expandedSavedPct}% fewer nodes.`}
                />
              </>
            ) : (
              <>
                <TelemetryStrip
                  metrics={[
                    { label: 'Expanded', value: gridPlay.currentFrame.visited.length, tone: 'accent' },
                    { label: 'Frontier', value: gridPlay.currentFrame.frontier.length, tone: 'amber' },
                    {
                      label: 'Path Hops',
                      value: gridTrace.found ? gridTrace.finalPath.length - 1 : 'Unreachable',
                      tone: 'emerald',
                    },
                  ]}
                />
                <PseudocodeTrace
                  title={`${gridMode.toUpperCase()} GRID`}
                  lines={gridTrace.pseudocode}
                  activeLine={gridPlay.currentFrame.codeLine}
                  explanation={gridPlay.currentFrame.explanation}
                />
              </>
            )}
          </div>
        </WorkbenchGrid>
      )}

      {activeTab === 'dynamic' && (
        <WorkbenchGrid>
          <Card>
            <ControlsRow>
              <Select
                aria-label="Dynamic programming problem"
                value={dpAlgo}
                onChange={e => setDpAlgo(e.target.value as DPAlgoId)}
              >
                <option value="knapsack">0/1 Knapsack (2D Table)</option>
                <option value="lcs">Longest Common Subsequence</option>
                <option value="kadane">Kadane Max Subarray</option>
                <option value="fibonacci">Fibonacci Tabulation</option>
              </Select>
              {dpAlgo === 'fibonacci' && (
                <Input
                  type="number"
                  min={3}
                  max={14}
                  value={fibN}
                  onChange={e => setFibN(Math.max(3, Math.min(14, Number(e.target.value) || 5)))}
                  style={{ width: '68px' }}
                  aria-label="Fibonacci n"
                />
              )}
              {dpAlgo === 'lcs' && (
                <>
                  <Input
                    type="text"
                    maxLength={8}
                    value={lcsA}
                    onChange={e => setLcsA(e.target.value)}
                    style={{ width: '96px' }}
                    aria-label="First string"
                  />
                  <Input
                    type="text"
                    maxLength={8}
                    value={lcsB}
                    onChange={e => setLcsB(e.target.value)}
                    style={{ width: '96px' }}
                    aria-label="Second string"
                  />
                </>
              )}
            </ControlsRow>

            <StageBox>
              <DPTable>
                <thead>
                  <tr>
                    <th>State</th>
                    {dpTrace.colHeaders.map((ch, idx) => (
                      <th key={idx}>{ch}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dpPlay.currentFrame.table.map((row, r) => (
                    <tr key={r}>
                      <th>{dpTrace.rowHeaders[r]}</th>
                      {row.map((cell, c) => {
                        const f = dpPlay.currentFrame;
                        const isActive = f.activeCell?.[0] === r && f.activeCell?.[1] === c;
                        const isSource = f.sourceCells.some(([sr, sc]) => sr === r && sc === c);
                        const isHL = f.highlightCells.some(([hr, hc]) => hr === r && hc === c);
                        const tone = isActive
                          ? 'active'
                          : isHL
                            ? 'highlight'
                            : isSource
                              ? 'source'
                              : 'none';
                        return (
                          <DPCell key={c} $tone={tone}>
                            {cell}
                          </DPCell>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </DPTable>
            </StageBox>

            <PlaybackControls
              stepIndex={dpPlay.stepIndex}
              totalSteps={dpPlay.totalSteps}
              isPlaying={dpPlay.isPlaying}
              speed={dpPlay.speed}
              onStepBack={dpPlay.stepBack}
              onTogglePlay={dpPlay.togglePlay}
              onStepForward={dpPlay.stepForward}
              onReset={dpPlay.reset}
              onScrub={dpPlay.scrub}
              onSpeedChange={dpPlay.setSpeed}
            />
          </Card>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <TelemetryStrip
              metrics={[
                { label: 'Answer', value: String(dpTrace.answer), tone: 'emerald' },
                { label: 'Step', value: `${dpPlay.stepIndex + 1}/${dpPlay.totalSteps}` },
              ]}
            />
            <PseudocodeTrace
              title={`${dpAlgo.toUpperCase()} DP`}
              lines={dpTrace.pseudocode}
              activeLine={dpPlay.currentFrame.codeLine}
              explanation={dpPlay.currentFrame.explanation}
            />
          </div>
        </WorkbenchGrid>
      )}
    </div>
  );
};
