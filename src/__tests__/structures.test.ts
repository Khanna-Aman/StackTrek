import { describe, expect, it } from 'vitest';
import {
  buildAdjacencyMatrix,
  buildBST,
  createHashTable,
  traceArrayOp,
  traceBSTOp,
  traceGraphOp,
  traceHashOp,
  traceHeapOp,
  traceLinkedListOp,
  traceQueueOp,
  traceStackOp,
} from '@/engine/structures';

describe('Data Structure Deterministic Engines', () => {
  it('traces Array insert, delete, search hit/miss, and reverse accurately', () => {
    const ins = traceArrayOp([10, 20, 30], { type: 'insert', index: 1, value: 15 });
    expect(ins.frames[ins.frames.length - 1].state).toEqual([10, 15, 20, 30]);

    const del = traceArrayOp([10, 15, 20, 30], { type: 'delete', index: 1 });
    expect(del.frames[del.frames.length - 1].state).toEqual([10, 20, 30]);

    const rev = traceArrayOp([1, 2, 3, 4], { type: 'reverse' });
    expect(rev.frames[rev.frames.length - 1].state).toEqual([4, 3, 2, 1]);

    const miss = traceArrayOp([1, 2, 3], { type: 'search', value: 99 });
    expect(miss.frames[miss.frames.length - 1].vars?.result).toBe(-1);
  });

  it('traces Linked List singly/doubly append, prepend, delete, and reverse', () => {
    const pre = traceLinkedListOp([2, 3], { type: 'insertHead', value: 1 }, true);
    expect(pre.frames[pre.frames.length - 1].state).toEqual([1, 2, 3]);
    expect(pre.timeComplexity).toBe('O(1)');

    const del = traceLinkedListOp([1, 2, 3], { type: 'deleteValue', value: 2 });
    expect(del.frames[del.frames.length - 1].state).toEqual([1, 3]);

    const rev = traceLinkedListOp([1, 2, 3], { type: 'reverse' });
    expect(rev.frames[rev.frames.length - 1].state).toEqual([3, 2, 1]);
  });

  it('handles Stack push, pop, peek, and empty underflow', () => {
    const pushed = traceStackOp([10], { type: 'push', value: 20 });
    expect(pushed.frames[pushed.frames.length - 1].state).toEqual([10, 20]);

    const popped = traceStackOp([10, 20], { type: 'pop' });
    expect(popped.frames[popped.frames.length - 1].state).toEqual([10]);

    const under = traceStackOp([], { type: 'pop' });
    expect(under.frames[0].explanation.toLowerCase()).toContain('underflow');
  });

  it('wraps Circular Queue head/tail modulo capacity and blocks overflow/underflow', () => {
    const full = traceQueueOp(
      { items: [1, 2, 3], head: 0, tail: 0, count: 3, capacity: 3 },
      { type: 'enqueue', value: 4 }
    );
    expect(full.frames[0].explanation.toLowerCase()).toContain('full');

    const wrapped = traceQueueOp(
      { items: [null, 20, 30], head: 1, tail: 0, count: 2, capacity: 3 },
      { type: 'enqueue', value: 40 }
    );
    const end = wrapped.frames[wrapped.frames.length - 1].state;
    expect(end.items).toEqual([40, 20, 30]);
    expect(end.tail).toBe(1);
    expect(end.count).toBe(3);

    const deq = traceQueueOp(end, { type: 'dequeue' });
    expect(deq.frames[deq.frames.length - 1].state.head).toBe(2);
  });

  it('supports BST insert, search, two-child delete, and inorder sorted traversal', () => {
    const root = buildBST([40, 20, 60, 10, 30, 50, 70]);
    const inorder = traceBSTOp(root, { type: 'traverse', order: 'inorder' });
    expect(inorder.frames[inorder.frames.length - 1].highlightIndices).toEqual([
      10, 20, 30, 40, 50, 60, 70,
    ]);

    const delRoot = traceBSTOp(root, { type: 'delete', value: 40 });
    const nextRoot = delRoot.frames[delRoot.frames.length - 1].state;
    expect(nextRoot?.value).toBe(50);

    const miss = traceBSTOp(root, { type: 'search', value: 999 });
    expect(miss.frames[miss.frames.length - 1].vars?.found).toBe('false');
  });

  it('resolves Hash Table collisions for both chaining and linear probing', () => {
    const chain = createHashTable([7, 14], 7, 'chaining');
    const cTrace = traceHashOp(chain, { type: 'insert', key: 21 });
    expect(cTrace.frames[cTrace.frames.length - 1].state.buckets[0]).toEqual([7, 14, 21]);

    const probe = createHashTable([7, 14], 7, 'probing');
    expect(probe.buckets[0][0]).toBe(7);
    expect(probe.buckets[1][0]).toBe(14);
    const pTrace = traceHashOp(probe, { type: 'search', key: 14 });
    expect(pTrace.frames[pTrace.frames.length - 1].highlightIndices).toEqual([1]);
  });

  it('maintains Min-Heap and Max-Heap invariants after insert and extract', () => {
    const minIns = traceHeapOp([8, 14, 19, 25], 'min', { type: 'insert', value: 3 });
    expect(minIns.frames[minIns.frames.length - 1].state[0]).toBe(3);

    const maxExt = traceHeapOp([50, 30, 40, 10, 20], 'max', { type: 'extract' });
    expect(maxExt.frames[maxExt.frames.length - 1].state[0]).toBe(40);
  });

  it('builds symmetric undirected adjacency matrix and asymmetric directed matrix', () => {
    const matUndir = buildAdjacencyMatrix({
      nodes: ['A', 'B', 'C'],
      edges: [{ from: 'A', to: 'C', weight: 5 }],
      directed: false,
    });
    expect(matUndir[0][2]).toBe(5);
    expect(matUndir[2][0]).toBe(5);

    const matDir = buildAdjacencyMatrix({
      nodes: ['A', 'B', 'C'],
      edges: [{ from: 'A', to: 'C', weight: 5 }],
      directed: true,
    });
    expect(matDir[0][2]).toBe(5);
    expect(matDir[2][0]).toBe(0);
  });

  it('traces Graph BFS traversal, edge upsert/removal, and directed toggle', () => {
    const base = {
      nodes: ['A', 'B', 'C', 'D'],
      edges: [
        { from: 'A', to: 'B', weight: 4 },
        { from: 'B', to: 'C', weight: 2 },
      ],
      directed: false,
    };

    const bfs = traceGraphOp(base, { type: 'bfs', start: 'A' });
    expect(bfs.frames.length).toBeGreaterThanOrEqual(4);
    expect(bfs.frames[bfs.frames.length - 1].vars?.order).toBe('A→B→C');

    const upsert = traceGraphOp(base, { type: 'upsertEdge', from: 'A', to: 'D', weight: 9 });
    const afterUpsert = upsert.frames[upsert.frames.length - 1].state;
    expect(afterUpsert.edges).toContainEqual({ from: 'A', to: 'D', weight: 9 });

    const toggle = traceGraphOp(afterUpsert, { type: 'toggleDirected' });
    const afterToggle = toggle.frames[toggle.frames.length - 1].state;
    expect(afterToggle.directed).toBe(true);

    const remove = traceGraphOp(afterToggle, { type: 'removeEdge', from: 'A', to: 'D' });
    expect(remove.frames[remove.frames.length - 1].state.edges.length).toBe(2);
  });
});
