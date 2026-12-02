export type CodeLanguage = 'python' | 'typescript' | 'cpp' | 'java';

export interface CodeAtlasEntry {
  id: string;
  name: string;
  timeSummary: string;
  spaceSummary: string;
  notes: string;
  snippets: Record<CodeLanguage, string>;
}

export const CODE_ATLAS: CodeAtlasEntry[] = [
  {
    id: 'array',
    name: 'Dynamic Array & Two-Pointer',
    timeSummary: 'Access O(1) · Append O(1)* · Insert/Delete O(n)',
    spaceSummary: 'O(n)',
    notes: 'Contiguous memory maximizes cache-line hits; two-pointer scans mutate in O(1) extra space.',
    snippets: {
      python: `def reverse_in_place(arr: list[int]) -> list[int]:
    l, r = 0, len(arr) - 1
    while l < r:
        arr[l], arr[r] = arr[r], arr[l]
        l += 1
        r -= 1
    return arr`,
      typescript: `export function reverseInPlace(arr: number[]): number[] {
  let l = 0;
  let r = arr.length - 1;
  while (l < r) {
    [arr[l], arr[r]] = [arr[r], arr[l]];
    l++;
    r--;
  }
  return arr;
}`,
      cpp: `void reverseInPlace(std::vector<int>& arr) {
    int l = 0, r = static_cast<int>(arr.size()) - 1;
    while (l < r) {
        std::swap(arr[l++], arr[r--]);
    }
}`,
      java: `public static void reverseInPlace(int[] arr) {
    int l = 0, r = arr.length - 1;
    while (l < r) {
        int tmp = arr[l];
        arr[l++] = arr[r];
        arr[r--] = tmp;
    }
}`,
    },
  },
  {
    id: 'linked-list',
    name: 'Singly Linked List',
    timeSummary: 'Prepend O(1) · Search O(n) · Reverse O(n)',
    spaceSummary: 'O(n)',
    notes: 'Pointer manipulation avoids array shifts when splicing at known nodes.',
    snippets: {
      python: `class Node:
    def __init__(self, val: int, nxt=None):
        self.val = val
        self.next = nxt

def reverse_list(head: Node | None) -> Node | None:
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev, curr = curr, nxt
    return prev`,
      typescript: `interface ListNode { val: number; next: ListNode | null; }

export function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let curr = head;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}`,
      cpp: `struct ListNode { int val; ListNode* next; };

ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *curr = head;
    while (curr) {
        ListNode* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}`,
      java: `ListNode reverseList(ListNode head) {
    ListNode prev = null, curr = head;
    while (curr != null) {
        ListNode nxt = curr.next;
        curr.next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}`,
    },
  },
  {
    id: 'stack',
    name: 'LIFO Stack',
    timeSummary: 'Push/Pop/Peek O(1)',
    spaceSummary: 'O(n)',
    notes: 'Core primitive for recursive backtracking, expression parsing, and DFS.',
    snippets: {
      python: `def is_balanced(s: str) -> bool:
    pairs = {')': '(', ']': '[', '}': '{'}
    stack: list[str] = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
      typescript: `export function isBalanced(s: string): boolean {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const stack: string[] = [];
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}`,
      cpp: `bool isBalanced(const std::string& s) {
    std::stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char top = st.top(); st.pop();
            if ((c == ')' && top != '(') || (c == ']' && top != '[') || (c == '}' && top != '{'))
                return false;
        }
    }
    return st.empty();
}`,
      java: `boolean isBalanced(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else if (st.isEmpty()) return false;
        else {
            char top = st.pop();
            if ((c == ')' && top != '(') || (c == ']' && top != '[') || (c == '}' && top != '{'))
                return false;
        }
    }
    return st.isEmpty();
}`,
    },
  },
  {
    id: 'queue',
    name: 'Circular Queue (Ring Buffer)',
    timeSummary: 'Enqueue/Dequeue O(1)',
    spaceSummary: 'O(capacity)',
    notes: 'Modular index arithmetic eliminates O(n) front-shifts.',
    snippets: {
      python: `class RingQueue:
    def __init__(self, cap: int):
        self.buf = [None] * cap
        self.head = self.tail = self.count = 0

    def enqueue(self, val) -> bool:
        if self.count == len(self.buf): return False
        self.buf[self.tail] = val
        self.tail = (self.tail + 1) % len(self.buf)
        self.count += 1
        return True`,
      typescript: `export class RingQueue<T> {
  private buf: (T | undefined)[];
  private head = 0;
  private tail = 0;
  private count = 0;

  constructor(private readonly capacity: number) {
    this.buf = new Array(capacity);
  }

  enqueue(val: T): boolean {
    if (this.count === this.capacity) return false;
    this.buf[this.tail] = val;
    this.tail = (this.tail + 1) % this.capacity;
    this.count++;
    return true;
  }
}`,
      cpp: `class RingQueue {
    std::vector<int> buf;
    int head = 0, tail = 0, count = 0;
public:
    explicit RingQueue(int cap) : buf(cap) {}
    bool enqueue(int val) {
        if (count == static_cast<int>(buf.size())) return false;
        buf[tail] = val;
        tail = (tail + 1) % buf.size();
        ++count;
        return true;
    }
};`,
      java: `class RingQueue {
    private final int[] buf;
    private int head = 0, tail = 0, count = 0;
    RingQueue(int cap) { buf = new int[cap]; }
    boolean enqueue(int val) {
        if (count == buf.length) return false;
        buf[tail] = val;
        tail = (tail + 1) % buf.length;
        count++;
        return true;
    }
}`,
    },
  },
  {
    id: 'binary-tree',
    name: 'Binary Search Tree',
    timeSummary: 'Search/Insert O(h) avg O(log n)',
    spaceSummary: 'O(n)',
    notes: 'Inorder traversal yields keys in non-decreasing order.',
    snippets: {
      python: `class TreeNode:
    def __init__(self, val: int):
        self.val = val
        self.left = self.right = None

