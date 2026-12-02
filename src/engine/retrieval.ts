export interface ScoredCandidate {
  id: string;
  label: string;
  score: number;
}

export interface TopKFrame {
  streamIndex: number;
  currentItem: ScoredCandidate | null;
  heap: ScoredCandidate[]; // Min-heap by score (root = smallest retained score)
  decision: 'init' | 'push' | 'replace' | 'skip' | 'done';
  heapComparisons: number;
  fullSortComparisonsEstimate: number;
  explanation: string;
  codeLine: number;
}

export interface TopKTraceResult {
  frames: TopKFrame[];
  finalTopK: ScoredCandidate[];
  exactSortedTopK: ScoredCandidate[];
  pseudocode: string[];
  heapComparisons: number;
  fullSortComparisons: number;
}

export function traceTopKMinHeap(
  items: ScoredCandidate[],
  k: number
): TopKTraceResult {
  const safeK = Math.max(1, Math.min(k, items.length || 1));
  const pseudocode = [
    'minHeap = []  // capacity K, root = min score',
    'for item in candidate_stream:',
    '    if len(minHeap) < K:',
    '        heappush(minHeap, item)',
    '    elif item.score > minHeap[0].score:',
    '        heapreplace(minHeap, item)  // O(log K)',
    '    else: skip(item)  // O(1) prune',
    'return sort_desc(minHeap)',
  ];

  const heap: ScoredCandidate[] = [];
  let heapComps = 0;

  const swap = (i: number, j: number) => {
    const tmp = heap[i];
    heap[i] = heap[j];
    heap[j] = tmp;
  };

  const siftUp = (idx: number) => {
    let i = idx;
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      heapComps++;
      if (heap[i].score < heap[p].score) {
        swap(i, p);
        i = p;
      } else {
        break;
      }
    }
  };

  const siftDown = (idx: number) => {
    let i = idx;
    while (2 * i + 1 < heap.length) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let smallest = l;
      if (r < heap.length) {
        heapComps++;
        if (heap[r].score < heap[l].score) smallest = r;
      }
      heapComps++;
      if (heap[smallest].score < heap[i].score) {
        swap(i, smallest);
        i = smallest;
      } else {
        break;
      }
    }
  };

  const n = items.length;
  const fullSortEstimate = Math.max(1, Math.round(n * Math.log2(Math.max(2, n))));

  const frames: TopKFrame[] = [
    {
      streamIndex: -1,
      currentItem: null,
      heap: [],
      decision: 'init',
      heapComparisons: 0,
      fullSortComparisonsEstimate: fullSortEstimate,
      explanation: `Initialize empty size-${safeK} Min-Heap to retain highest-${safeK} of ${n} candidates.`,
      codeLine: 0,
    },
  ];

  items.forEach((item, idx) => {
    if (heap.length < safeK) {
      heap.push(item);
      siftUp(heap.length - 1);
      frames.push({
        streamIndex: idx,
        currentItem: item,
        heap: heap.map(x => ({ ...x })),
        decision: 'push',
        heapComparisons: heapComps,
        fullSortComparisonsEstimate: fullSortEstimate,
        explanation: `Heap has ${heap.length - 1}/${safeK} slots filled — push ${item.label} (${item.score.toFixed(3)}).`,
        codeLine: 3,
      });
    } else {
      heapComps++;
      const minThreshold = heap[0].score;
      if (item.score > minThreshold) {
        const evicted = heap[0];
        heap[0] = item;
        siftDown(0);
        frames.push({
          streamIndex: idx,
          currentItem: item,
          heap: heap.map(x => ({ ...x })),
          decision: 'replace',
          heapComparisons: heapComps,
          fullSortComparisonsEstimate: fullSortEstimate,
          explanation: `${item.score.toFixed(3)} > root ${minThreshold.toFixed(3)}: evict ${evicted.label}, insert ${item.label}, sift down.`,
          codeLine: 5,
        });
      } else {
        frames.push({
          streamIndex: idx,
          currentItem: item,
          heap: heap.map(x => ({ ...x })),
          decision: 'skip',
          heapComparisons: heapComps,
          fullSortComparisonsEstimate: fullSortEstimate,
          explanation: `${item.score.toFixed(3)} <= min-heap threshold ${minThreshold.toFixed(3)}: pruned in O(1).`,
          codeLine: 6,
        });
      }
    }
  });

  const finalTopK = [...heap].sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  const exactSortedTopK = [...items]
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, safeK);

  frames.push({
    streamIndex: items.length,
    currentItem: null,
    heap: [...finalTopK],
    decision: 'done',
    heapComparisons: heapComps,
    fullSortComparisonsEstimate: fullSortEstimate,
    explanation: `Done: Top-${safeK} extracted in ${heapComps} heap comparisons (vs ~${fullSortEstimate} for full sort).`,
    codeLine: 7,
  });

  return {
    frames,
    finalTopK,
    exactSortedTopK,
    pseudocode,
    heapComparisons: heapComps,
    fullSortComparisons: fullSortEstimate,
  };
}

