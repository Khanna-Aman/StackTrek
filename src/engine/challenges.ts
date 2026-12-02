export interface ChallengeTestCase {
  args: unknown[];
  expected: unknown;
  description: string;
}

export interface ChallengeSpec {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'array' | 'stack' | 'binary-search' | 'heap' | 'graph' | 'trie' | 'dp';
  xpReward: number;
  functionName: string;
  summary: string;
  constraints: string[];
  starterCode: string;
  referenceSolution: string;
  hints: string[];
  testCases: ChallengeTestCase[];
}

export interface TestCaseExecution {
  index: number;
  description: string;
  passed: boolean;
  expected: string;
  actual: string;
  error?: string;
}

export interface WorkerExecutionResult {
  allPassed: boolean;
  results: TestCaseExecution[];
  runtimeMs: number;
  compileError?: string;
}

export const CHALLENGES: ChallengeSpec[] = [
  {
    id: 'two-sum',
    title: 'Two Sum (Hash Map)',
    difficulty: 'easy',
    category: 'array',
    xpReward: 50,
    functionName: 'twoSum',
    summary:
      'Given an array of integers nums and an integer target, return the two 0-based indices [i, j] (i < j) whose values sum to target.',
    constraints: ['2 <= nums.length <= 10^4', 'Exactly one valid pair exists', 'Aim for O(n) time'],
    starterCode: `function twoSum(nums, target) {\n  // Return [i, j] with i < j\n  \n}`,
    referenceSolution: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
    hints: ['Store each seen value -> index in a Map and check target - nums[i].'],
    testCases: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1], description: 'Basic sorted pair [2,7] -> 9' },
      { args: [[3, 2, 4], 6], expected: [1, 2], description: 'Non-adjacent pair [2,4] -> 6' },
      { args: [[3, 3], 6], expected: [0, 1], description: 'Duplicate values [3,3] -> 6' },
      { args: [[-4, 1, 9, 5], 5], expected: [0, 2], description: 'Includes negative integer' },
    ],
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses (Stack)',
    difficulty: 'easy',
    category: 'stack',
    xpReward: 50,
    functionName: 'isValid',
    summary:
      'Given a string containing (), {}, and [], determine whether every opening bracket is closed in exact LIFO order.',
    constraints: ['0 <= s.length <= 10^4', 'O(n) time & space'],
    starterCode: `function isValid(s) {\n  // Return boolean\n  \n}`,
    referenceSolution: `function isValid(s) {\n  const match = { ')': '(', ']': '[', '}': '{' };\n  const stack = [];\n  for (const ch of s) {\n    if (ch in match) {\n      if (stack.pop() !== match[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}`,
    hints: ['Push opening brackets; on closing bracket, verify stack.pop() matches.'],
    testCases: [
      { args: ['()[]{}'], expected: true, description: 'Sequential balanced pairs' },
      { args: ['([{}])'], expected: true, description: 'Nested brackets' },
      { args: ['(]'], expected: false, description: 'Mismatched bracket type' },
      { args: ['((('], expected: false, description: 'Unclosed opening brackets' },
      { args: [''], expected: true, description: 'Empty string is valid' },
    ],
  },
  {
    id: 'binary-search-idx',
    title: 'Binary Search',
    difficulty: 'easy',
    category: 'binary-search',
    xpReward: 50,
    functionName: 'binarySearch',
    summary:
      'Given a strictly ascending integer array nums and an integer target, return its index or -1 if absent.',
    constraints: ['O(log n) time, O(1) space'],
    starterCode: `function binarySearch(nums, target) {\n  // Return index or -1\n  \n}`,
    referenceSolution: `function binarySearch(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}`,
    hints: ['Maintain inclusive bounds [lo, hi] and halve using mid = (lo + hi) >> 1.'],
    testCases: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4, description: 'Target present at index 4' },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1, description: 'Missing target returns -1' },
      { args: [[7], 7], expected: 0, description: 'Single-element hit' },
      { args: [[], 5], expected: -1, description: 'Empty array returns -1' },
    ],
  },
  {
    id: 'reverse-in-place',
    title: 'Reverse Array In-Place',
    difficulty: 'easy',
    category: 'array',
    xpReward: 40,
    functionName: 'reverseArray',
    summary: 'Reverse the given array in-place using two pointers and return it.',
    constraints: ['O(n) time, O(1) extra space'],
    starterCode: `function reverseArray(arr) {\n  // Reverse arr in place and return it\n  \n}`,
    referenceSolution: `function reverseArray(arr) {\n  let l = 0, r = arr.length - 1;\n  while (l < r) {\n    [arr[l], arr[r]] = [arr[r], arr[l]];\n    l++; r--;\n  }\n  return arr;\n}`,
    hints: ['Swap arr[l] and arr[r] while l < r.'],
    testCases: [
      { args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1], description: 'Odd-length array' },
      { args: [[10, 20, 30, 40]], expected: [40, 30, 20, 10], description: 'Even-length array' },
      { args: [[]], expected: [], description: 'Empty array' },
    ],
  },
  {
    id: 'max-subarray-kadane',
    title: "Maximum Subarray (Kadane's DP)",
    difficulty: 'medium',
    category: 'dp',
    xpReward: 75,
    functionName: 'maxSubArray',
    summary:
      'Find the contiguous non-empty subarray with the largest sum and return that sum.',
    constraints: ['1 <= nums.length <= 10^4', 'O(n) time, O(1) space'],
    starterCode: `function maxSubArray(nums) {\n  // Return max contiguous sum\n  \n}`,
    referenceSolution: `function maxSubArray(nums) {\n  let curr = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    curr = Math.max(nums[i], curr + nums[i]);\n    best = Math.max(best, curr);\n  }\n  return best;\n}`,
    hints: ['At index i, either start fresh at nums[i] or extend curr + nums[i].'],
    testCases: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6, description: 'Classic subarray [4,-1,2,1]' },
      { args: [[1]], expected: 1, description: 'Single positive element' },
      { args: [[-5, -2, -8]], expected: -2, description: 'All negative values' },
    ],
  },
  {
    id: 'merge-intervals',
    title: 'Merge Overlapping Intervals',
    difficulty: 'medium',
    category: 'array',
    xpReward: 75,
    functionName: 'mergeIntervals',
    summary:
      'Given an array of intervals [start, end], merge all overlapping intervals and return them sorted by start.',
    constraints: ['O(n log n) time'],
    starterCode: `function mergeIntervals(intervals) {\n  // Return merged sorted intervals\n  \n}`,
    referenceSolution: `function mergeIntervals(intervals) {\n  if (!intervals.length) return [];\n  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);\n  const out = [[...sorted[0]]];\n  for (let i = 1; i < sorted.length; i++) {\n    const last = out[out.length - 1];\n    if (sorted[i][0] <= last[1]) {\n      last[1] = Math.max(last[1], sorted[i][1]);\n    } else {\n      out.push([...sorted[i]]);\n    }\n  }\n  return out;\n}`,
    hints: ['Sort intervals by start time, then extend last[1] whenever next[0] <= last[1].'],
    testCases: [
      {
        args: [[[1, 3], [2, 6], [8, 10], [15, 18]]],
        expected: [[1, 6], [8, 10], [15, 18]],
        description: 'Overlapping first two intervals',
      },
      {
        args: [[[1, 4], [4, 5]]],
        expected: [[1, 5]],
        description: 'Touching endpoints merge',
      },
      { args: [[[5, 7], [1, 2]]], expected: [[1, 2], [5, 7]], description: 'Unsorted disjoint intervals' },
    ],
  },
  {
    id: 'kth-largest',
    title: 'Kth Largest Element (Min-Heap)',
    difficulty: 'medium',
    category: 'heap',
    xpReward: 85,
    functionName: 'findKthLargest',
    summary:
      'Return the kth largest element in an unsorted integer array (1-indexed: k=1 is the maximum).',
    constraints: ['1 <= k <= nums.length', 'Try maintaining a size-k Min-Heap'],
    starterCode: `function findKthLargest(nums, k) {\n  // Return the kth largest number\n  \n}`,
    referenceSolution: `function findKthLargest(nums, k) {\n  const heap = [];\n  const swap = (i, j) => { [heap[i], heap[j]] = [heap[j], heap[i]]; };\n  for (const v of nums) {\n    if (heap.length < k) {\n      heap.push(v);\n      let i = heap.length - 1;\n      while (i > 0) {\n        const p = (i - 1) >> 1;\n        if (heap[i] < heap[p]) { swap(i, p); i = p; } else break;\n      }\n    } else if (v > heap[0]) {\n      heap[0] = v;\n      let i = 0;\n      while (2 * i + 1 < heap.length) {\n        let l = 2 * i + 1, r = l + 1, sm = r < heap.length && heap[r] < heap[l] ? r : l;\n        if (heap[sm] < heap[i]) { swap(i, sm); i = sm; } else break;\n      }\n    }\n  }\n  return heap[0];\n}`,
    hints: ['Keep a Min-Heap of size k; the root heap[0] is the kth largest seen so far.'],
    testCases: [
      { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5, description: '2nd largest of [3,2,1,5,6,4]' },
      { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4, description: 'With duplicate values' },
      { args: [[10], 1], expected: 10, description: 'Single element array' },
    ],
  },
  {
    id: 'top-k-frequent',
    title: 'Top-K Frequent Elements (Ranking)',
    difficulty: 'medium',
    category: 'heap',
    xpReward: 90,
    functionName: 'topKFrequent',
    summary:
      'Given an array of integers nums and an integer k, return the k most frequent elements sorted by descending frequency (ties broken by ascending value).',
    constraints: ['1 <= k <= unique(nums)', 'O(n log k) or bucket sort O(n)'],
    starterCode: `function topKFrequent(nums, k) {\n  // Return array of k most frequent integers\n  \n}`,
    referenceSolution: `function topKFrequent(nums, k) {\n  const freq = new Map();\n  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);\n  return Array.from(freq.entries())\n    .sort((a, b) => b[1] - a[1] || a[0] - b[0])\n    .slice(0, k)\n    .map(e => e[0]);\n}`,
    hints: ['Count frequencies with a Map, then rank by (-freq, value) or bucket sort.'],
    testCases: [
      { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2], description: 'Top 2 frequent items' },
      { args: [[4, 4, 6, 6, 6, 2], 1], expected: [6], description: 'Single most frequent' },
      { args: [[1], 1], expected: [1], description: 'Single element' },
    ],
  },
  {
    id: 'bfs-shortest-path',
    title: 'BFS Shortest Unweighted Distance',
    difficulty: 'hard',
    category: 'graph',
    xpReward: 110,
    functionName: 'shortestDistance',
    summary:
      'Given n nodes (0..n-1), undirected edges [[u, v], ...], start, and target, return the shortest hop distance or -1 if unreachable.',
    constraints: ['1 <= n <= 10^4', 'O(V + E) time using BFS queue'],
    starterCode: `function shortestDistance(n, edges, start, target) {\n  // Return min hops or -1\n  \n}`,
    referenceSolution: `function shortestDistance(n, edges, start, target) {\n  if (start === target) return 0;\n  const adj = Array.from({ length: n }, () => []);\n  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }\n  const dist = Array(n).fill(-1);\n  dist[start] = 0;\n  const q = [start];\n  for (let head = 0; head < q.length; head++) {\n    const u = q[head];\n    for (const v of adj[u]) {\n      if (dist[v] === -1) {\n        dist[v] = dist[u] + 1;\n        if (v === target) return dist[v];\n        q.push(v);\n      }\n    }\n  }\n  return -1;\n}`,
    hints: ['Build adjacency lists, run BFS from start, and return dist[v] immediately on reaching target.'],
    testCases: [
      {
        args: [5, [[0, 1], [1, 2], [0, 3], [3, 4], [4, 2]], 0, 2],
        expected: 2,
        description: 'Shortest path 0->1->2 beats 0->3->4->2',
      },
      {
        args: [4, [[0, 1], [2, 3]], 0, 3],
        expected: -1,
        description: 'Disconnected components return -1',
      },
      { args: [3, [[0, 1]], 1, 1], expected: 0, description: 'Start equals target -> 0' },
    ],
  },
  {
    id: 'trie-prefix-count',
    title: 'Trie Prefix Match Count',
    difficulty: 'hard',
    category: 'trie',
    xpReward: 110,
    functionName: 'countPrefixMatches',
    summary:
      'Given an array of lowercase words and an array of query prefixes, return for each prefix how many words start with it.',
    constraints: ['Build a Trie with subtree pass-through counters for O(|prefix|) queries'],
    starterCode: `function countPrefixMatches(words, prefixes) {\n  // Return array of counts matching prefixes\n  \n}`,
    referenceSolution: `function countPrefixMatches(words, prefixes) {\n  const root = { count: 0, next: {} };\n  for (const w of words) {\n    let node = root;\n    for (const ch of w) {\n      if (!node.next[ch]) node.next[ch] = { count: 0, next: {} };\n      node = node.next[ch];\n      node.count++;\n    }\n  }\n  return prefixes.map(p => {\n    if (!p.length) return words.length;\n    let node = root;\n    for (const ch of p) {\n      if (!node.next[ch]) return 0;\n      node = node.next[ch];\n    }\n    return node.count;\n  });\n}`,
    hints: ['Increment node.count on every character while inserting words into the Trie.'],
    testCases: [
      {
        args: [['search', 'semantic', 'segment', 'stack', 'trie'], ['se', 'sta', 'tr', 'xyz']],
        expected: [3, 1, 1, 0],
        description: 'Multiple prefix queries against indexed corpus',
      },
      {
        args: [['alpha', 'beta'], ['', 'a']],
        expected: [2, 1],
        description: 'Empty prefix matches all words',
      },
    ],
  },
];

export function runChallengeInWorker(
  spec: ChallengeSpec,
  code: string,
  timeoutMs = 2000
): Promise<WorkerExecutionResult> {
  return new Promise(resolve => {
    if (typeof Worker === 'undefined') {
      resolve({
        allPassed: false,
        results: [],
        runtimeMs: 0,
        compileError: 'Web Workers are unavailable in this environment.',
      });
      return;
    }

    const worker = new Worker(new URL('../workers/sandbox.worker.ts', import.meta.url), {
      type: 'module',
    });

    const timer = window.setTimeout(() => {
      worker.terminate();
      resolve({
        allPassed: false,
        results: spec.testCases.map((tc, index) => ({
          index,
          description: tc.description,
          passed: false,
          expected: JSON.stringify(tc.expected),
          actual: 'Timed out',
          error: `Execution exceeded ${timeoutMs}ms (possible infinite loop).`,
        })),
        runtimeMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<WorkerExecutionResult>) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(event.data);
    };

    worker.onerror = err => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve({
        allPassed: false,
        results: [],
        runtimeMs: 0,
        compileError: err.message || 'Worker execution failed.',
      });
    };

    worker.postMessage({
      code,
      functionName: spec.functionName,
      testCases: spec.testCases,
    });
  });
}
