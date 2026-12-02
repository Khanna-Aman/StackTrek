export interface TraceStep<S> {
  state: S;
  activeIndices?: number[];
  highlightIndices?: number[];
  codeLine: number;
  explanation: string;
  vars?: Record<string, string | number>;
}

export interface StructureTrace<S> {
  frames: TraceStep<S>[];
  pseudocode: string[];
  timeComplexity: string;
  spaceComplexity: string;
}

// 1. Array
export type ArrayOp =
  | { type: 'insert'; index: number; value: number }
  | { type: 'delete'; index: number }
  | { type: 'search'; value: number }
  | { type: 'reverse' };

export function traceArrayOp(initial: number[], op: ArrayOp): StructureTrace<number[]> {
  const arr = [...initial];
  const frames: TraceStep<number[]>[] = [];

  if (op.type === 'insert') {
    const idx = Math.max(0, Math.min(arr.length, op.index));
    const pseudocode = [
      'if idx < 0 or idx > n: return error',
      'for i = n down to idx + 1:',
      '    arr[i] = arr[i - 1]  // shift right',
      'arr[idx] = value',
      'return arr',
    ];
    frames.push({
      state: [...arr],
      activeIndices: [idx],
      codeLine: 0,
      explanation: `Prepare to insert ${op.value} at index ${idx} (n=${arr.length}).`,
      vars: { idx, value: op.value, n: arr.length },
    });
    const working = [...arr, 0];
    for (let i = arr.length; i > idx; i--) {
      working[i] = working[i - 1];
      frames.push({
        state: [...working],
        activeIndices: [i - 1],
        highlightIndices: [i],
        codeLine: 2,
        explanation: `Shift element ${working[i]} from index ${i - 1} to ${i}.`,
        vars: { i, shifted: working[i] },
      });
    }
    working[idx] = op.value;
    frames.push({
      state: [...working],
      highlightIndices: [idx],
      codeLine: 3,
      explanation: `Write ${op.value} into slot [${idx}].`,
      vars: { idx, value: op.value, n: working.length },
    });
    return {
      frames,
      pseudocode,
      timeComplexity: idx === arr.length ? 'O(1) amortized' : 'O(n)',
      spaceComplexity: 'O(1)',
    };
  }

  if (op.type === 'delete') {
    const idx = Math.max(0, Math.min(arr.length - 1, op.index));
    const pseudocode = [
      'if n == 0: return empty',
      'removed = arr[idx]',
      'for i = idx to n - 2:',
      '    arr[i] = arr[i + 1]  // shift left',
      'arr.pop()',
    ];
    if (arr.length === 0) {
      return {
        frames: [{ state: [], codeLine: 0, explanation: 'Array is already empty.' }],
        pseudocode,
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
      };
    }
    const removed = arr[idx];
    const working = [...arr];
    frames.push({
      state: [...working],
      activeIndices: [idx],
      codeLine: 1,
      explanation: `Target index ${idx} holds ${removed}.`,
      vars: { idx, removed },
    });
    for (let i = idx; i < working.length - 1; i++) {
      working[i] = working[i + 1];
      frames.push({
        state: [...working],
        activeIndices: [i + 1],
        highlightIndices: [i],
        codeLine: 3,
        explanation: `Shift ${working[i]} left from index ${i + 1} to ${i}.`,
        vars: { i, moved: working[i] },
      });
    }
    working.pop();
    frames.push({
      state: [...working],
      codeLine: 4,
      explanation: `Truncate trailing slot. Deleted ${removed}.`,
      vars: { n: working.length },
    });
    return { frames, pseudocode, timeComplexity: 'O(n)', spaceComplexity: 'O(1)' };
  }

  if (op.type === 'search') {
    const pseudocode = [
      'for i = 0 to n - 1:',
      '    if arr[i] == target:',
      '        return i',
      'return -1',
    ];
    for (let i = 0; i < arr.length; i++) {
      const match = arr[i] === op.value;
      frames.push({
        state: [...arr],
        activeIndices: [i],
        highlightIndices: match ? [i] : [],
        codeLine: match ? 2 : 1,
        explanation: match
          ? `Found target ${op.value} at index ${i}.`
          : `Compare arr[${i}]=${arr[i]} != ${op.value}.`,
        vars: { i, current: arr[i], target: op.value },
      });
      if (match) {
        return { frames, pseudocode, timeComplexity: 'O(n)', spaceComplexity: 'O(1)' };
      }
    }
    frames.push({
      state: [...arr],
      codeLine: 3,
      explanation: `Target ${op.value} not found in array.`,
      vars: { target: op.value, result: -1 },
    });
    return { frames, pseudocode, timeComplexity: 'O(n)', spaceComplexity: 'O(1)' };
  }

  // reverse
  const pseudocode = [
    'left = 0, right = n - 1',
    'while left < right:',
    '    swap(arr[left], arr[right])',
    '    left++, right--',
  ];
  const working = [...arr];
  let l = 0;
  let r = working.length - 1;
  frames.push({
    state: [...working],
    activeIndices: l < r ? [l, r] : [],
    codeLine: 0,
    explanation: `Initialize two pointers left=${l}, right=${r}.`,
    vars: { left: l, right: r },
  });
  while (l < r) {
    const tmp = working[l];
    working[l] = working[r];
    working[r] = tmp;
    frames.push({
      state: [...working],
      highlightIndices: [l, r],
      codeLine: 2,
      explanation: `Swap arr[${l}] and arr[${r}].`,
      vars: { left: l, right: r },
    });
    l++;
    r--;
  }
  return { frames, pseudocode, timeComplexity: 'O(n)', spaceComplexity: 'O(1)' };
}