// Weighted Trie Autocomplete
export interface TrieTerm {
  term: string;
  weight: number;
}

export interface TrieTraceFrame {
  prefixWalked: string;
  activeNodePath: string;
  matchedTerms: TrieTerm[];
  explanation: string;
  codeLine: number;
}

export interface TrieTraceResult {
  frames: TrieTraceFrame[];
  suggestions: TrieTerm[];
  pseudocode: string[];
}

interface TrieNode {
  children: Map<string, TrieNode>;
  terminalWeight: number | null;
  word: string | null;
}

export function traceTrieAutocomplete(
  corpus: TrieTerm[],
  rawPrefix: string,
  k = 5
): TrieTraceResult {
  const prefix = rawPrefix.trim().toLowerCase();
  const pseudocode = [
    'node = root',
    'for ch in prefix:',
    '    if ch not in node.children: return []',
    '    node = node.children[ch]',
    'candidates = dfs_collect(node)',
    'return top_k(candidates, key=weight, K)',
  ];

  const makeNode = (): TrieNode => ({
    children: new Map(),
    terminalWeight: null,
    word: null,
  });
  const root = makeNode();
  for (const entry of corpus) {
    const clean = entry.term.toLowerCase();
    let curr = root;
    for (const ch of clean) {
      if (!curr.children.has(ch)) curr.children.set(ch, makeNode());
      curr = curr.children.get(ch)!;
    }
    curr.terminalWeight = entry.weight;
    curr.word = entry.term;
  }

  const collect = (node: TrieNode): TrieTerm[] => {
    const out: TrieTerm[] = [];
    const stack: TrieNode[] = [node];
    while (stack.length) {
      const curr = stack.pop()!;
      if (curr.word !== null && curr.terminalWeight !== null) {
        out.push({ term: curr.word, weight: curr.terminalWeight });
      }
      for (const child of curr.children.values()) {
        stack.push(child);
      }
    }
    return out.sort((a, b) => b.weight - a.weight || a.term.localeCompare(b.term));
  };

  const frames: TrieTraceFrame[] = [
    {
      prefixWalked: '',
      activeNodePath: 'root',
      matchedTerms: collect(root).slice(0, k),
      explanation: `Start at Trie root (${corpus.length} indexed terms).`,
      codeLine: 0,
    },
  ];

  let curr: TrieNode | undefined = root;
  let walked = '';
  for (const ch of prefix) {
    walked += ch;
    const nextNode: TrieNode | undefined = curr.children.get(ch);
    if (!nextNode) {
      frames.push({
        prefixWalked: walked,
        activeNodePath: `miss:${walked}`,
        matchedTerms: [],
        explanation: `Character '${ch}' missing under '${walked.slice(0, -1) || 'root'}' — zero completions.`,
        codeLine: 2,
      });
      return { frames, suggestions: [], pseudocode };
    }
    curr = nextNode;
    const sub = collect(curr).slice(0, k);
    frames.push({
      prefixWalked: walked,
      activeNodePath: walked,
      matchedTerms: sub,
      explanation: `Descended edge '${ch}' -> node '${walked}' (${sub.length} top match(es)).`,
      codeLine: 3,
    });
  }

  const suggestions = collect(curr).slice(0, k);
  frames.push({
    prefixWalked: prefix,
    activeNodePath: prefix || 'root',
    matchedTerms: suggestions,
    explanation: `Ranked top-${suggestions.length} completions for "${prefix || '*'}" in O(|prefix| + subtree).`,
    codeLine: 5,
  });

  return { frames, suggestions, pseudocode };
}