def insert_bst(root: TreeNode | None, val: int) -> TreeNode:
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert_bst(root.left, val)
    elif val > root.val:
        root.right = insert_bst(root.right, val)
    return root`,
      typescript: `interface BSTNode { val: number; left: BSTNode | null; right: BSTNode | null; }

export function insertBST(root: BSTNode | null, val: number): BSTNode {
  if (!root) return { val, left: null, right: null };
  if (val < root.val) root.left = insertBST(root.left, val);
  else if (val > root.val) root.right = insertBST(root.right, val);
  return root;
}`,
      cpp: `struct TreeNode { int val; TreeNode *left = nullptr, *right = nullptr; };

TreeNode* insertBST(TreeNode* root, int val) {
    if (!root) return new TreeNode{val};
    if (val < root->val) root->left = insertBST(root->left, val);
    else if (val > root->val) root->right = insertBST(root->right, val);
    return root;
}`,
      java: `TreeNode insertBST(TreeNode root, int val) {
    if (root == null) return new TreeNode(val);
    if (val < root.val) root.left = insertBST(root.left, val);
    else if (val > root.val) root.right = insertBST(root.right, val);
    return root;
}`,
    },
  },
  {
    id: 'hash-table',
    name: 'Hash Table (Chaining & Probing)',
    timeSummary: 'Lookup/Insert O(1) expected · O(n) worst',
    spaceSummary: 'O(n)',
    notes: 'Backbone of inverted indexes, deduplication sets, and O(1) memo tables.',
    snippets: {
      python: `class HashMap:
    def __init__(self, cap: int = 16):
        self.buckets = [[] for _ in range(cap)]

    def put(self, key: int, val: int) -> None:
        b = self.buckets[key % len(self.buckets)]
        for i, (k, _) in enumerate(b):
            if k == key:
                b[i] = (key, val)
                return
        b.append((key, val))`,
      typescript: `export class OpenHashSet {
  private slots: (number | null)[];
  constructor(private readonly cap = 17) {
    this.slots = new Array(cap).fill(null);
  }
  insert(key: number): boolean {
    const start = ((key % this.cap) + this.cap) % this.cap;
    for (let s = 0; s < this.cap; s++) {
      const idx = (start + s) % this.cap;
      if (this.slots[idx] === null || this.slots[idx] === key) {
        this.slots[idx] = key;
        return true;
      }
    }
    return false;
  }
}`,
      cpp: `class OpenHashSet {
    std::vector<std::optional<int>> slots;
public:
    explicit OpenHashSet(int cap = 17) : slots(cap) {}
    bool insert(int key) {
        int cap = slots.size(), start = ((key % cap) + cap) % cap;
        for (int s = 0; s < cap; ++s) {
            int idx = (start + s) % cap;
            if (!slots[idx].has_value() || *slots[idx] == key) {
                slots[idx] = key;
                return true;
            }
        }
        return false;
    }
};`,
      java: `class OpenHashSet {
    private final Integer[] slots;
    OpenHashSet(int cap) { slots = new Integer[cap]; }
    boolean insert(int key) {
        int start = Math.floorMod(key, slots.length);
        for (int s = 0; s < slots.length; s++) {
            int idx = (start + s) % slots.length;
            if (slots[idx] == null || slots[idx] == key) {
                slots[idx] = key;
                return true;
            }
        }
        return false;
    }
}`,
    },
  },
  {
    id: 'heap',
    name: 'Binary Min-Heap (Top-K Retrieval)',
    timeSummary: 'Push/Pop O(log K) · Top-K Stream O(N log K)',
    spaceSummary: 'O(K)',
    notes: 'Powerhouse behind Top-K candidate selection in recommenders and search re-ranking.',
    snippets: {
      python: `import heapq

