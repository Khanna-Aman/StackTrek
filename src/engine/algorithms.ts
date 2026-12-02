export type SortAlgorithmId = 'bubble' | 'insertion' | 'merge' | 'quick' | 'heap';

export interface SortFrame {
  values: number[];
  comparing: number[];
  swapping: number[];
  pivot: number | null;
  sorted: number[];
  comparisons: number;
  swaps: number;
  codeLine: number;
  explanation: string;
  vars?: Record<string, string | number>;
}

export interface SortTrace {
  frames: SortFrame[];
  pseudocode: string[];
  timeComplexity: string;
  spaceComplexity: string;
  finalValues: number[];
}

export function traceSort(input: number[], algorithm: SortAlgorithmId): SortTrace {
  const arr = [...input];
  const frames: SortFrame[] = [];
  let comparisons = 0;
  let swaps = 0;
  const sortedSet = new Set<number>();

  const push = (
    codeLine: number,
    explanation: string,
    opts: Partial<Omit<SortFrame, 'values' | 'comparisons' | 'swaps' | 'codeLine' | 'explanation'>> = {}
  ) => {
    frames.push({
      values: [...arr],
      comparing: opts.comparing ?? [],
      swapping: opts.swapping ?? [],
      pivot: opts.pivot ?? null,
      sorted: opts.sorted ?? Array.from(sortedSet),
      comparisons,
      swaps,
      codeLine,
      explanation,
      vars: opts.vars,
    });
  };

  if (algorithm === 'bubble') {
    const pseudocode = [
      'for i = 0 to n - 2:',
      '    for j = 0 to n - i - 2:',
      '        if arr[j] > arr[j + 1]:',
      '            swap(arr[j], arr[j + 1])',
      'mark remaining sorted',
    ];
    for (let i = 0; i < arr.length - 1; i++) {
      let swapped = false;
      for (let j = 0; j < arr.length - i - 1; j++) {
        comparisons++;
        push(2, `Compare arr[${j}]=${arr[j]} and arr[${j + 1}]=${arr[j + 1]}.`, {
          comparing: [j, j + 1],
          vars: { i, j },
        });
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps++;
          swapped = true;
          push(3, `Swap arr[${j}] and arr[${j + 1}].`, {
            swapping: [j, j + 1],
            vars: { i, j },
          });
        }
      }
      sortedSet.add(arr.length - 1 - i);
      if (!swapped) {
        for (let k = 0; k < arr.length; k++) sortedSet.add(k);
        break;
      }
    }
    if (arr.length > 0) sortedSet.add(0);
    push(4, 'Array fully sorted.', { sorted: arr.map((_, i) => i) });
    return { frames, pseudocode, timeComplexity: 'O(n²)', spaceComplexity: 'O(1)', finalValues: arr };
  }

  if (algorithm === 'insertion') {
    const pseudocode = [
      'for i = 1 to n - 1:',
      '    key = arr[i]; j = i - 1',
      '    while j >= 0 and arr[j] > key:',
      '        arr[j + 1] = arr[j]; j--',
      '    arr[j + 1] = key',
    ];
    if (arr.length > 0) sortedSet.add(0);
    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      push(1, `Pick key=${key} at index ${i}.`, { comparing: [i], vars: { i, key } });
      while (j >= 0) {
        comparisons++;
        push(2, `Compare arr[${j}]=${arr[j]} > key=${key}?`, {
          comparing: [j, j + 1],
          vars: { j, key },
        });
        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          swaps++;
          push(3, `Shift arr[${j}]=${arr[j]} right to index ${j + 1}.`, {
            swapping: [j, j + 1],
            vars: { j, key },
          });
          j--;
        } else {
          break;
        }
      }
      arr[j + 1] = key;
      sortedSet.add(i);
      push(4, `Insert key=${key} at index ${j + 1}.`, {
        swapping: [j + 1],
        vars: { insertedAt: j + 1, key },
      });
    }
    push(4, 'Insertion Sort complete.', { sorted: arr.map((_, i) => i) });
    return { frames, pseudocode, timeComplexity: 'O(n²)', spaceComplexity: 'O(1)', finalValues: arr };
  }

  if (algorithm === 'merge') {
    const pseudocode = [
      'mergeSort(arr, l, r):',
      '    mid = (l + r) >> 1',
      '    mergeSort(l..mid); mergeSort(mid+1..r)',
      '    merge two sorted halves comparing heads',
      '    copy remaining elements back',
    ];
    const mergeSort = (l: number, r: number) => {
      if (l >= r) return;
      const mid = Math.floor((l + r) / 2);
      push(1, `Split range [${l}..${r}] at mid=${mid}.`, {
        pivot: mid,
        vars: { l, mid, r },
      });
      mergeSort(l, mid);
      mergeSort(mid + 1, r);

      const left = arr.slice(l, mid + 1);
      const right = arr.slice(mid + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        comparisons++;
        push(3, `Merge compare ${left[i]} vs ${right[j]} for slot ${k}.`, {
          comparing: [l + i, mid + 1 + j],
          vars: { k, leftVal: left[i], rightVal: right[j] },
        });
        if (left[i] <= right[j]) {
          arr[k] = left[i++];
        } else {
          arr[k] = right[j++];
        }
        swaps++;
        push(4, `Write ${arr[k]} into arr[${k}].`, { swapping: [k], vars: { k } });
        k++;
      }
      while (i < left.length) {
        arr[k] = left[i++];
        swaps++;
        push(4, `Copy remaining left element ${arr[k]} -> arr[${k}].`, { swapping: [k] });
        k++;
      }
      while (j < right.length) {
        arr[k] = right[j++];
        swaps++;
        push(4, `Copy remaining right element ${arr[k]} -> arr[${k}].`, { swapping: [k] });
        k++;
      }
    };
    mergeSort(0, arr.length - 1);
    push(4, 'Merge Sort complete.', { sorted: arr.map((_, i) => i) });
    return {
      frames,
      pseudocode,
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      finalValues: arr,
    };
  }

  if (algorithm === 'quick') {
    const pseudocode = [
      'partition(l, r): pivot = arr[r]',
      '    i = l',
      '    for j = l to r - 1:',
      '        if arr[j] <= pivot: swap(i++, j)',
      '    swap(i, r); recurse left & right',
    ];
    const quick = (l: number, r: number) => {
      if (l > r) return;
      if (l === r) {
        sortedSet.add(l);
        return;
      }
      const pivotVal = arr[r];
      let i = l;
      push(0, `Partition [${l}..${r}] with pivot arr[${r}]=${pivotVal}.`, {
        pivot: r,
        vars: { l, r, pivot: pivotVal },
      });
      for (let j = l; j < r; j++) {
        comparisons++;
        push(3, `Compare arr[${j}]=${arr[j]} <= pivot ${pivotVal}?`, {
          comparing: [j, r],
          pivot: r,
          vars: { i, j, pivot: pivotVal },
        });
        if (arr[j] <= pivotVal) {
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            swaps++;
            push(3, `Swap arr[${i}] and arr[${j}].`, {
              swapping: [i, j],
              pivot: r,
              vars: { i, j },
            });
          }
          i++;
        }
      }
      if (i !== r) {
        [arr[i], arr[r]] = [arr[r], arr[i]];
        swaps++;
      }
      sortedSet.add(i);
      push(4, `Pivot ${pivotVal} settled at final index ${i}.`, {
        swapping: [i],
        pivot: i,
        vars: { pivotIndex: i },
      });
      quick(l, i - 1);
      quick(i + 1, r);
    };
    quick(0, arr.length - 1);
    push(4, 'Quick Sort complete.', { sorted: arr.map((_, i) => i) });
    return {
      frames,
      pseudocode,
      timeComplexity: 'O(n log n) avg',
      spaceComplexity: 'O(log n)',
      finalValues: arr,
    };
  }

  // heap sort
  const pseudocode = [
    'build_max_heap(arr)',
    'for end = n - 1 down to 1:',
    '    swap(arr[0], arr[end])',
    '    sift_down(0, end)',
    'return sorted array',
  ];
  const siftDown = (start: number, size: number) => {
    let i = start;
    while (2 * i + 1 < size) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let largest = l;
      if (r < size) {
        comparisons++;
        if (arr[r] > arr[l]) largest = r;
      }
      comparisons++;
      push(3, `Heap sift: compare arr[${i}]=${arr[i]} vs child[${largest}]=${arr[largest]}.`, {
        comparing: [i, largest],
        vars: { i, largest, heapSize: size },
      });
      if (arr[largest] > arr[i]) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        swaps++;
        push(3, `Swap parent ${i} with larger child ${largest}.`, {
          swapping: [i, largest],
          vars: { i, largest },
        });
        i = largest;
      } else {
        break;
      }
    }
  };
  for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i--) {
    siftDown(i, arr.length);
  }
  push(0, 'Max-Heap built in O(n).', { vars: { maxRoot: arr[0] ?? 0 } });
  for (let end = arr.length - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    swaps++;
    sortedSet.add(end);
    push(2, `Move max root ${arr[end]} to sorted slot ${end}.`, {
      swapping: [0, end],
      vars: { end },
    });
    siftDown(0, end);
  }
  if (arr.length > 0) sortedSet.add(0);
  push(4, 'Heap Sort complete.', { sorted: arr.map((_, i) => i) });
  return { frames, pseudocode, timeComplexity: 'O(n log n)', spaceComplexity: 'O(1)', finalValues: arr };
}