// 2. Linked List
export type LinkedListOp =
  | { type: 'insertHead'; value: number }
  | { type: 'insertTail'; value: number }
  | { type: 'deleteValue'; value: number }
  | { type: 'reverse' };

export function traceLinkedListOp(
  initial: number[],
  op: LinkedListOp,
  doubly = false
): StructureTrace<number[]> {
  const list = [...initial];
  const frames: TraceStep<number[]>[] = [];

  if (op.type === 'insertHead') {
    const pseudocode = [
      'node = new Node(value)',
      'node.next = head',
      ...(doubly ? ['if head: head.prev = node'] : []),
      'head = node',
    ];
    frames.push({
      state: [...list],
      activeIndices: list.length ? [0] : [],
      codeLine: 0,
      explanation: `Allocate node(${op.value}) and link next -> current head.`,
      vars: { value: op.value, prevHead: list[0] ?? 'null' },
    });
    const next = [op.value, ...list];
    frames.push({
      state: next,
      highlightIndices: [0],
      codeLine: pseudocode.length - 1,
      explanation: `Update head pointer to node(${op.value}).`,
      vars: { head: op.value, length: next.length },
    });
    return { frames, pseudocode, timeComplexity: 'O(1)', spaceComplexity: 'O(1)' };
  }

  if (op.type === 'insertTail') {
    const pseudocode = [
      'node = new Node(value)',
      'if !head: head = node; return',
      'curr = head; while curr.next: curr = curr.next',
      'curr.next = node',
    ];
    if (!doubly) {
      for (let i = 0; i < list.length; i++) {
        frames.push({
          state: [...list],
          activeIndices: [i],
          codeLine: 2,
          explanation: `Traverse pointer curr at node(${list[i]}).`,
          vars: { currIdx: i, value: list[i] },
        });
      }
    }
    const next = [...list, op.value];
    frames.push({
      state: next,
      highlightIndices: [next.length - 1],
      codeLine: 3,
      explanation: `Attach tail node(${op.value}).`,
      vars: { tail: op.value, length: next.length },
    });
    return {
      frames,
      pseudocode,
      timeComplexity: doubly ? 'O(1) with tail' : 'O(n)',
      spaceComplexity: 'O(1)',
    };
  }

  if (op.type === 'deleteValue') {
    const pseudocode = [
      'curr = head, prev = null',
      'while curr and curr.val != target:',
      '    prev = curr; curr = curr.next',
      'if curr: bypass curr (prev.next = curr.next)',
    ];
    const idx = list.indexOf(op.value);
    const scanEnd = idx === -1 ? list.length : idx + 1;
    for (let i = 0; i < scanEnd; i++) {
      frames.push({
        state: [...list],
        activeIndices: [i],
        codeLine: i === idx ? 3 : 1,
        explanation:
          i === idx
            ? `Matched target ${op.value} at position ${i}; relink predecessor.`
            : `Check node(${list[i]}) != ${op.value}.`,
        vars: { curr: list[i], target: op.value },
      });
    }
    const next = idx === -1 ? [...list] : list.filter((_, i) => i !== idx);
    frames.push({
      state: next,
      codeLine: 3,
      explanation:
        idx === -1
          ? `Value ${op.value} not present in list.`
          : `Unlinked node(${op.value}). New length ${next.length}.`,
      vars: { length: next.length },
    });
    return { frames, pseudocode, timeComplexity: 'O(n)', spaceComplexity: 'O(1)' };
  }

  // reverse
  const pseudocode = [
    'prev = null, curr = head',
    'while curr != null:',
    '    next = curr.next; curr.next = prev',
    '    prev = curr; curr = next',
    'head = prev',
  ];
  const working = [...list];
  frames.push({
    state: [...working],
    activeIndices: working.length ? [0] : [],
    codeLine: 0,
    explanation: 'Initialize prev=null, curr=head.',
    vars: { n: working.length },
  });
  const reversed = [...working].reverse();
  for (let i = 0; i < working.length; i++) {
    frames.push({
      state: [...working],
      activeIndices: [i],
      codeLine: 2,
      explanation: `Flip pointer for node(${working[i]}) to point backward.`,
      vars: { curr: working[i], step: i + 1 },
    });
  }
  frames.push({
    state: reversed,
    highlightIndices: reversed.length ? [0] : [],
    codeLine: 4,
    explanation: 'All pointers reversed; head now points to former tail.',
    vars: { newHead: reversed[0] ?? 'null' },
  });
  return { frames, pseudocode, timeComplexity: 'O(n)', spaceComplexity: 'O(1)' };
}

// 3. Stack
export type StackOp =
  | { type: 'push'; value: number }
  | { type: 'pop' }
  | { type: 'peek' };

