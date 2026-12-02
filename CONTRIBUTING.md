# Contributing to StackTrek

StackTrek is structured around pure deterministic simulation engines (`src/engine/`) separated cleanly from the React presentation layer (`src/pages/`, `src/components/`).

## Local Development

```bash
npm ci
npm run dev
```

## Verification Checks (Required Before PR)

All four checks run automatically in GitHub Actions (`.github/workflows/ci.yml`) on every PR and push to `master`:

```bash
npm run typecheck   # Strict tsc --noEmit
npm run lint        # ESLint with --max-warnings 0
npm run test        # Vitest unit, engine, and UI regression suite
npm run build       # Production Vite bundle check
```

## Architecture Conventions

- **Pure Trace Engines:** New algorithms or data structure traces belong in `src/engine/` returning deterministic frame arrays so they are directly testable in Vitest without DOM mocking.
- **No Placeholders or Fake Data:** Never ship `"Coming Soon"` stubs, `window.alert()`, or fabricated usage numbers.
- **Theme Tokens:** Always style against `styled-components` `theme.colors.*` tokens (`darkTheme` & `lightTheme` in `src/styles/theme.ts`) so both dark and light modes preserve contrast.