// Searching
export type SearchAlgorithmId = 'linear' | 'binary' | 'jump';

export interface SearchFrame {
  values: number[];
  active: number[];
  eliminated: number[];
  foundIndex: number | null;
  comparisons: number;
  codeLine: number;
  explanation: string;
  vars?: Record<string, string | number>;
}

export interface SearchTrace {
  frames: SearchFrame[];
  pseudocode: string[];
  foundIndex: number;
  timeComplexity: string;
}

export function traceSearch(
  rawValues: number[],
  target: number,
  algorithm: SearchAlgorithmId
): SearchTrace {
  const values = algorithm === 'linear' ? [...rawValues] : [...rawValues].sort((a, b) => a - b);
  const frames: SearchFrame[] = [];
  let comparisons = 0;

  if (algorithm === 'linear') {
    const pseudocode = [
      'for i = 0 to n - 1:',
      '    if arr[i] == target: return i',
      'return -1',
    ];
    const eliminated: number[] = [];
    for (let i = 0; i < values.length; i++) {
      comparisons++;
      if (values[i] === target) {
        frames.push({
          values,
          active: [i],
          eliminated: [...eliminated],
          foundIndex: i,
          comparisons,
          codeLine: 1,
          explanation: `Found target ${target} at index ${i}.`,
          vars: { i, target },
        });
        return { frames, pseudocode, foundIndex: i, timeComplexity: 'O(n)' };
      }
      frames.push({
        values,
        active: [i],
        eliminated: [...eliminated],
        foundIndex: null,
        comparisons,
        codeLine: 1,
        explanation: `arr[${i}]=${values[i]} != ${target}.`,
        vars: { i, val: values[i] },
      });
      eliminated.push(i);
    }
    frames.push({
      values,
      active: [],
      eliminated,
      foundIndex: null,
      comparisons,
      codeLine: 2,
      explanation: `Target ${target} not found.`,
      vars: { result: -1 },
    });
    return { frames, pseudocode, foundIndex: -1, timeComplexity: 'O(n)' };
  }

  if (algorithm === 'binary') {
    const pseudocode = [
      'low = 0, high = n - 1',
      'while low <= high:',
      '    mid = (low + high) >> 1',
      '    if arr[mid] == target: return mid',
      '    if arr[mid] < target: low = mid + 1 else high = mid - 1',
      'return -1',
    ];
    let low = 0;
    let high = values.length - 1;
    const eliminatedSet = new Set<number>();
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      comparisons++;
      if (values[mid] === target) {
        frames.push({
          values,
          active: [mid],
          eliminated: Array.from(eliminatedSet),
          foundIndex: mid,
          comparisons,
          codeLine: 3,
          explanation: `Binary Search hit: arr[${mid}] == ${target}.`,
          vars: { low, mid, high },
        });
        return { frames, pseudocode, foundIndex: mid, timeComplexity: 'O(log n)' };
      }
      frames.push({
        values,
        active: [low, mid, high],
        eliminated: Array.from(eliminatedSet),
        foundIndex: null,
        comparisons,
        codeLine: 4,
        explanation: `arr[${mid}]=${values[mid]} ${values[mid] < target ? '<' : '>'} ${target} -> discard half.`,
        vars: { low, mid, high, midVal: values[mid] },
      });
      if (values[mid] < target) {
        for (let k = low; k <= mid; k++) eliminatedSet.add(k);
        low = mid + 1;
      } else {
        for (let k = mid; k <= high; k++) eliminatedSet.add(k);
        high = mid - 1;
      }
    }
    frames.push({
      values,
      active: [],
      eliminated: Array.from(eliminatedSet),
      foundIndex: null,
      comparisons,
      codeLine: 5,
      explanation: `Search range exhausted; ${target} not in array.`,
      vars: { result: -1 },
    });
    return { frames, pseudocode, foundIndex: -1, timeComplexity: 'O(log n)' };
  }

  // jump search
  const pseudocode = [
    'step = floor(sqrt(n)); prev = 0',
    'while arr[min(step, n) - 1] < target:',
    '    prev = step; step += floor(sqrt(n))',
    'linear scan arr[prev..min(step, n)]',
    'return index or -1',
  ];
  const n = values.length;
  const block = Math.max(1, Math.floor(Math.sqrt(n)));
  let prev = 0;
  let step = block;
  const eliminatedSet = new Set<number>();
  while (prev < n && values[Math.min(step, n) - 1] < target) {
    const probeIdx = Math.min(step, n) - 1;
    comparisons++;
    frames.push({
      values,
      active: [probeIdx],
      eliminated: Array.from(eliminatedSet),
      foundIndex: null,
      comparisons,
      codeLine: 1,
      explanation: `Block end arr[${probeIdx}]=${values[probeIdx]} < ${target}: jump forward.`,
      vars: { prev, step, blockEnd: probeIdx },
    });
    for (let k = prev; k <= probeIdx; k++) eliminatedSet.add(k);
    prev = step;
    step += block;
    if (prev >= n) {
      frames.push({
        values,
        active: [],
        eliminated: Array.from(eliminatedSet),
        foundIndex: null,
        comparisons,
        codeLine: 4,
        explanation: `${target} exceeds max array element.`,
        vars: { result: -1 },
      });
      return { frames, pseudocode, foundIndex: -1, timeComplexity: 'O(√n)' };
    }
  }
  for (let i = prev; i < Math.min(step, n); i++) {
    comparisons++;
    if (values[i] === target) {
      frames.push({
        values,
        active: [i],
        eliminated: Array.from(eliminatedSet),
        foundIndex: i,
        comparisons,
        codeLine: 3,
        explanation: `Linear scan within block found ${target} at index ${i}.`,
        vars: { i, target },
      });
      return { frames, pseudocode, foundIndex: i, timeComplexity: 'O(√n)' };
    }
    frames.push({
      values,
      active: [i],
      eliminated: Array.from(eliminatedSet),
      foundIndex: null,
      comparisons,
      codeLine: 3,
      explanation: `Block scan arr[${i}]=${values[i]} != ${target}.`,
      vars: { i, val: values[i] },
    });
    eliminatedSet.add(i);
  }
  frames.push({
    values,
    active: [],
    eliminated: Array.from(eliminatedSet),
    foundIndex: null,
    comparisons,
    codeLine: 4,
    explanation: `Target ${target} not found.`,
    vars: { result: -1 },
  });
  return { frames, pseudocode, foundIndex: -1, timeComplexity: 'O(√n)' };
}