// Inverted Index + BM25 Sparse Retrieval
export interface CorpusDoc {
  id: string;
  title: string;
  text: string;
}

export interface PostingHit {
  docId: string;
  tf: number;
}

export interface DocScore {
  docId: string;
  title: string;
  score: number;
  matchedTerms: string[];
}

export interface InvertedIndexTrace {
  tokens: string[];
  indexMap: Record<string, PostingHit[]>;
  results: DocScore[];
  steps: {
    term: string;
    postings: PostingHit[];
    idf: number;
    explanation: string;
  }[];
  pseudocode: string[];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function traceInvertedIndex(
  docs: CorpusDoc[],
  query: string
): InvertedIndexTrace {
  const pseudocode = [
    'tokens = tokenize(query)',
    'for term in tokens:',
    '    postings = inverted_index[term]',
    '    idf = log((N - df + 0.5) / (df + 0.5) + 1)',
    '    for (docId, tf) in postings: score[docId] += bm25(tf, idf)',
    'return sort_desc(score)',
  ];

  const indexMap: Record<string, PostingHit[]> = {};
  const docTokens = new Map<string, string[]>();
  let totalLen = 0;

  for (const d of docs) {
    const toks = tokenize(`${d.title} ${d.text}`);
    docTokens.set(d.id, toks);
    totalLen += toks.length;
    const freq = new Map<string, number>();
    for (const t of toks) freq.set(t, (freq.get(t) ?? 0) + 1);
    for (const [term, tf] of freq.entries()) {
      if (!indexMap[term]) indexMap[term] = [];
      indexMap[term].push({ docId: d.id, tf });
    }
  }

  const N = Math.max(1, docs.length);
  const avgDl = Math.max(1, totalLen / N);
  const k1 = 1.5;
  const b = 0.75;

  const queryTokens = Array.from(new Set(tokenize(query)));
  const scores = new Map<string, { score: number; matched: Set<string> }>();
  const steps: InvertedIndexTrace['steps'] = [];

  for (const term of queryTokens) {
    const postings = indexMap[term] ?? [];
    const df = postings.length;
    const idf = df === 0 ? 0 : Math.log((N - df + 0.5) / (df + 0.5) + 1);

    for (const { docId, tf } of postings) {
      const dl = (docTokens.get(docId) ?? []).length;
      const bm25 = idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * dl) / avgDl)));
      const entry = scores.get(docId) ?? { score: 0, matched: new Set<string>() };
      entry.score += bm25;
      entry.matched.add(term);
      scores.set(docId, entry);
    }

    steps.push({
      term,
      postings,
      idf: Number(idf.toFixed(3)),
      explanation:
        df === 0
          ? `Term "${term}" absent from inverted index (df=0).`
          : `Lookup "${term}" -> ${df} posting(s), IDF=${idf.toFixed(3)}.`,
    });
  }

  const titleById = new Map(docs.map(d => [d.id, d.title]));
  const results: DocScore[] = Array.from(scores.entries())
    .map(([docId, val]) => ({
      docId,
      title: titleById.get(docId) ?? docId,
      score: Number(val.score.toFixed(4)),
      matchedTerms: Array.from(val.matched),
    }))
    .sort((a, b) => b.score - a.score || a.docId.localeCompare(b.docId));

  return {
    tokens: queryTokens,
    indexMap,
    results,
    steps,
    pseudocode,
  };
}

export interface TrieSvgNode {
  id: string;
  char: string;
  prefix: string;
  depth: number;
  x: number;
  y: number;
  onActivePath: boolean;
  isSubtreeMatch: boolean;
  isTerminal: boolean;
  weight: number | null;
  word: string | null;
}

