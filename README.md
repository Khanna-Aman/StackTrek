<div align="center">

# StackTrek

**A zero-backend, deterministic workbench for inspecting data structures, algorithms, AI retrieval primitives, and empirical complexity scaling.**

[![Live Demo](https://img.shields.io/badge/Live%20Workbench-Netlify-0E7490?style=for-the-badge)](https://stacktrek-app.netlify.app/)
[![CI](https://img.shields.io/github/actions/workflow/status/Khanna-Aman/StackTrek/ci.yml?branch=master&label=CI&style=for-the-badge)](https://github.com/Khanna-Aman/StackTrek/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](./LICENSE)

</div>

---

## Live Workbench

**[stacktrek-app.netlify.app](https://stacktrek-app.netlify.app/)**

No sign-up, backend, or API keys required. Every visualization, Web-Worker coding challenge, and benchmark runs locally in your browser with state persisted in `localStorage` (plus JSON export/import).

---

## Implemented Modules

| Track | Implemented Scope | Details |
|---|---|---|
| **Data Structures (`/structures`)** | **8 Interactive Workbenches** | Array, Linked List (singly/doubly), Stack, Circular Queue, Binary Search Tree, Hash Table (chaining & linear probing), Binary Heap (Min/Max), Weighted Graph (adjacency list + matrix). Synchronized with Step Scrubber (`Space`, `←/→`, `R`) & live pseudocode trace. |
| **AI Retrieval & Ranking (`/retrieval`)** | **3 Search/RecSys Primitives** | **Top-K Min-Heap Streamer** (`O(N log K)` vs `O(N log N)` full sort comparison counter), **Weighted Trie Autocomplete**, and **BM25 Inverted Index** posting-list scorer. |
| **Algorithms (`/algorithms`)** | **16 Traces Across 4 Tracks** | Sorting (Bubble, Insertion, Merge, Quick, Heap), Searching (Linear, Binary, Jump), Interactive Grid Pathfinding (BFS, DFS, Dijkstra, A*), and Dynamic Programming (Fibonacci, 0/1 Knapsack, LCS, Kadane). |
| **Empirical Benchmark Lab (`/benchmarks`)** | **3 Live Scaling Suites** | Measures real wall-clock duration (ms) and exact comparison counts in-browser (`Top-K Heap vs Full Sort`, `Sorting Scaling`, `Lookup Latency`) with CSV export. |
| **Sandboxed JS Challenges (`/challenges`)** | **10 Algorithmic Problems** | Runs user JavaScript inside an isolated Web Worker (`src/workers/sandbox.worker.ts`) with a `2000ms` timeout kill-switch and deep-equality test diffing. |
| **Guided Tutorials & Code Atlas** | **8 Tracks × 4 Languages** | Interactive knowledge-check tutorials (`/tutorials`) + Python, TypeScript, C++, and Java implementations (`/code-examples`). |
| **Playable Mini-Games (`/games`)** | **4 Interactive Games** | Tower of Hanoi (with recursive auto-solver), Hidden Array Binary Search, Distribution-Aware Sorting Race, and Interactive BST Builder. |

---

## Tech Stack & Engineering Posture

- **Frontend:** React 18, TypeScript (`strict: true`), Vite 6, Styled Components (Obsidian Slate dark default + Warm Drafting Paper light mode), custom SVG diagrams, `⌘K` Command Palette.
- **Execution & Testing:** Isolated Web Worker sandbox (`2000ms` timeout), Vitest + React Testing Library unit/engine/UI regression suite.
- **Security & Governance:** Zero backend/secrets, CSP & HTTP hardening headers in [netlify.toml](./netlify.toml), [SECURITY.md](./SECURITY.md), [CONTRIBUTING.md](./CONTRIBUTING.md), [Architecture Notes](./docs/architecture.md), and SHA-pinned GitHub Actions [CI](./.github/workflows/ci.yml).

---

## Run Locally

```bash
git clone https://github.com/Khanna-Aman/StackTrek.git
cd StackTrek
npm ci
npm run dev
```

### Verification Commands

```bash
npm run typecheck   # Strict tsc --noEmit
npm run lint        # ESLint (--max-warnings 0)
npm run test        # Vitest suite
npm run build       # Production Vite bundle
```

---

## License

MIT — see [LICENSE](./LICENSE).