export function traceStackOp(initial: number[], op: StackOp): StructureTrace<number[]> {
  const stack = [...initial];
  if (op.type === 'push') {
    const next = [...stack, op.value];
    return {
      frames: [
        {
          state: stack,
          activeIndices: stack.length ? [stack.length - 1] : [],
          codeLine: 0,
          explanation: `Inspect current top before pushing ${op.value}.`,
          vars: { top: stack[stack.length - 1] ?? 'empty', size: stack.length },
        },
        {
          state: next,
          highlightIndices: [next.length - 1],
          codeLine: 1,
          explanation: `Push ${op.value} onto top of stack.`,
          vars: { top: op.value, size: next.length },
        },
      ],
      pseudocode: ['top += 1', 'stack[top] = value'],
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(1)',
    };
  }
  if (op.type === 'pop') {
    if (stack.length === 0) {
      return {
        frames: [{ state: [], codeLine: 0, explanation: 'Stack underflow: stack is empty.' }],
        pseudocode: ['if isEmpty(): return underflow', 'val = stack[top--]', 'return val'],
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
      };
    }
    const popped = stack[stack.length - 1];
    const next = stack.slice(0, -1);
    return {
      frames: [
        {
          state: stack,
          activeIndices: [stack.length - 1],
          codeLine: 1,
          explanation: `Read top element ${popped} at index ${stack.length - 1}.`,
          vars: { popped, topIdx: stack.length - 1 },
        },
        {
          state: next,
          highlightIndices: next.length ? [next.length - 1] : [],
          codeLine: 2,
          explanation: `Popped ${popped}. Remaining size: ${next.length}.`,
          vars: { returned: popped, size: next.length },
        },
      ],
      pseudocode: ['if isEmpty(): return underflow', 'val = stack[top--]', 'return val'],
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(1)',
    };
  }
  return {
    frames: [
      {
        state: stack,
        highlightIndices: stack.length ? [stack.length - 1] : [],
        codeLine: 0,
        explanation: stack.length
          ? `Peek top returns ${stack[stack.length - 1]} without mutating stack.`
          : 'Stack is empty.',
        vars: { top: stack[stack.length - 1] ?? 'empty' },
      },
    ],
    pseudocode: ['return stack[top]'],
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  };
}

// 4. Queue (Circular / FIFO)
export interface QueueState {
  items: (number | null)[];
  head: number;
  tail: number;
  count: number;
  capacity: number;
}

export type QueueOp = { type: 'enqueue'; value: number } | { type: 'dequeue' };

export function traceQueueOp(state: QueueState, op: QueueOp): StructureTrace<QueueState> {
  const { items, head, tail, count, capacity } = state;
  if (op.type === 'enqueue') {
    const pseudocode = [
      'if count == capacity: return overflow',
      'buf[tail] = value',
      'tail = (tail + 1) % capacity',
      'count += 1',
    ];
    if (count >= capacity) {
      return {
        frames: [
          {
            state,
            activeIndices: [tail],
            codeLine: 0,
            explanation: `Ring buffer full (capacity=${capacity}).`,
            vars: { count, capacity },
          },
        ],
        pseudocode,
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
      };
    }
    const nextItems = [...items];
    nextItems[tail] = op.value;
    const nextTail = (tail + 1) % capacity;
    return {
      frames: [
        {
          state,
          activeIndices: [tail],
          codeLine: 1,
          explanation: `Target free slot at tail=${tail} for value ${op.value}.`,
          vars: { head, tail, count },
        },
        {
          state: { items: nextItems, head, tail: nextTail, count: count + 1, capacity },
          highlightIndices: [tail],
          codeLine: 2,
          explanation: `Enqueued ${op.value} at [${tail}], advanced tail to ${nextTail}.`,
          vars: { head, tail: nextTail, count: count + 1 },
        },
      ],
      pseudocode,
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(1)',
    };
  }

  const pseudocode = [
    'if count == 0: return underflow',
    'val = buf[head]; buf[head] = null',
    'head = (head + 1) % capacity',
    'count -= 1',
  ];
  if (count === 0) {
    return {
      frames: [
        {
          state,
          codeLine: 0,
          explanation: 'Queue underflow: buffer is empty.',
          vars: { count: 0 },
        },
      ],
      pseudocode,
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(1)',
    };
  }
  const removed = items[head];
  const nextItems = [...items];
  nextItems[head] = null;
  const nextHead = (head + 1) % capacity;
  return {
    frames: [
      {
        state,
        activeIndices: [head],
        codeLine: 1,
        explanation: `Read front item ${removed} at head=${head}.`,
        vars: { head, removed: removed ?? 'null' },
      },
      {
        state: { items: nextItems, head: nextHead, tail, count: count - 1, capacity },
        highlightIndices: count - 1 > 0 ? [nextHead] : [],
        codeLine: 2,
        explanation: `Dequeued ${removed}; advanced head to ${nextHead}.`,
        vars: { head: nextHead, tail, count: count - 1 },
      },
    ],
    pseudocode,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  };
}

// 5. Binary Search Tree
export interface BSTNode {
  value: number;
  left: BSTNode | null;
  right: BSTNode | null;
}

export function cloneBST(node: BSTNode | null): BSTNode | null {
  if (!node) return null;
  return { value: node.value, left: cloneBST(node.left), right: cloneBST(node.right) };
}