// Grid Pathfinding (BFS, DFS, Dijkstra, A*)
export type GridAlgoId = 'bfs' | 'dfs' | 'dijkstra' | 'astar';

export interface GridPoint {
  r: number;
  c: number;
}

export interface GridFrame {
  visited: string[];
  frontier: string[];
  current: string | null;
  path: string[];
  distances: Record<string, number>;
  codeLine: number;
  explanation: string;
}

export interface GridTraceResult {
  frames: GridFrame[];
  finalPath: string[];
  pseudocode: string[];
  found: boolean;
}

const ptKey = (r: number, c: number) => `${r},${c}`;

export function traceGridSearch(
  rows: number,
  cols: number,
  walls: Set<string>,
  weights: Record<string, number>,
  start: GridPoint,
  goal: GridPoint,
  algorithm: GridAlgoId
): GridTraceResult {
  const pseudocode =
    algorithm === 'astar'
      ? [
          'open = [(h(start), start)]; g[start] = 0',
          'while open: u = pop_min_f(open)',
          '    if u == goal: return reconstruct_path()',
          '    for v in neighbors(u):',
          '        if g[u] + w(v) < g[v]: update g, f=g+h',
        ]
      : algorithm === 'dijkstra'
        ? [
            'pq = [(0, start)]; dist[start] = 0',
            'while pq: (d, u) = pop_min(pq)',
            '    if u == goal: return reconstruct_path()',
            '    for v in neighbors(u):',
            '        if d + w(v) < dist[v]: relax edge',
          ]
        : [
            `frontier = [start] (${algorithm === 'bfs' ? 'FIFO queue' : 'LIFO stack'})`,
            'while frontier:',
            `    u = ${algorithm === 'bfs' ? 'pop_front' : 'pop_back'}(frontier)`,
            '    if u == goal: return reconstruct_path()',
            '    push unvisited neighbors(u)',
          ];

  const startKey = ptKey(start.r, start.c);
  const goalKey = ptKey(goal.r, goal.c);
  const visited = new Set<string>();
  const parent = new Map<string, string>();
  const dist: Record<string, number> = { [startKey]: 0 };
  const frames: GridFrame[] = [];

  const dirs = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1],
  ];

  const heuristic = (r: number, c: number) => Math.abs(r - goal.r) + Math.abs(c - goal.c);

  const reconstruct = (): string[] => {
    const path: string[] = [];
    let cur: string | undefined = goalKey;
    while (cur) {
      path.unshift(cur);
      if (cur === startKey) break;
      cur = parent.get(cur);
    }
    return path[0] === startKey ? path : [];
  };

  if (algorithm === 'bfs' || algorithm === 'dfs') {
    const frontier: GridPoint[] = [start];
    const inFrontier = new Set<string>([startKey]);
    visited.add(startKey);

    while (frontier.length > 0) {
      const u = algorithm === 'bfs' ? frontier.shift()! : frontier.pop()!;
      const uKey = ptKey(u.r, u.c);
      inFrontier.delete(uKey);
      visited.add(uKey);

      if (uKey === goalKey) {
        const finalPath = reconstruct();
        frames.push({
          visited: Array.from(visited),
          frontier: Array.from(inFrontier),
          current: uKey,
          path: finalPath,
          distances: { ...dist },
          codeLine: 3,
          explanation: `Reached goal (${goal.r},${goal.c})! Path length: ${finalPath.length - 1} steps.`,
        });
        return { frames, finalPath, pseudocode, found: true };
      }

      for (const [dr, dc] of dirs) {
        const nr = u.r + dr;
        const nc = u.c + dc;
        const nKey = ptKey(nr, nc);
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (walls.has(nKey) || visited.has(nKey)) continue;
        visited.add(nKey);
        parent.set(nKey, uKey);
        dist[nKey] = (dist[uKey] ?? 0) + 1;
        frontier.push({ r: nr, c: nc });
        inFrontier.add(nKey);
      }

      frames.push({
        visited: Array.from(visited),
        frontier: Array.from(inFrontier),
        current: uKey,
        path: [],
        distances: { ...dist },
        codeLine: 4,
        explanation: `${algorithm.toUpperCase()} expanded (${u.r},${u.c}) · visited=${visited.size}.`,
      });
    }

    return { frames, finalPath: [], pseudocode, found: false };
  }

  // Dijkstra / A*
  const open: { r: number; c: number; key: string; priority: number }[] = [
    {
      r: start.r,
      c: start.c,
      key: startKey,
      priority: algorithm === 'astar' ? heuristic(start.r, start.c) : 0,
    },
  ];

  while (open.length > 0) {
    open.sort((a, b) => a.priority - b.priority);
    const u = open.shift()!;
    if (visited.has(u.key)) continue;
    visited.add(u.key);

    if (u.key === goalKey) {
      const finalPath = reconstruct();
      frames.push({
        visited: Array.from(visited),
        frontier: open.map(o => o.key),
        current: u.key,
        path: finalPath,
        distances: { ...dist },
        codeLine: 2,
        explanation: `${algorithm === 'astar' ? 'A*' : 'Dijkstra'} reached goal! Total cost=${dist[goalKey]}.`,
      });
      return { frames, finalPath, pseudocode, found: true };
    }

    for (const [dr, dc] of dirs) {
      const nr = u.r + dr;
      const nc = u.c + dc;
      const nKey = ptKey(nr, nc);
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || walls.has(nKey)) continue;
      const stepWeight = weights[nKey] ?? 1;
      const cand = (dist[u.key] ?? Infinity) + stepWeight;
      if (cand < (dist[nKey] ?? Infinity)) {
        dist[nKey] = cand;
        parent.set(nKey, u.key);
        const f = algorithm === 'astar' ? cand + heuristic(nr, nc) : cand;
        open.push({ r: nr, c: nc, key: nKey, priority: f });
      }
    }

    frames.push({
      visited: Array.from(visited),
      frontier: open.map(o => o.key),
      current: u.key,
      path: [],
      distances: { ...dist },
      codeLine: 4,
      explanation: `Expanded (${u.r},${u.c}) g=${dist[u.key]} · visited=${visited.size}.`,
    });
  }

  return { frames, finalPath: [], pseudocode, found: false };
}

