export interface TutorialStep {
  title: string;
  concept: string;
  keyTakeaway: string;
  codeSnippet: string;
  checkQuestion: string;
  options: string[];
  correctIndex: number;
}

export interface TutorialTrack {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  summary: string;
  workbenchPath: string;
  steps: TutorialStep[];
}

export const TUTORIAL_TRACKS: TutorialTrack[] = [
  {
    id: 'array',
    title: 'Contiguous Arrays & Two-Pointer Scans',
    difficulty: 'Beginner',
    duration: '8 min',
    summary: 'Memory locality, O(1) index addressing, shift cost on insert/delete, and in-place reversal.',
    workbenchPath: '/structures/array',
    steps: [
      {
        title: 'Index Arithmetic & Cache Locality',
        concept:
          'Elements in an array sit in adjacent memory addresses: address(i) = base + i * element_size. This gives O(1) random reads and CPU cache-line prefetching.',
        keyTakeaway: 'Random read is O(1); middle insert/delete requires shifting O(n) neighbors.',
        codeSnippet: 'const val = arr[idx]; // O(1) offset lookup',
        checkQuestion: 'What is the worst-case time to insert an element at index 0 of an n-element dynamic array?',
        options: ['O(1)', 'O(log n)', 'O(n)'],
        correctIndex: 2,
      },
      {
        title: 'Two-Pointer In-Place Mutation',
        concept:
          'Scanning inward from left=0 and right=n-1 swaps or partitions elements using O(1) auxiliary space without allocating a copy.',
        keyTakeaway: 'Two pointers reverse or partition contiguous memory in a single linear pass.',
        codeSnippet: 'while (l < r) { [arr[l], arr[r]] = [arr[r], arr[l]]; l++; r--; }',
        checkQuestion: 'How much extra memory does two-pointer in-place reversal allocate?',
        options: ['O(1)', 'O(log n)', 'O(n)'],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'linked-list',
    title: 'Pointer Chains & Linked Lists',
    difficulty: 'Beginner',
    duration: '10 min',
    summary: 'Heap-allocated nodes, head/tail O(1) splicing, and pointer reversal without contiguous reallocation.',
    workbenchPath: '/structures/linked-list',
    steps: [
      {
        title: 'Head Splicing vs Random Indexing',
        concept:
          'Unlike arrays, linked list nodes are non-contiguous and chained by next (and prev in doubly linked lists). Prepending at head takes O(1), while indexing k requires walking k hops.',
        keyTakeaway: 'Linked lists trade cache locality and O(1) indexing for O(1) known-position splicing.',
        codeSnippet: 'node.next = head; head = node;',
        checkQuestion: 'Inserting a node at the head of a singly linked list runs in:',
        options: ['O(1)', 'O(log n)', 'O(n)'],
        correctIndex: 0,
      },
      {
        title: 'Three-Pointer Reversal',
        concept:
          'Maintain prev, curr, and nextTmp so flipping curr.next = prev never loses the rest of the chain.',
        keyTakeaway: 'Store next before overwriting curr.next.',
        codeSnippet: 'const nxt = curr.next; curr.next = prev; prev = curr; curr = nxt;',
        checkQuestion: 'Why must we save curr.next in a temporary variable before setting curr.next = prev?',
        options: [
          'To avoid memory fragmentation',
          'Otherwise we lose the pointer to the remaining tail nodes',
          'To double the list length',
        ],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'stack',
    title: 'LIFO Stacks & Call Frames',
    difficulty: 'Beginner',
    duration: '7 min',
    summary: 'Last-In First-Out discipline powering expression parsing, DFS, and execution call stacks.',
    workbenchPath: '/structures/stack',
    steps: [
      {
        title: 'LIFO Invariant',
        concept:
          'All mutations occur at one end (top). Push, pop, and peek run in strict O(1) time.',
        keyTakeaway: 'Most recently pushed item is always the first popped.',
        codeSnippet: 'stack.push(x); const top = stack[stack.length - 1];',
        checkQuestion: 'After pushing 10, 20, 30 onto an empty stack and popping once, what does peek() return?',
        options: ['10', '20', '30'],
        correctIndex: 1,
      },
      {
        title: 'Nested Structure Validation',
        concept:
          'Balanced delimiters (brackets, HTML tags, AST scopes) map cleanly to a stack because the innermost opened scope must close first.',
        keyTakeaway: 'Any mismatch or non-empty stack at EOF indicates malformed nesting.',
        codeSnippet: 'if (stack.pop() !== expectedOpen) return false;',
        checkQuestion: 'Which traversal naturally uses a LIFO stack?',
        options: ['Breadth-First Search', 'Depth-First Search', 'Heapify'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'queue',
    title: 'FIFO Queues & Circular Ring Buffers',
    difficulty: 'Beginner',
    duration: '8 min',
    summary: 'First-In First-Out scheduling and zero-shift modular ring indexing.',
    workbenchPath: '/structures/queue',
    steps: [
      {
        title: 'Why Naive Array shift() Hurts',
        concept:
          'Calling array.shift() moves every remaining item left in O(n). A circular buffer uses head and tail indices modulo capacity for true O(1) enqueue and dequeue.',
        keyTakeaway: 'advance = (index + 1) % capacity avoids O(n) shifting.',
        codeSnippet: 'head = (head + 1) % capacity; count -= 1;',
        checkQuestion: 'In a capacity-8 circular buffer with tail=7, what is the next tail index after enqueue?',
        options: ['8', '0', '6'],
        correctIndex: 1,
      },
      {
        title: 'BFS & Producer-Consumer Pipelines',
        concept:
          'FIFO ordering guarantees shortest-hop level expansion in BFS and fair task buffering in streaming systems.',
        keyTakeaway: 'Queue order preserves arrival time.',
        codeSnippet: 'while (queue.length) { const u = dequeue(); visit(u); }',
        checkQuestion: 'A circular queue with fixed capacity N requires what extra space per enqueue?',
        options: ['O(1)', 'O(log N)', 'O(N)'],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'binary-tree',
    title: 'Binary Search Trees & Traversals',
    difficulty: 'Intermediate',
    duration: '12 min',
    summary: 'Ordered recursive partitioning, inorder sorting property, and successor deletion.',
    workbenchPath: '/structures/binary-tree',
    steps: [
      {
        title: 'BST Ordering Invariant',
        concept:
          'For every node x, all keys in x.left are strictly smaller and all keys in x.right are strictly larger. Balanced height h ≈ log2(n) yields O(log n) search.',
        keyTakeaway: 'Inorder traversal (Left, Node, Right) visits BST keys in ascending sorted order.',
        codeSnippet: 'inorder(n.left); emit(n.val); inorder(n.right);',
        checkQuestion: 'Which traversal outputs a Binary Search Tree in ascending sorted order?',
        options: ['Preorder', 'Inorder', 'Postorder'],
        correctIndex: 1,
      },
      {
        title: 'Two-Child Deletion',
        concept:
          'Deleting a node with two children replaces its key with its inorder successor (minimum of right subtree) and splices that successor.',
        keyTakeaway: 'Inorder successor has at most one child (right), making splice trivial.',
        codeSnippet: 'let succ = node.right; while (succ.left) succ = succ.left;',
        checkQuestion: 'What happens to BST search time if keys are inserted already sorted without balancing?',
        options: ['Stays O(log n)', 'Degrades to O(n) skewed chain', 'Becomes O(1)'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'hash-table',
    title: 'Hash Tables & Collision Resolution',
    difficulty: 'Intermediate',
    duration: '10 min',
    summary: 'Bucket hashing, separate chaining vs linear probing, and load-factor scaling.',
    workbenchPath: '/structures/hash-table',
    steps: [
      {
        title: 'Chaining vs Open Addressing',
        concept:
          'Separate chaining appends colliding keys to a bucket list. Linear probing scans forward (idx + step) % capacity inside the contiguous backing array.',
        keyTakeaway: 'Chaining tolerates load > 1; linear probing stays cache-friendly when load factor < 0.7.',
        codeSnippet: 'const probe = (hash(key) + step) % capacity;',
        checkQuestion: 'Why does high load factor (> 0.85) hurt linear probing faster than chaining?',
        options: [
          'Primary clustering causes long contiguous probe runs',
          'Hash functions become slower',
          'Arrays cannot store integers',
        ],
        correctIndex: 0,
      },
      {
        title: 'Rehashing & Amortized O(1)',
        concept:
          'Doubling table capacity when load factor crosses threshold keeps expected bucket chain/probe length constant.',
        keyTakeaway: 'Lookup is O(1) expected, O(n) worst-case if all keys collide.',
        codeSnippet: 'if (count / capacity > 0.75) rehash(capacity * 2);',
        checkQuestion: 'Expected lookup complexity in a well-sized hash table is:',
        options: ['O(1)', 'O(log n)', 'O(n)'],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'heap',
    title: 'Binary Heaps & Top-K Selection',
    difficulty: 'Intermediate',
    duration: '11 min',
    summary: 'Array-backed complete tree duality, sift-up/down, and O(N log K) ranking.',
    workbenchPath: '/structures/heap',
    steps: [
      {
        title: 'Implicit Array Indexing',
        concept:
          'A complete binary tree stores cleanly in an array with zero pointers: parent(i) = floor((i-1)/2), left = 2i+1, right = 2i+2.',
        keyTakeaway: 'Only the root extremum (min or max) is guaranteed at index 0.',
        codeSnippet: 'const parent = (i - 1) >> 1; const left = 2 * i + 1;',
        checkQuestion: 'For a node at index 3 in a 0-indexed binary heap array, where is its left child?',
        options: ['6', '7', '8'],
        correctIndex: 1,
      },
      {
        title: 'Top-K Min-Heap Trick',
        concept:
          'To keep the K LARGEST scores from N items, maintain a size-K MIN-heap: heap[0] is the threshold to beat. Items <= heap[0] skip in O(1).',
        keyTakeaway: 'Retaining Top-10 of 100k items uses O(N log 10) instead of sorting all 100k.',
        codeSnippet: 'if (score > minHeap[0]) heapReplace(minHeap, score);',
        checkQuestion: 'To find the Top-K HIGHEST scores in a stream, which heap invariant do you maintain?',
        options: ['Size-K Max-Heap', 'Size-K Min-Heap', 'Unordered Queue'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'graph',
    title: 'Graphs, Adjacency Lists & Pathfinding',
    difficulty: 'Advanced',
    duration: '12 min',
    summary: 'Sparse adjacency lists vs dense matrices, BFS shortest hops, Dijkstra, and A* heuristics.',
    workbenchPath: '/structures/graph',
    steps: [
      {
        title: 'Adjacency List vs Matrix',
        concept:
          'An adjacency matrix uses O(V^2) space regardless of edge count. Real-world graphs and sparse kNN retrieval graphs use O(V + E) adjacency lists.',
        keyTakeaway: 'Use adjacency lists for sparse graphs; matrices for dense O(1) edge checks.',
        codeSnippet: 'adj[u].push({ to: v, weight: w });',
        checkQuestion: 'Space complexity of an adjacency list for V vertices and E edges is:',
        options: ['O(V^2)', 'O(V + E)', 'O(E log V)'],
        correctIndex: 1,
      },
      {
        title: 'Dijkstra vs A* Heuristic',
        concept:
          'Dijkstra expands nodes by exact cost g(n). A* adds an admissible heuristic h(n) (e.g. Manhattan distance) to prioritize f(n)=g(n)+h(n) toward the goal.',
        keyTakeaway: 'Admissible h(n) guarantees optimality while dramatically pruning explored nodes.',
        codeSnippet: 'priority = gScore + manhattan(node, goal);',
        checkQuestion: 'When does A* guarantee finding an optimal shortest path?',
        options: [
          'When h(n) never overestimates true remaining cost',
          'Only on unweighted graphs',
          'When h(n) is random',
        ],
        correctIndex: 0,
      },
    ],
  },
];