export function insertBSTImmediate(root: BSTNode | null, value: number): BSTNode {
  if (!root) return { value, left: null, right: null };
  if (value < root.value) {
    return { ...root, left: insertBSTImmediate(root.left, value) };
  }
  if (value > root.value) {
    return { ...root, right: insertBSTImmediate(root.right, value) };
  }
  return root;
}

export function buildBST(values: number[]): BSTNode | null {
  let root: BSTNode | null = null;
  for (const v of values) {
    root = insertBSTImmediate(root, v);
  }
  return root;
}

export function bstHeight(node: BSTNode | null): number {
  if (!node) return 0;
  return 1 + Math.max(bstHeight(node.left), bstHeight(node.right));
}

export type BSTOp =
  | { type: 'insert'; value: number }
  | { type: 'search'; value: number }
  | { type: 'delete'; value: number }
  | { type: 'traverse'; order: 'inorder' | 'preorder' | 'postorder' | 'level' };

export function traceBSTOp(root: BSTNode | null, op: BSTOp): StructureTrace<BSTNode | null> {
  const frames: TraceStep<BSTNode | null>[] = [];

  if (op.type === 'insert') {
    const pseudocode = [
      'curr = root',
      'while curr != null:',
      '    if val < curr.val: go left',
      '    elif val > curr.val: go right',
      'insert new Node(val) at null slot',
    ];
    let curr = root;
    while (curr) {
      frames.push({
        state: cloneBST(root),
        activeIndices: [curr.value],
        codeLine: op.value < curr.value ? 2 : op.value > curr.value ? 3 : 1,
        explanation:
          op.value === curr.value
            ? `Value ${op.value} already exists in BST.`
            : `${op.value} ${op.value < curr.value ? '<' : '>'} ${curr.value} -> descend ${op.value < curr.value ? 'left' : 'right'}.`,
        vars: { curr: curr.value, insert: op.value },
      });
      if (op.value === curr.value) break;
      curr = op.value < curr.value ? curr.left : curr.right;
    }
    const next = insertBSTImmediate(root, op.value);
    frames.push({
      state: next,
      highlightIndices: [op.value],
      codeLine: 4,
      explanation: `Inserted ${op.value}. Tree height is now ${bstHeight(next)}.`,
      vars: { inserted: op.value, height: bstHeight(next) },
    });
    return {
      frames,
      pseudocode,
      timeComplexity: 'O(h) avg O(log n)',
      spaceComplexity: 'O(h)',
    };
  }

  if (op.type === 'search') {
    const pseudocode = [
      'curr = root',
      'while curr != null:',
      '    if val == curr.val: return curr',
      '    curr = val < curr.val ? curr.left : curr.right',
      'return null',
    ];
    let curr = root;
    while (curr) {
      const found = curr.value === op.value;
      frames.push({
        state: cloneBST(root),
        activeIndices: found ? [] : [curr.value],
        highlightIndices: found ? [curr.value] : [],
        codeLine: found ? 2 : 3,
        explanation: found
          ? `Found ${op.value}!`
          : `At ${curr.value}: ${op.value} ${op.value < curr.value ? '<' : '>'} ${curr.value}.`,
        vars: { curr: curr.value, target: op.value },
      });
      if (found) {
        return { frames, pseudocode, timeComplexity: 'O(h)', spaceComplexity: 'O(1)' };
      }
      curr = op.value < curr.value ? curr.left : curr.right;
    }
    frames.push({
      state: cloneBST(root),
      codeLine: 4,
      explanation: `Reached null leaf; ${op.value} is not in the BST.`,
      vars: { target: op.value, found: 'false' },
    });
    return { frames, pseudocode, timeComplexity: 'O(h)', spaceComplexity: 'O(1)' };
  }

  if (op.type === 'delete') {
    const pseudocode = [
      'find target node',
      'if 0 or 1 child: splice child up',
      'if 2 children: find inorder successor',
      'replace node.val with successor.val & delete successor',
    ];
    const deleteNode = (node: BSTNode | null, val: number): BSTNode | null => {
      if (!node) return null;
      if (val < node.value) return { ...node, left: deleteNode(node.left, val) };
      if (val > node.value) return { ...node, right: deleteNode(node.right, val) };
      if (!node.left) return node.right;
      if (!node.right) return node.left;
      let succ = node.right;
      while (succ.left) succ = succ.left;
      return {
        value: succ.value,
        left: node.left,
        right: deleteNode(node.right, succ.value),
      };
    };
    frames.push({
      state: cloneBST(root),
      activeIndices: [op.value],
      codeLine: 0,
      explanation: `Locate node(${op.value}) for BST deletion.`,
      vars: { target: op.value },
    });
    const next = deleteNode(root, op.value);
    frames.push({
      state: next,
      codeLine: 3,
      explanation: `Completed deletion of ${op.value}.`,
      vars: { height: bstHeight(next) },
    });
    return { frames, pseudocode, timeComplexity: 'O(h)', spaceComplexity: 'O(h)' };
  }

  // traversal
  const pseudocode =
    op.order === 'level'
      ? ['queue = [root]', 'while queue: node = pop_left()', '  visit(node); push children']
      : [`traverse(node) [${op.order}]:`, '  recurse & emit value in order'];

  const orderList: number[] = [];
  if (op.order === 'level') {
    const q: (BSTNode | null)[] = [root];
    while (q.length) {
      const n = q.shift();
      if (!n) continue;
      orderList.push(n.value);
      frames.push({
        state: cloneBST(root),
        activeIndices: [n.value],
        highlightIndices: [...orderList],
        codeLine: 2,
        explanation: `Level-order visit ${n.value} -> [${orderList.join(', ')}]`,
        vars: { visited: orderList.join(',') },
      });
      if (n.left) q.push(n.left);
      if (n.right) q.push(n.right);
    }
  } else {
    const visit = (n: BSTNode | null) => {
      if (!n) return;
      if (op.order === 'preorder') {
        orderList.push(n.value);
        frames.push({
          state: cloneBST(root),
          activeIndices: [n.value],
          highlightIndices: [...orderList],
          codeLine: 1,
          explanation: `Preorder visit ${n.value} -> [${orderList.join(', ')}]`,
          vars: { visited: orderList.join(',') },
        });
      }
      visit(n.left);
      if (op.order === 'inorder') {
        orderList.push(n.value);
        frames.push({
          state: cloneBST(root),
          activeIndices: [n.value],
          highlightIndices: [...orderList],
          codeLine: 1,
          explanation: `Inorder visit ${n.value} -> [${orderList.join(', ')}]`,
          vars: { visited: orderList.join(',') },
        });
      }
      visit(n.right);
      if (op.order === 'postorder') {
        orderList.push(n.value);
        frames.push({
          state: cloneBST(root),
          activeIndices: [n.value],
          highlightIndices: [...orderList],
          codeLine: 1,
          explanation: `Postorder visit ${n.value} -> [${orderList.join(', ')}]`,
          vars: { visited: orderList.join(',') },
        });
      }
    };
    visit(root);
  }
  if (frames.length === 0) {
    frames.push({ state: null, codeLine: 0, explanation: 'BST is empty.' });
  }
  return { frames, pseudocode, timeComplexity: 'O(n)', spaceComplexity: 'O(h)' };
}