// Dynamic Programming
export type DPAlgoId = 'fibonacci' | 'knapsack' | 'lcs' | 'kadane';

export interface DPFrame {
  table: (number | string)[][];
  activeCell: [number, number] | null;
  sourceCells: [number, number][];
  highlightCells: [number, number][];
  explanation: string;
  codeLine: number;
  answer: string | number;
}

export interface DPTraceResult {
  frames: DPFrame[];
  pseudocode: string[];
  rowHeaders: string[];
  colHeaders: string[];
  answer: string | number;
}

export function traceFibonacciDP(nInput: number): DPTraceResult {
  const n = Math.max(2, Math.min(14, nInput));
  const pseudocode = [
    'dp = [0] * (n + 1); dp[1] = 1',
    'for i = 2 to n:',
    '    dp[i] = dp[i - 1] + dp[i - 2]',
    'return dp[n]',
  ];
  const dp = Array<number | string>(n + 1).fill('—');
  dp[0] = 0;
  dp[1] = 1;
  const frames: DPFrame[] = [
    {
      table: [[...dp]],
      activeCell: [0, 1],
      sourceCells: [],
      highlightCells: [[0, 0], [0, 1]],
      explanation: 'Base cases: dp[0]=0, dp[1]=1.',
      codeLine: 0,
      answer: 1,
    },
  ];
  for (let i = 2; i <= n; i++) {
    dp[i] = (dp[i - 1] as number) + (dp[i - 2] as number);
    frames.push({
      table: [[...dp]],
      activeCell: [0, i],
      sourceCells: [[0, i - 1], [0, i - 2]],
      highlightCells: [[0, i]],
      explanation: `dp[${i}] = dp[${i - 1}](${dp[i - 1]}) + dp[${i - 2}](${dp[i - 2]}) = ${dp[i]}.`,
      codeLine: 2,
      answer: dp[i],
    });
  }
  return {
    frames,
    pseudocode,
    rowHeaders: ['dp[i]'],
    colHeaders: Array.from({ length: n + 1 }, (_, i) => String(i)),
    answer: dp[n],
  };
}

