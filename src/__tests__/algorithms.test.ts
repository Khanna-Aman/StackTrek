import { describe, expect, it } from 'vitest';
import {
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

describe('Algorithm Trace Engines', () => {
  const algos: SortAlgorithmId[] = ['bubble', 'insertion', 'merge', 'quick', 'heap'];

  it.each(algos)('%s sort orders arbitrary arrays with duplicates ascending', alg => {
    const input = [42, 7, 19, 7, 99, -3, 15, 0];
    const tr = traceSort(input, alg);
    expect(tr.finalValues).toEqual([-3, 0, 7, 7, 15, 19, 42, 99]);
    expect(tr.frames.length).toBeGreaterThan(0);
  });

  it('Linear, Binary, and Jump Search find present keys and return -1 on miss', () => {
    const arr = [4, 9, 15, 22, 31, 47, 58, 70];
    for (const alg of ['linear', 'binary', 'jump'] as const) {
      expect(traceSearch(arr, 31, alg).foundIndex).toBe(4);
      expect(traceSearch(arr, 99, alg).foundIndex).toBe(-1);
    }
  });

  it('BFS, Dijkstra, and A* find shortest paths around obstacles and handle unreachable goal', () => {
    const walls = new Set(['0,2', '1,2', '2,2']);
    for (const alg of ['bfs', 'dijkstra', 'astar'] as const) {
      const ok = traceGridSearch(4, 5, walls, {}, { r: 0, c: 0 }, { r: 0, c: 4 }, alg);
      expect(ok.found).toBe(true);
      expect(ok.finalPath[0]).toBe('0,0');
      expect(ok.finalPath[ok.finalPath.length - 1]).toBe('0,4');
    }

    const sealed = new Set(['0,1', '1,0', '1,1']);
    const blocked = traceGridSearch(3, 3, sealed, {}, { r: 0, c: 0 }, { r: 2, c: 2 }, 'astar');
    expect(blocked.found).toBe(false);
    expect(blocked.finalPath).toEqual([]);
  });

  it('Dynamic Programming engines produce exact optimal answers', () => {
    expect(traceFibonacciDP(10).answer).toBe(55);
    expect(
      traceKnapsackDP(
        [
          { weight: 1, value: 15 },
          { weight: 3, value: 20 },
          { weight: 4, value: 30 },
        ],
        5
      ).answer
    ).toBe(45);
    expect(traceLcsDP('ABCDGH', 'AEDFHR').answer).toBe('3 ("ADH")');
    expect(traceKadaneDP([-2, 1, -3, 4, -1, 2, 1, -5, 4]).answer).toBe(6);
  });

  it('Dual Grid Race shows A* expands strictly fewer or equal cells than Dijkstra', () => {
    const walls = new Set(['1,4', '2,4', '3,4', '4,4']);
    const race = traceDualGridRace(7, 10, walls, {}, { r: 1, c: 1 }, { r: 5, c: 8 });
    expect(race.dijkstra.found).toBe(true);
    expect(race.astar.found).toBe(true);
    expect(race.astar.finalPath.length).toBe(race.dijkstra.finalPath.length);
    expect(race.astarExpanded).toBeLessThanOrEqual(race.dijkstraExpanded);
  });
});