// 6. Hash Table
export interface HashTableState {
  mode: 'chaining' | 'probing';
  capacity: number;
  buckets: (number | null)[][]; // chaining uses array per bucket; probing uses [val] or [null]
}

export type HashOp = { type: 'insert'; key: number } | { type: 'search'; key: number };

export function createHashTable(
  keys: number[],
  capacity = 7,
  mode: 'chaining' | 'probing' = 'chaining'
): HashTableState {
  const buckets: (number | null)[][] = Array.from({ length: capacity }, () =>
    mode === 'chaining' ? [] : [null]
  );
  for (const key of keys) {
    const idx = ((key % capacity) + capacity) % capacity;
    if (mode === 'chaining') {
      if (!buckets[idx].includes(key)) buckets[idx].push(key);
    } else {
      for (let step = 0; step < capacity; step++) {
        const probe = (idx + step) % capacity;
        if (buckets[probe][0] === null || buckets[probe][0] === key) {
          buckets[probe][0] = key;
          break;
        }
      }
    }
  }
  return { mode, capacity, buckets };
}

export function traceHashOp(state: HashTableState, op: HashOp): StructureTrace<HashTableState> {
  const { mode, capacity } = state;
  const clone = (b: (number | null)[][]): HashTableState => ({
    mode,
    capacity,
    buckets: b.map(arr => [...arr]),
  });

  const idx = ((op.key % capacity) + capacity) % capacity;
  const frames: TraceStep<HashTableState>[] = [];

  if (mode === 'chaining') {
    const pseudocode = [
      `idx = key % ${capacity}`,
      'bucket = table[idx]',
      op.type === 'insert'
        ? 'if key not in bucket: bucket.append(key)'
        : 'scan bucket for key',
    ];
    frames.push({
      state: clone(state.buckets),
      activeIndices: [idx],
      codeLine: 0,
      explanation: `Hash(${op.key}) = ${op.key} mod ${capacity} = bucket ${idx}.`,
      vars: { key: op.key, bucket: idx },
    });
    const nextBuckets = state.buckets.map(b => [...b]);
    if (op.type === 'insert') {
      const collision = nextBuckets[idx].length > 0 && !nextBuckets[idx].includes(op.key);
      if (!nextBuckets[idx].includes(op.key)) nextBuckets[idx].push(op.key);
      frames.push({
        state: clone(nextBuckets),
        highlightIndices: [idx],
        codeLine: 2,
        explanation: collision
          ? `Collision at bucket ${idx}: appended ${op.key} to chain (len=${nextBuckets[idx].length}).`
          : `Placed ${op.key} in bucket ${idx}.`,
        vars: { bucket: idx, chainLen: nextBuckets[idx].length },
      });
    } else {
      const found = nextBuckets[idx].includes(op.key);
      frames.push({
        state: clone(nextBuckets),
        highlightIndices: found ? [idx] : [],
        activeIndices: found ? [] : [idx],
        codeLine: 2,
        explanation: found
          ? `Found ${op.key} in bucket ${idx} after ${nextBuckets[idx].indexOf(op.key) + 1} check(s).`
          : `${op.key} not found in bucket ${idx}.`,
        vars: { found: String(found), bucket: idx },
      });
    }
    return { frames, pseudocode, timeComplexity: 'O(1) avg', spaceComplexity: 'O(n)' };
  }

  // linear probing
  const pseudocode = [
    `idx = key % ${capacity}`,
    'for step = 0 to capacity - 1:',
    '    probe = (idx + step) % capacity',
    op.type === 'insert'
      ? '    if slot empty or same key: store and return'
      : '    if slot == key: return probe; if empty: return -1',
  ];
  const nextBuckets = state.buckets.map(b => [...b]);
  for (let step = 0; step < capacity; step++) {
    const probe = (idx + step) % capacity;
    const slotVal = nextBuckets[probe][0];
    frames.push({
      state: clone(nextBuckets),
      activeIndices: [probe],
      codeLine: 2,
      explanation: `Probe slot ${probe} (step=${step}): current=${slotVal ?? 'empty'}.`,
      vars: { probe, step, current: slotVal ?? 'empty' },
    });
    if (op.type === 'insert') {
      if (slotVal === null || slotVal === op.key) {
        nextBuckets[probe][0] = op.key;
        frames.push({
          state: clone(nextBuckets),
          highlightIndices: [probe],
          codeLine: 3,
          explanation: `Stored ${op.key} at slot ${probe}.`,
          vars: { slot: probe, probes: step + 1 },
        });
        return { frames, pseudocode, timeComplexity: 'O(1) avg', spaceComplexity: 'O(n)' };
      }
    } else {
      if (slotVal === op.key) {
        frames.push({
          state: clone(nextBuckets),
          highlightIndices: [probe],
          codeLine: 3,
          explanation: `Found ${op.key} at slot ${probe}.`,
          vars: { slot: probe, probes: step + 1 },
        });
        return { frames, pseudocode, timeComplexity: 'O(1) avg', spaceComplexity: 'O(n)' };
      }
      if (slotVal === null) break;
    }
  }
  frames.push({
    state: clone(nextBuckets),
    codeLine: 3,
    explanation:
      op.type === 'insert'
        ? 'Hash table is full — rehash required.'
        : `Key ${op.key} not found.`,
    vars: { result: -1 },
  });
  return { frames, pseudocode, timeComplexity: 'O(1) avg', spaceComplexity: 'O(n)' };
}

