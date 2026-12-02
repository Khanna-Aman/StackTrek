import { describe, expect, it } from 'vitest';
import { runBenchmarkSuite } from '@/engine/benchmarks';

describe('Empirical Benchmark Harness', () => {
  it('runs Top-K, Sorting, and Lookup suites returning valid finite telemetry', () => {
    for (const suite of ['topk', 'sorting', 'lookup'] as const) {
      const report = runBenchmarkSuite(suite, 10);
      expect(report.series.length).toBeGreaterThanOrEqual(2);
      for (const s of report.series) {
        expect(s.points.length).toBe(5);
        for (const pt of s.points) {
          expect(Number.isFinite(pt.ms)).toBe(true);
          expect(pt.ms).toBeGreaterThan(0);
          expect(pt.comparisons).toBeGreaterThan(0);
        }
      }
    }
  });
});