export function traceKnapsackDP(
  items: { weight: number; value: number }[],
  capacity: number
): DPTraceResult {
  const n = items.length;
  const W = Math.max(1, Math.min(12, capacity));
  const pseudocode = [
    'dp[0..n][0..W] = 0',
    'for i = 1..n, w = 1..W:',
    '    if wt[i] <= w: dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w-wt[i]])',
    '    else: dp[i][w] = dp[i-1][w]',
    'backtrack chosen items',
  ];
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
  const frames: DPFrame[] = [
    {
      table: dp.map(r => [...r]),
      activeCell: [0, 0],
      sourceCells: [],
      highlightCells: [],
      explanation: `Initialize ${n + 1}×${W + 1} DP table with zeros.`,
      codeLine: 0,
      answer: 0,
    },
  ];

  for (let i = 1; i <= n; i++) {
    const { weight, value } = items[i - 1];
    for (let w = 1; w <= W; w++) {
      const sources: [number, number][] = [[i - 1, w]];
      if (weight <= w) {
        sources.push([i - 1, w - weight]);
        dp[i][w] = Math.max(dp[i - 1][w], value + dp[i - 1][w - weight]);
      } else {
        dp[i][w] = dp[i - 1][w];
      }
      frames.push({
        table: dp.map(r => [...r]),
        activeCell: [i, w],
        sourceCells: sources,
        highlightCells: [],
        explanation:
          weight <= w
            ? `Item ${i} (w=${weight}, v=${value}) fits cap=${w}: max(skip ${dp[i - 1][w]}, take ${value + dp[i - 1][w - weight]}) = ${dp[i][w]}.`
            : `Item ${i} (w=${weight}) > cap=${w}: inherit ${dp[i - 1][w]}.`,
        codeLine: weight <= w ? 2 : 3,
        answer: dp[i][w],
      });
    }
  }

  const chosen: [number, number][] = [];
  let rem = W;
  for (let i = n; i >= 1; i--) {
    if (dp[i][rem] !== dp[i - 1][rem]) {
      chosen.push([i, rem]);
      rem -= items[i - 1].weight;
    }
  }
  frames.push({
    table: dp.map(r => [...r]),
    activeCell: [n, W],
    sourceCells: [],
    highlightCells: chosen,
    explanation: `Optimal value = ${dp[n][W]} using ${chosen.length} item(s).`,
    codeLine: 4,
    answer: dp[n][W],
  });

  return {
    frames,
    pseudocode,
    rowHeaders: ['∅', ...items.map((it, idx) => `#${idx + 1}(w${it.weight},v${it.value})`)],
    colHeaders: Array.from({ length: W + 1 }, (_, w) => `w=${w}`),
    answer: dp[n][W],
  };
}

