# StackTrek v2.3 Architecture

## Overview

StackTrek separates deterministic algorithmic state generation from interactive rendering:

```text
src/
├── engine/               # Pure TypeScript deterministic trace & benchmark engines
│   ├── structures.ts     # 8 DS trace builders (Array, LinkedList, Stack, Queue, BST, Hash, Heap, Graph)
│   ├── hnsw.ts           # 3-layer 2D HNSW vector graph search + exact Recall@K trace
│   ├── retrieval.ts      # Top-K Min-Heap, SVG Trie Layout & Autocomplete, BM25 Inverted Index
│   ├── algorithms.ts     # Sorting (5), Searching (3), Grid Pathfinding + Dual Race, DP (4)
│   ├── benchmarks.ts     # In-browser wall-clock & comparison scaling suites
│   └── challenges.ts     # 10 JS challenges + 2000ms timeout Web Worker orchestrator
├── workers/
│   └── sandbox.worker.ts # Isolated Web Worker executing challenge solutions
├── state/
│   ├── ThemeContext.tsx  # Dark (Obsidian Slate) / Light (Drafting Paper) polarity
│   └── ProgressContext.tsx # LocalStorage persistence + JSON export/import/reset
├── components/
│   ├── common/           # Button, ErrorBoundary, LoadingSpinner
│   ├── layout/           # TopBar, CommandPalette (Cmd/Ctrl+K), Footer, Layout
│   ├── visuals/          # HnswCanvas, TopKHeapTreeCanvas, TrieGraphCanvas, RadialQueue, DualRace
│   └── workbench/        # PlaybackControls, PseudocodeTrace, TelemetryStrip, CodeBlock
├── data/                 # Guided tutorials (8 tracks) & Multi-language Code Atlas (4 langs)
└── pages/                # Route-split React pages + 4 playable mini-games
```

## Key Design Decisions

1. **Deterministic Frame Traces:** Every visualization generates a complete sequence of immutable `frames` upfront. Playback, reverse stepping, slider scrubbing, and keyboard navigation (`Space`, `Left`, `Right`, `R`) index directly into that frame array — eliminating stale `setTimeout` animation races.
2. **Zero-Backend Local-First Persistence:** All mastery, streaks, and best scores persist in `localStorage` under `stacktrek_progress_v2` with portable JSON export/import.
3. **Sandboxed Web-Worker Evaluation:** Coding challenges compile and test user JavaScript inside a dedicated Web Worker terminated automatically after `2000ms` to guard the main UI thread against infinite loops.
