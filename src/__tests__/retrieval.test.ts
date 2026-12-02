import { describe, expect, it } from 'vitest';
import {
  traceInvertedIndex,
  traceTopKMinHeap,
  traceTrieAutocomplete,
} from '@/engine/retrieval';

describe('AI Retrieval & Ranking Primitives', () => {
  it('Top-K Min-Heap matches exact full-sort Top-K and uses fewer comparisons on N=40, K=4', () => {
    const items = Array.from({ length: 40 }, (_, i) => ({
      id: `doc_${i}`,
      label: `doc_${i}`,
      score: Number((((i * 37) % 97) / 100).toFixed(3)),
    }));

    const trace = traceTopKMinHeap(items, 4);
    expect(trace.finalTopK.map(x => x.id)).toEqual(trace.exactSortedTopK.map(x => x.id));
    expect(trace.finalTopK.map(x => x.score)).toEqual(trace.exactSortedTopK.map(x => x.score));
    expect(trace.heapComparisons).toBeLessThan(trace.fullSortComparisons);
  });

  it('Trie autocomplete returns descending weight matches for prefix and empty on miss', () => {
    const corpus = [
      { term: 'semantic search', weight: 90 },
      { term: 'segment tree', weight: 60 },
      { term: 'sparse retrieval', weight: 95 },
      { term: 'stack frame', weight: 50 },
    ];
    const hit = traceTrieAutocomplete(corpus, 'se', 5);
    expect(hit.suggestions.map(s => s.term)).toEqual(['semantic search', 'segment tree']);

    const miss = traceTrieAutocomplete(corpus, 'zzz', 5);
    expect(miss.suggestions).toEqual([]);
  });

  it('Inverted Index ranks documents containing both rare query terms highest via BM25', () => {
    const docs = [
      { id: 'd1', title: 'BM25 Guide', text: 'Sparse inverted index retrieval' },
      { id: 'd2', title: 'Heap Sorting', text: 'Min heap top k selection' },
      { id: 'd3', title: 'BM25 + Min Heap', text: 'BM25 sparse retrieval with min heap' },
    ];
    const res = traceInvertedIndex(docs, 'bm25 min heap');
    expect(res.results[0].docId).toBe('d3');
    expect(res.results[0].matchedTerms).toEqual(['bm25', 'min', 'heap']);
    expect(res.results.length).toBe(3);
  });
});