export function traceLcsDP(s1: string, s2: string): DPTraceResult {
  const a = s1.slice(0, 8).toUpperCase();
  const b = s2.slice(0, 8).toUpperCase();
  const pseudocode = [
    'dp[0..m][0..n] = 0',
    'for i = 1..m, j = 1..n:',
    '    if A[i-1] == B[j-1]: dp[i][j] = 1 + dp[i-1][j-1]',
    '    else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])',
    'reconstruct LCS string',
  ];
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  const frames: DPFrame[] = [];

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = 1 + dp[i - 1][j - 1];
        frames.push({
          table: dp.map(r => [...r]),
          activeCell: [i, j],
          sourceCells: [[i - 1, j - 1]],
          highlightCells: [[i, j]],
          explanation: `Match '${a[i - 1]}' == '${b[j - 1]}': 1 + dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`,
          codeLine: 2,
          answer: dp[i][j],
        });
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        frames.push({
          table: dp.map(r => [...r]),
          activeCell: [i, j],
          sourceCells: [[i - 1, j], [i, j - 1]],
          highlightCells: [],
          explanation: `'${a[i - 1]}' != '${b[j - 1]}': max(up=${dp[i - 1][j]}, left=${dp[i][j - 1]}) = ${dp[i][j]}.`,
          codeLine: 3,
          answer: dp[i][j],
        });
      }
    }
  }

  let lcs = '';
  let i = m;
  let j = n;
  const path: [number, number][] = [];
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      lcs = a[i - 1] + lcs;
      path.push([i, j]);
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  const ans = `${dp[m][n]} ("${lcs}")`;
  frames.push({
    table: dp.map(r => [...r]),
    activeCell: [m, n],
    sourceCells: [],
    highlightCells: path,
    explanation: `LCS length = ${dp[m][n]}, subsequence = "${lcs}".`,
    codeLine: 4,
    answer: ans,
  });

  return {
    frames,
    pseudocode,
    rowHeaders: ['∅', ...a.split('')],
    colHeaders: ['∅', ...b.split('')],
    answer: ans,
  };
}