def top_k_candidates(scored_items: list[tuple[float, str]], k: int):
    min_heap: list[tuple[float, str]] = []
    for score, doc_id in scored_items:
        if len(min_heap) < k:
            heapq.heappush(min_heap, (score, doc_id))
        elif score > min_heap[0][0]:
            heapq.heapreplace(min_heap, (score, doc_id))
    return sorted(min_heap, reverse=True)`,
      typescript: `export function topKScores(scores: number[], k: number): number[] {
  const heap: number[] = [];
  const swap = (i: number, j: number) => { [heap[i], heap[j]] = [heap[j], heap[i]]; };
  for (const s of scores) {
    if (heap.length < k) {
      heap.push(s);
      for (let i = heap.length - 1; i > 0; ) {
        const p = (i - 1) >> 1;
        if (heap[i] < heap[p]) { swap(i, p); i = p; } else break;
      }
    } else if (s > heap[0]) {
      heap[0] = s;
      for (let i = 0; 2 * i + 1 < heap.length; ) {
        const l = 2 * i + 1, r = l + 1;
        const sm = r < heap.length && heap[r] < heap[l] ? r : l;
        if (heap[sm] < heap[i]) { swap(i, sm); i = sm; } else break;
      }
    }
  }
  return [...heap].sort((a, b) => b - a);
}`,
      cpp: `std::vector<double> topKCandidates(const std::vector<double>& scores, int k) {
    std::priority_queue<double, std::vector<double>, std::greater<double>> pq;
    for (double s : scores) {
        if (static_cast<int>(pq.size()) < k) pq.push(s);
        else if (s > pq.top()) { pq.pop(); pq.push(s); }
    }
    std::vector<double> out;
    while (!pq.empty()) { out.push_back(pq.top()); pq.pop(); }
    std::reverse(out.begin(), out.end());
    return out;
}`,
      java: `List<Double> topKCandidates(double[] scores, int k) {
    PriorityQueue<Double> pq = new PriorityQueue<>();
    for (double s : scores) {
        if (pq.size() < k) pq.offer(s);
        else if (s > pq.peek()) { pq.poll(); pq.offer(s); }
    }
    List<Double> out = new ArrayList<>(pq);
    out.sort(Collections.reverseOrder());
    return out;
}`,
    },
  },
  {
    id: 'graph',
    name: 'Weighted Graph & Dijkstra',
    timeSummary: 'O((V + E) log V)',
    spaceSummary: 'O(V + E)',
    notes: 'Priority-queue edge relaxation generalizes shortest path and graph traversal.',
    snippets: {
      python: `import heapq

def dijkstra(adj: dict[str, list[tuple[str, int]]], start: str) -> dict[str, int]:
    dist = {start: 0}
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, float("inf")):
            continue
        for v, w in adj.get(u, []):
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w
                heapq.heappush(pq, (d + w, v))
    return dist`,
      typescript: `export function bfsDistances(adj: number[][], start: number): number[] {
  const dist = new Array(adj.length).fill(-1);
  dist[start] = 0;
  const q = [start];
  for (let i = 0; i < q.length; i++) {
    const u = q[i];
    for (const v of adj[u]) {
      if (dist[v] === -1) {
        dist[v] = dist[u] + 1;
        q.push(v);
      }
    }
  }
  return dist;
}`,
      cpp: `std::vector<int> bfsDistances(const std::vector<std::vector<int>>& adj, int start) {
    std::vector<int> dist(adj.size(), -1);
    std::queue<int> q;
    dist[start] = 0; q.push(start);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
        }
    }
    return dist;
}`,
      java: `int[] bfsDistances(List<List<Integer>> adj, int start) {
    int[] dist = new int[adj.size()];
    Arrays.fill(dist, -1);
    Deque<Integer> q = new ArrayDeque<>();
    dist[start] = 0; q.offer(start);
    while (!q.isEmpty()) {
        int u = q.poll();
        for (int v : adj.get(u)) {
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.offer(v); }
        }
    }
    return dist;
}`,
    },
  },
];
