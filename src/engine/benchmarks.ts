export type BenchmarkSuiteId = 'sorting' | 'topk' | 'lookup';

export interface BenchmarkSeriesPoint {
  n: number;
  ms: number;
  comparisons: number;
}

export interface BenchmarkSeries {
  id: string;
  label: string;
  complexity: string;
  colorKey: 'accent' | 'emerald' | 'amber' | 'coral';
  points: BenchmarkSeriesPoint[];
}

export interface BenchmarkReport {
  suite: BenchmarkSuiteId;
  title: string;
  subtitle: string;
  series: BenchmarkSeries[];
  ranAt: string;
}

function seededRandomArray(n: number, seed = 42): number[] {
  const out = new Array<number>(n);
  let x = seed >>> 0;
  for (let i = 0; i < n; i++) {
    x = (1664525 * x + 1013904223) >>> 0;
    out[i] = x % 100000;
  }
  return out;
}

function bubbleBench(arr: number[]): number {
  let comps = 0;
  for (let i = 0; i < arr.length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < arr.length - 1 - i; j++) {
      comps++;
      if (arr[j] > arr[j + 1]) {
        const t = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = t;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return comps;
}

function mergeBench(arr: number[]): number {
  let comps = 0;
  const sort = (a: number[]): number[] => {
    if (a.length <= 1) return a;
    const mid = a.length >> 1;
    const left = sort(a.slice(0, mid));
    const right = sort(a.slice(mid));
    const res = new Array<number>(a.length);
    let i = 0;
    let j = 0;
    let k = 0;
    while (i < left.length && j < right.length) {
      comps++;
      if (left[i] <= right[j]) res[k++] = left[i++];
      else res[k++] = right[j++];
    }
    while (i < left.length) res[k++] = left[i++];
    while (j < right.length) res[k++] = right[j++];
    return res;
  };
  sort(arr);
  return comps;
}

function quickBench(arr: number[]): number {
  let comps = 0;
  const stack: [number, number][] = [[0, arr.length - 1]];
  while (stack.length) {
    const [l, r] = stack.pop()!;
    if (l >= r) continue;
    const mid = (l + r) >> 1;
    const pivot = arr[mid];
    [arr[mid], arr[r]] = [arr[r], arr[mid]];
    let i = l;
    for (let j = l; j < r; j++) {
      comps++;
      if (arr[j] <= pivot) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        i++;
      }
    }
    [arr[i], arr[r]] = [arr[r], arr[i]];
    if (i - 1 - l > r - (i + 1)) {
      stack.push([l, i - 1], [i + 1, r]);
    } else {
      stack.push([i + 1, r], [l, i - 1]);
    }
  }
  return comps;
}

function heapBench(arr: number[]): number {
  let comps = 0;
  const sift = (start: number, size: number) => {
    let i = start;
    while (2 * i + 1 < size) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let best = l;
      if (r < size) {
        comps++;
        if (arr[r] > arr[l]) best = r;
      }
      comps++;
      if (arr[best] > arr[i]) {
        [arr[i], arr[best]] = [arr[best], arr[i]];
        i = best;
      } else break;
    }
  };
  for (let i = (arr.length >> 1) - 1; i >= 0; i--) sift(i, arr.length);
  for (let end = arr.length - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    sift(0, end);
  }
  return comps;
}

function topKMinHeapBench(scores: number[], k: number): number {
  let comps = 0;
  const heap: number[] = [];
  const siftUp = (idx: number) => {
    let i = idx;
    while (i > 0) {
      const p = (i - 1) >> 1;
      comps++;
      if (heap[i] < heap[p]) {
        [heap[i], heap[p]] = [heap[p], heap[i]];
        i = p;
      } else break;
    }
  };
  const siftDown = (idx: number) => {
    let i = idx;
    while (2 * i + 1 < heap.length) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let sm = l;
      if (r < heap.length) {
        comps++;
        if (heap[r] < heap[l]) sm = r;
      }
      comps++;
      if (heap[sm] < heap[i]) {
        [heap[i], heap[sm]] = [heap[sm], heap[i]];
        i = sm;
      } else break;
    }
  };

  for (let idx = 0; idx < scores.length; idx++) {
    const val = scores[idx];
    if (heap.length < k) {
      heap.push(val);
      siftUp(heap.length - 1);
    } else {
      comps++;
      if (val > heap[0]) {
        heap[0] = val;
        siftDown(0);
      }
    }
  }
  return comps;
}