export function traceKadaneDP(nums: number[]): DPTraceResult {
  const arr = nums.length ? nums.slice(0, 12) : [-2, 1, -3, 4, -1, 2, 1, -5, 4];
  const pseudocode = [
    'curr = best = nums[0]',
    'for i = 1 to n - 1:',
    '    curr = max(nums[i], curr + nums[i])',
    '    best = max(best, curr)',
    'return best',
  ];
  let curr = arr[0];
  let best = arr[0];
  let start = 0;
  let bestStart = 0;
  let bestEnd = 0;
  const currRow: (number | string)[] = Array(arr.length).fill('—');
  const bestRow: (number | string)[] = Array(arr.length).fill('—');
  currRow[0] = curr;
  bestRow[0] = best;

  const frames: DPFrame[] = [
    {
      table: [arr, [...currRow], [...bestRow]],
      activeCell: [1, 0],
      sourceCells: [[0, 0]],
      highlightCells: [[0, 0]],
      explanation: `Initialize curr=${curr}, best=${best}.`,
      codeLine: 0,
      answer: best,
    },
  ];

  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > curr + arr[i]) {
      curr = arr[i];
      start = i;
    } else {
      curr += arr[i];
    }
    if (curr > best) {
      best = curr;
      bestStart = start;
      bestEnd = i;
    }
    currRow[i] = curr;
    bestRow[i] = best;
    const windowCells: [number, number][] = [];
    for (let k = bestStart; k <= bestEnd; k++) windowCells.push([0, k]);
    frames.push({
      table: [arr, [...currRow], [...bestRow]],
      activeCell: [1, i],
      sourceCells: [[0, i], [1, i - 1]],
      highlightCells: windowCells,
      explanation: `i=${i} (val=${arr[i]}): curr=${curr}, best=${best} (window [${bestStart}..${bestEnd}]).`,
      codeLine: 3,
      answer: best,
    });
  }

  return {
    frames,
    pseudocode,
    rowHeaders: ['nums[i]', 'currMax', 'bestMax'],
    colHeaders: arr.map((_, i) => String(i)),
    answer: best,
  };
}

export interface DualGridRaceResult {
  dijkstra: GridTraceResult;
  astar: GridTraceResult;
  dijkstraExpanded: number;
  astarExpanded: number;
  expandedSavedPct: number;
}

export function traceDualGridRace(
  rows: number,
  cols: number,
  walls: Set<string>,
  weights: Record<string, number>,
  start: GridPoint,
  goal: GridPoint
): DualGridRaceResult {
  const dijkstra = traceGridSearch(rows, cols, walls, weights, start, goal, 'dijkstra');
  const astar = traceGridSearch(rows, cols, walls, weights, start, goal, 'astar');
  const dLast = dijkstra.frames[dijkstra.frames.length - 1];
  const aLast = astar.frames[astar.frames.length - 1];
  const dijkstraExpanded = dLast ? dLast.visited.length : 0;
  const astarExpanded = aLast ? aLast.visited.length : 0;
  const expandedSavedPct =
    dijkstraExpanded > 0
      ? Math.max(0, Math.round(((dijkstraExpanded - astarExpanded) / dijkstraExpanded) * 100))
      : 0;
  return {
    dijkstra,
    astar,
    dijkstraExpanded,
    astarExpanded,
    expandedSavedPct,
  };
}