export interface TrieSvgEdge {
  fromId: string;
  toId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  onActivePath: boolean;
  isSubtreeMatch: boolean;
}

export interface TrieVisualGraph {
  nodes: TrieSvgNode[];
  edges: TrieSvgEdge[];
  width: number;
  height: number;
}

export function buildTrieVisualGraph(
  corpus: TrieTerm[],
  rawPrefix: string,
  maxDepth = 7
): TrieVisualGraph {
  const prefix = rawPrefix.trim().toLowerCase();
  interface VNode {
    id: string;
    char: string;
    prefix: string;
    depth: number;
    children: Map<string, VNode>;
    weight: number | null;
    word: string | null;
    leaves: number;
    x: number;
    y: number;
  }

  const root: VNode = {
    id: 'root',
    char: '∅',
    prefix: '',
    depth: 0,
    children: new Map(),
    weight: null,
    word: null,
    leaves: 1,
    x: 0,
    y: 0,
  };

  for (const entry of corpus.slice(0, 8)) {
    const clean = entry.term.toLowerCase().slice(0, maxDepth);
    let curr = root;
    let acc = '';
    for (const ch of clean) {
      acc += ch;
      if (!curr.children.has(ch)) {
        curr.children.set(ch, {
          id: acc,
          char: ch,
          prefix: acc,
          depth: curr.depth + 1,
          children: new Map(),
          weight: null,
          word: null,
          leaves: 1,
          x: 0,
          y: 0,
        });
      }
      curr = curr.children.get(ch)!;
    }
    curr.weight = entry.weight;
    curr.word = entry.term;
  }

  const countLeaves = (node: VNode): number => {
    if (node.children.size === 0) {
      node.leaves = 1;
      return 1;
    }
    let sum = 0;
    for (const child of node.children.values()) sum += countLeaves(child);
    node.leaves = sum;
    return sum;
  };
  const totalLeaves = Math.max(1, countLeaves(root));

  const width = 560;
  const height = 270;
  const padX = 28;
  const padY = 26;
  const usableW = width - padX * 2;
  const levelGap = (height - padY * 2) / Math.max(1, maxDepth);

  const nodes: TrieSvgNode[] = [];
  const edges: TrieSvgEdge[] = [];

  const assignLayout = (node: VNode, xStart: number, xEnd: number) => {
    node.x = (xStart + xEnd) / 2;
    node.y = padY + node.depth * levelGap;
    const onActivePath =
      node.prefix === '' || (prefix.length > 0 && prefix.startsWith(node.prefix));
    const isSubtreeMatch =
      prefix.length === 0 || node.prefix.startsWith(prefix) || prefix.startsWith(node.prefix);

    nodes.push({
      id: node.id,
      char: node.char,
      prefix: node.prefix,
      depth: node.depth,
      x: Number(node.x.toFixed(1)),
      y: Number(node.y.toFixed(1)),
      onActivePath,
      isSubtreeMatch,
      isTerminal: node.word !== null,
      weight: node.weight,
      word: node.word,
    });

    const sortedChildren = Array.from(node.children.values()).sort((a, b) =>
      a.char.localeCompare(b.char)
    );
    let cursor = xStart;
    for (const child of sortedChildren) {
      const span = ((xEnd - xStart) * child.leaves) / Math.max(1, node.leaves);
      assignLayout(child, cursor, cursor + span);
      const childOnPath = prefix.length > 0 && prefix.startsWith(child.prefix);
      const childSub =
        prefix.length === 0 || child.prefix.startsWith(prefix) || prefix.startsWith(child.prefix);
      edges.push({
        fromId: node.id,
        toId: child.id,
        x1: Number(node.x.toFixed(1)),
        y1: Number(node.y.toFixed(1)),
        x2: Number(child.x.toFixed(1)),
        y2: Number(child.y.toFixed(1)),
        onActivePath: childOnPath,
        isSubtreeMatch: childSub,
      });
      cursor += span;
    }
  };

  assignLayout(root, padX, padX + usableW);
  void totalLeaves;

  return { nodes, edges, width, height };
}
