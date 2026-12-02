import { describe, expect, it } from 'vitest';
import { CHALLENGES } from '@/engine/challenges';

describe('Challenge Reference Solutions', () => {
  it.each(CHALLENGES)('reference solution passes all test cases for $id', spec => {
    const factory = new Function(
      `${spec.referenceSolution}\nreturn ${spec.functionName};`
    ) as () => (...args: unknown[]) => unknown;
    const fn = factory();

    for (const tc of spec.testCases) {
      const cloned = JSON.parse(JSON.stringify(tc.args)) as unknown[];
      const actual = fn(...cloned);
      expect(actual).toEqual(tc.expected);
    }
  });
});
