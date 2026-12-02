interface WorkerPayload {
  code: string;
  functionName: string;
  testCases: { args: unknown[]; expected: unknown; description: string }[];
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, idx) => deepEqual(item, b[idx]));
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a as Record<string, unknown>);
    const keysB = Object.keys(b as Record<string, unknown>);
    if (keysA.length !== keysB.length) return false;
    return keysA.every(k =>
      deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])
    );
  }
  return false;
}

function cloneArg<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

self.onmessage = (event: MessageEvent<WorkerPayload>) => {
  const { code, functionName, testCases } = event.data;
  const t0 = performance.now();

  let userFn: ((...args: unknown[]) => unknown) | null = null;
  try {
    const factory = new Function(
      `${code}\nif (typeof ${functionName} !== 'function') { throw new Error('Function "${functionName}" is not defined.'); }\nreturn ${functionName};`
    );
    userFn = factory() as (...args: unknown[]) => unknown;
  } catch (err) {
    self.postMessage({
      allPassed: false,
      results: [],
      runtimeMs: Number((performance.now() - t0).toFixed(2)),
      compileError: err instanceof Error ? err.message : String(err),
    });
    return;
  }

  const results = testCases.map((tc, index) => {
    try {
      const clonedArgs = cloneArg(tc.args);
      const actualVal = userFn!(...clonedArgs);
      const passed = deepEqual(actualVal, tc.expected);
      return {
        index,
        description: tc.description,
        passed,
        expected: JSON.stringify(tc.expected),
        actual: actualVal === undefined ? 'undefined' : JSON.stringify(actualVal),
      };
    } catch (err) {
      return {
        index,
        description: tc.description,
        passed: false,
        expected: JSON.stringify(tc.expected),
        actual: 'Runtime Error',
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });

  const allPassed = results.every(r => r.passed);
  self.postMessage({
    allPassed,
    results,
    runtimeMs: Number((performance.now() - t0).toFixed(2)),
  });
};
