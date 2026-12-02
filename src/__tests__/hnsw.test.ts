import { describe, expect, it } from 'vitest';
import { buildDemoHnswGraph, traceHNSWSearch } from '@/engine/hnsw';

describe('2D HNSW Hierarchical Vector Search Engine', () => {
  it('constructs a 3-layer graph with L2 subset of L1 subset of L0', () => {
    const graph = buildDemoHnswGraph();
    expect(graph.points.length).toBe(36);
    const l2Count = graph.points.filter(p => p.maxLayer >= 2).length;
    const l1Count = graph.points.filter(p => p.maxLayer >= 1).length;
    expect(l2Count).toBeGreaterThanOrEqual(4);
    expect(l1Count).toBeGreaterThan(l2Count);
    expect(graph.edgesByLayer[0].length).toBeGreaterThan(graph.edgesByLayer[2].length);
  });

  it('retrieves exact nearest neighbors with fewer distance evaluations than brute-force', () => {
    const graph = buildDemoHnswGraph();
    const trace = traceHNSWSearch(graph, { x: 74, y: 74 }, 4, 10);
    expect(trace.retrievedIds.length).toBe(4);
    expect(trace.recallAtK).toBeGreaterThanOrEqual(0.75);
    expect(trace.distanceEvals).toBeLessThan(trace.bruteForceEvals);
    const lastFrame = trace.frames[trace.frames.length - 1];
    expect(lastFrame.phase).toBe('done');
    expect(lastFrame.layerDrops).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ fromLayer: 2, toLayer: 1 }),
        expect.objectContaining({ fromLayer: 1, toLayer: 0 }),
      ])
    );
  });
});
