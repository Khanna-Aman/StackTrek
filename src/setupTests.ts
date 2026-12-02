import '@testing-library/jest-dom';

function createMemoryStorage(): Storage {
  let store: Record<string, string> = {};
  return {
    get length() {
      return Object.keys(store).length;
    },
    clear() {
      store = {};
    },
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    key(index: number) {
      return Object.keys(store)[index] ?? null;
    },
    removeItem(key: string) {
      delete store[key];
    },
    setItem(key: string, value: string) {
      store[key] = String(value);
    },
  };
}

if (typeof window !== 'undefined' && typeof window.localStorage?.clear !== 'function') {
  const mem = createMemoryStorage();
  Object.defineProperty(window, 'localStorage', { value: mem, configurable: true });
  Object.defineProperty(globalThis, 'localStorage', { value: mem, configurable: true });
}

if (typeof window !== 'undefined') {
  window.scrollTo = () => {};
}