export function runBenchmarkSuite(suite: BenchmarkSuiteId, topK = 10): BenchmarkReport {
  const now = new Date().toISOString();

  if (suite === 'sorting') {
    const sizes = [50, 150, 400, 800, 1600];
    const algos: {
      id: string;
      label: string;
      complexity: string;
      colorKey: BenchmarkSeries['colorKey'];
      fn: (a: number[]) => number;
    }[] = [
      { id: 'bubble', label: 'Bubble Sort', complexity: 'O(n²)', colorKey: 'coral', fn: bubbleBench },
      { id: 'merge', label: 'Merge Sort', complexity: 'O(n log n)', colorKey: 'amber', fn: mergeBench },
      { id: 'quick', label: 'Quick Sort', complexity: 'O(n log n)', colorKey: 'accent', fn: quickBench },
      { id: 'heap', label: 'Heap Sort', complexity: 'O(n log n)', colorKey: 'emerald', fn: heapBench },
    ];

    const series: BenchmarkSeries[] = algos.map(algo => ({
      id: algo.id,
      label: algo.label,
      complexity: algo.complexity,
      colorKey: algo.colorKey,
      points: sizes.map(n => {
        const base = seededRandomArray(n, n + 17);
        const t0 = performance.now();
        const comparisons = algo.fn([...base]);
        const ms = Number(Math.max(0.01, performance.now() - t0).toFixed(3));
        return { n, ms, comparisons };
      }),
    }));

    return {
      suite,
      title: 'Sorting Algorithm Scaling',
      subtitle: 'Measured wall-clock time (ms) and exact element comparisons across pseudo-random integer arrays.',
      series,
      ranAt: now,
    };
  }

  if (suite === 'topk') {
    const sizes = [200, 1000, 2500, 5000, 10000];
    const heapPoints: BenchmarkSeriesPoint[] = [];
    const sortPoints: BenchmarkSeriesPoint[] = [];

    for (const n of sizes) {
      const base = seededRandomArray(n, n + 99);
      const t0 = performance.now();
      const heapComps = topKMinHeapBench(base, topK);
      const heapMs = Number(Math.max(0.01, performance.now() - t0).toFixed(3));
      heapPoints.push({ n, ms: heapMs, comparisons: heapComps });

      const t1 = performance.now();
      const sortComps = quickBench([...base]);
      const sortMs = Number(Math.max(0.01, performance.now() - t1).toFixed(3));
      sortPoints.push({ n, ms: sortMs, comparisons: sortComps });
    }

    return {
      suite,
      title: `Top-${topK} Candidate Retrieval: Min-Heap vs Full Sort`,
      subtitle: `Selecting top-${topK} ranked candidates from N scored items (e.g. retrieval re-ranking).`,
      series: [
        {
          id: 'min-heap',
          label: `Min-Heap (K=${topK})`,
          complexity: 'O(N log K)',
          colorKey: 'emerald',
          points: heapPoints,
        },
        {
          id: 'full-sort',
          label: 'Full Sort + Slice',
          complexity: 'O(N log N)',
          colorKey: 'coral',
          points: sortPoints,
        },
      ],
      ranAt: now,
    };
  }

  // lookup suite
  const sizes = [250, 1000, 2500, 5000, 10000];
  const linearPoints: BenchmarkSeriesPoint[] = [];
  const binaryPoints: BenchmarkSeriesPoint[] = [];
  const hashPoints: BenchmarkSeriesPoint[] = [];
  const queries = 300;

  for (const n of sizes) {
    const sorted = Array.from({ length: n }, (_, i) => i * 2);
    const set = new Set(sorted);
    const probes = Array.from({ length: queries }, (_, q) => ((q * 73) % n) * 2);

    let linComps = 0;
    const t0 = performance.now();
    for (const target of probes) {
      for (let i = 0; i < sorted.length; i++) {
        linComps++;
        if (sorted[i] === target) break;
      }
    }
    linearPoints.push({
      n,
      ms: Number(Math.max(0.01, performance.now() - t0).toFixed(3)),
      comparisons: Math.round(linComps / queries),
    });

    let binComps = 0;
    const t1 = performance.now();
    for (const target of probes) {
      let lo = 0;
      let hi = sorted.length - 1;
      while (lo <= hi) {
        binComps++;
        const mid = (lo + hi) >> 1;
        if (sorted[mid] === target) break;
        if (sorted[mid] < target) lo = mid + 1;
        else hi = mid - 1;
      }
    }
    binaryPoints.push({
      n,
      ms: Number(Math.max(0.01, performance.now() - t1).toFixed(3)),
      comparisons: Math.round(binComps / queries),
    });

    const t2 = performance.now();
    let hits = 0;
    for (const target of probes) {
      if (set.has(target)) hits++;
    }
    hashPoints.push({
      n,
      ms: Number(Math.max(0.01, performance.now() - t2).toFixed(3)),
      comparisons: hits > 0 ? 1 : 1,
    });
  }

  return {
    suite,
    title: 'Lookup Latency & Probe Count (300 queries)',
    subtitle: 'Average comparisons per lookup and total query batch duration (ms) across N indexed keys.',
    series: [
      { id: 'linear', label: 'Linear Scan', complexity: 'O(n)', colorKey: 'coral', points: linearPoints },
      { id: 'binary', label: 'Binary Search', complexity: 'O(log n)', colorKey: 'amber', points: binaryPoints },
      { id: 'hash', label: 'Hash Set Lookup', complexity: 'O(1) avg', colorKey: 'emerald', points: hashPoints },
    ],
    ranAt: now,
  };
}