// 7. Binary Heap
export type HeapMode = 'min' | 'max';
export type HeapOp = { type: 'insert'; value: number } | { type: 'extract' };

export function traceHeapOp(
  initial: number[],
  mode: HeapMode,
  op: HeapOp
): StructureTrace<number[]> {
  const heap = [...initial];
  const frames: TraceStep<number[]>[] = [];
  const better = (a: number, b: number) => (mode === 'min' ? a < b : a > b);

  if (op.type === 'insert') {
    const pseudocode = [
      'heap.push(val); i = len - 1',
      'while i > 0:',
      '    p = (i - 1) >> 1',
      `    if heap[i] ${mode === 'min' ? '<' : '>'} heap[p]: swap(i, p); i = p`,
      '    else: break',
    ];
    heap.push(op.value);
    let i = heap.length - 1;
    frames.push({
      state: [...heap],
      activeIndices: [i],
      codeLine: 0,
      explanation: `Append ${op.value} at array index ${i}.`,
      vars: { i, val: op.value },
    });
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      frames.push({
        state: [...heap],
        activeIndices: [i, p],
        codeLine: 3,
        explanation: `Compare child[${i}]=${heap[i]} against parent[${p}]=${heap[p]}.`,
        vars: { i, p, child: heap[i], parent: heap[p] },
      });
      if (better(heap[i], heap[p])) {
        const tmp = heap[i];
        heap[i] = heap[p];
        heap[p] = tmp;
        frames.push({
          state: [...heap],
          highlightIndices: [p],
          activeIndices: [i],
          codeLine: 3,
          explanation: `Sift up: swapped ${heap[p]} into index ${p}.`,
          vars: { newIndex: p },
        });
        i = p;
      } else {
        break;
      }
    }
    frames.push({
      state: [...heap],
      highlightIndices: [i],
      codeLine: 4,
      explanation: `${mode.toUpperCase()}-heap invariant restored.`,
      vars: { root: heap[0], size: heap.length },
    });
    return { frames, pseudocode, timeComplexity: 'O(log n)', spaceComplexity: 'O(1)' };
  }

  // extract root
  const pseudocode = [
    'root = heap[0]; heap[0] = heap.pop()',
    'i = 0',
    'while has_left_child(i):',
    '    best = best_child(i)',
    '    if child beats heap[i]: swap & i = best',
    '    else: break',
  ];
  if (heap.length === 0) {
    return {
      frames: [{ state: [], codeLine: 0, explanation: 'Heap is empty.' }],
      pseudocode,
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(1)',
    };
  }
  const rootVal = heap[0];
  const last = heap.pop()!;
  if (heap.length === 0) {
    return {
      frames: [
        {
          state: [],
          codeLine: 0,
          explanation: `Extracted sole root ${rootVal}. Heap is now empty.`,
          vars: { extracted: rootVal },
        },
      ],
      pseudocode,
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
    };
  }
  heap[0] = last;
  frames.push({
    state: [...heap],
    activeIndices: [0],
    codeLine: 0,
    explanation: `Extracted root ${rootVal}; moved last leaf ${last} to index 0.`,
    vars: { extracted: rootVal, movedRoot: last },
  });
  let i = 0;
  while (2 * i + 1 < heap.length) {
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    let best = left;
    if (right < heap.length && better(heap[right], heap[left])) {
      best = right;
    }
    frames.push({
      state: [...heap],
      activeIndices: [i, best],
      codeLine: 3,
      explanation: `Compare heap[${i}]=${heap[i]} with preferred child[${best}]=${heap[best]}.`,
      vars: { i, bestChild: best },
    });
    if (better(heap[best], heap[i])) {
      const tmp = heap[i];
      heap[i] = heap[best];
      heap[best] = tmp;
      frames.push({
        state: [...heap],
        highlightIndices: [i],
        activeIndices: [best],
        codeLine: 4,
        explanation: `Sift down: swapped ${heap[i]} up to index ${i}.`,
        vars: { newIndex: best },
      });
      i = best;
    } else {
      break;
    }
  }
  return { frames, pseudocode, timeComplexity: 'O(log n)', spaceComplexity: 'O(1)' };
}

// 8. Graph Representation & Trace Operations
export interface GraphEdge {
  from: string;
  to: string;
  weight: number;
}

export interface GraphState {
  nodes: string[];
  edges: GraphEdge[];
  directed: boolean;
}

export type GraphOp =
  | { type: 'bfs'; start: string }
  | { type: 'upsertEdge'; from: string; to: string; weight: number }
  | { type: 'removeEdge'; from: string; to: string }
  | { type: 'toggleDirected' };

function cloneGraph(g: GraphState): GraphState {
  return {
    nodes: [...g.nodes],
    edges: g.edges.map(e => ({ ...e })),
    directed: g.directed,
  };
}

export function buildAdjacencyMatrix(graph: GraphState): number[][] {
  const idxMap = new Map(graph.nodes.map((n, i) => [n, i]));
  const n = graph.nodes.length;
  const mat = Array.from({ length: n }, () => Array(n).fill(0));
  for (const e of graph.edges) {
    const u = idxMap.get(e.from);
    const v = idxMap.get(e.to);
    if (u === undefined || v === undefined) continue;
    mat[u][v] = e.weight;
    if (!graph.directed) mat[v][u] = e.weight;
  }
  return mat;
}

export function traceGraphOp(initial: GraphState, op: GraphOp): StructureTrace<GraphState> {
  const frames: TraceStep<GraphState>[] = [];
  const idxOf = new Map(initial.nodes.map((node, i) => [node, i]));

  if (op.type === 'toggleDirected') {
    const pseudocode = [
      'graph.directed = !graph.directed',
      'for (u, v, w) in edges:',
      '    matrix[u][v] = w',
      '    if not directed: matrix[v][u] = w',
    ];
    frames.push({
      state: cloneGraph(initial),
      codeLine: 0,
      explanation: `Switching graph symmetry from ${initial.directed ? 'directed' : 'undirected'} to ${!initial.directed ? 'directed' : 'undirected'}.`,
      vars: { directed: String(!initial.directed), E: initial.edges.length },
    });
    const next: GraphState = { ...cloneGraph(initial), directed: !initial.directed };
    frames.push({
      state: next,
      codeLine: next.directed ? 2 : 3,
      explanation: next.directed
        ? 'Directed mode active: matrix[u][v] stores one-way outgoing edges only.'
        : 'Undirected mode active: matrix is mirrored symmetrically across diagonal.',
      vars: { directed: String(next.directed), V: next.nodes.length, E: next.edges.length },
    });
    return {
      frames,
      pseudocode,
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V²)',
    };
  }

  if (op.type === 'upsertEdge') {
    const pseudocode = [
      'if u == v: ignore self-loop',
      'existing = find_edge(u, v)',
      'if existing: existing.weight = w',
      'else: edges.push({ from: u, to: v, weight: w })',
      'update_matrix_and_adj_list()',
    ];
    const uIdx = idxOf.get(op.from);
    const vIdx = idxOf.get(op.to);
    const cleanWeight = Math.max(1, Math.min(99, Math.round(op.weight || 1)));
    if (op.from === op.to || uIdx === undefined || vIdx === undefined) {
      return {
        frames: [
          {
            state: cloneGraph(initial),
            activeIndices: uIdx !== undefined ? [uIdx] : [],
            codeLine: 0,
            explanation: 'Select two distinct vertices u ≠ v to add or update an edge.',
            vars: { from: op.from, to: op.to },
          },
        ],
        pseudocode,
        timeComplexity: 'O(1) edge check',
        spaceComplexity: 'O(V + E)',
      };
    }

    frames.push({
      state: cloneGraph(initial),
      activeIndices: [uIdx, vIdx],
      codeLine: 1,
      explanation: `Inspect edge slot (${op.from}, ${op.to}) with weight ${cleanWeight}.`,
      vars: { u: op.from, v: op.to, w: cleanWeight },
    });

    const next = cloneGraph(initial);
    const matchIdx = next.edges.findIndex(e =>
      next.directed
        ? e.from === op.from && e.to === op.to
        : (e.from === op.from && e.to === op.to) || (e.from === op.to && e.to === op.from)
    );
    const updated = matchIdx !== -1;
    if (updated) {
      next.edges[matchIdx] = { from: op.from, to: op.to, weight: cleanWeight };
    } else {
      next.edges.push({ from: op.from, to: op.to, weight: cleanWeight });
    }

    frames.push({
      state: next,
      highlightIndices: [uIdx, vIdx],
      codeLine: updated ? 2 : 3,
      explanation: updated
        ? `Updated edge ${op.from} ${next.directed ? '→' : '↔'} ${op.to} weight to ${cleanWeight}.`
        : `Inserted edge ${op.from} ${next.directed ? '→' : '↔'} ${op.to} (w=${cleanWeight}).`,
      vars: { E: next.edges.length, w: cleanWeight },
    });
    return {
      frames,
      pseudocode,
      timeComplexity: 'O(E) upsert / O(1) append',
      spaceComplexity: 'O(V + E)',
    };
  }

  if (op.type === 'removeEdge') {
    const pseudocode = [
      'idx = find_edge(u, v)',
      'if idx == -1: return unchanged',
      'edges.splice(idx, 1)',
      'matrix[u][v] = 0',
    ];
    const uIdx = idxOf.get(op.from);
    const vIdx = idxOf.get(op.to);
    const next = cloneGraph(initial);
    const prevLen = next.edges.length;
    next.edges = next.edges.filter(e =>
      next.directed
        ? !(e.from === op.from && e.to === op.to)
        : !((e.from === op.from && e.to === op.to) || (e.from === op.to && e.to === op.from))
    );
    const removed = next.edges.length < prevLen;
    frames.push({
      state: cloneGraph(initial),
      activeIndices: uIdx !== undefined && vIdx !== undefined ? [uIdx, vIdx] : [],
      codeLine: 0,
      explanation: removed
        ? `Locate edge (${op.from}, ${op.to}) for removal.`
        : `No edge exists between ${op.from} and ${op.to}.`,
      vars: { from: op.from, to: op.to },
    });
    frames.push({
      state: next,
      highlightIndices: removed && uIdx !== undefined && vIdx !== undefined ? [uIdx, vIdx] : [],
      codeLine: removed ? 2 : 1,
      explanation: removed
        ? `Removed edge (${op.from}, ${op.to}). Graph now has |E|=${next.edges.length}.`
        : `Graph unchanged (|E|=${next.edges.length}).`,
      vars: { E: next.edges.length, removed: String(removed) },
    });
    return {
      frames,
      pseudocode,
      timeComplexity: 'O(E)',
      spaceComplexity: 'O(V + E)',
    };
  }

  // BFS neighborhood traversal
  const pseudocode = [
    'queue = [start]; visited = {start}',
    'while queue not empty:',
    '    u = queue.shift()',
    '    for (v, w) in adj[u]:',
    '        if v not in visited: mark & enqueue(v)',
  ];
  const adj = new Map<string, string[]>();
  for (const node of initial.nodes) adj.set(node, []);
  for (const e of initial.edges) {
    adj.get(e.from)?.push(e.to);
    if (!initial.directed) adj.get(e.to)?.push(e.from);
  }
  for (const list of adj.values()) list.sort();

  const startNode = idxOf.has(op.start) ? op.start : initial.nodes[0];
  const visitedOrder: string[] = [];
  const seen = new Set<string>([startNode]);
  const queue: string[] = [startNode];

  const toIndices = (names: string[]) =>
    names.map(n => idxOf.get(n)).filter((idx): idx is number => idx !== undefined);

  frames.push({
    state: cloneGraph(initial),
    activeIndices: toIndices([startNode]),
    highlightIndices: [],
    codeLine: 0,
    explanation: `Initialize BFS queue with start vertex ${startNode}.`,
    vars: { queue: startNode, visited: 1 },
  });

  while (queue.length > 0) {
    const u = queue.shift()!;
    visitedOrder.push(u);
    const newlyDiscovered: string[] = [];
    for (const v of adj.get(u) ?? []) {
      if (!seen.has(v)) {
        seen.add(v);
        queue.push(v);
        newlyDiscovered.push(v);
      }
    }
    frames.push({
      state: cloneGraph(initial),
      activeIndices: toIndices([u]),
      highlightIndices: toIndices(visitedOrder),
      codeLine: newlyDiscovered.length > 0 ? 4 : 2,
      explanation: newlyDiscovered.length
        ? `Visit ${u} -> discovered [${newlyDiscovered.join(', ')}]. Order: ${visitedOrder.join(' → ')}`
        : `Visit ${u} (all reachable neighbors seen). Order: ${visitedOrder.join(' → ')}`,
      vars: {
        current: u,
        queue: queue.join(',') || 'empty',
        order: visitedOrder.join('→'),
      },
    });
  }

  frames.push({
    state: cloneGraph(initial),
    activeIndices: [],
    highlightIndices: toIndices(visitedOrder),
    codeLine: 1,
    explanation: `BFS complete from ${startNode}: visited ${visitedOrder.length}/${initial.nodes.length} vertices [${visitedOrder.join(' → ')}].`,
    vars: { visited: visitedOrder.length, order: visitedOrder.join('→') },
  });

  return {
    frames,
    pseudocode,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
  };
}
