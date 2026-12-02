# Security Policy

## Architecture & Attack Surface

StackTrek v2.0 is a 100% static, zero-backend client-side React + TypeScript application deployed on Netlify. There is no server, external database, authentication provider, or shipped API key.

| Control | Implementation |
|---|---|
| **No Secrets / Zero Backend** | Zero Firebase/backend credentials or user accounts. Progress persists locally in `localStorage` (`stacktrek_progress_v2`, `stacktrek_theme`). |
| **Sandboxed Code Execution** | JavaScript challenge solutions execute inside an isolated Web Worker (`src/workers/sandbox.worker.ts`) with a hard `2000ms` timeout (`worker.terminate()`). |
| **Content Security Policy** | Configured in `netlify.toml` (`default-src 'self'`, `worker-src 'self' blob:`, `object-src 'none'`, `frame-ancestors 'none'`). `script-src` permits `'unsafe-eval'` strictly for the Web Worker `new Function()` sandbox; no inline `<script>` tags exist (`public/theme-init.js` is externalized). |
| **HTTP Hardening Headers** | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and restrictive `Permissions-Policy`. |
| **CI/CD Least Privilege** | `.github/workflows/ci.yml` uses `permissions: contents: read` and SHA-pinned GitHub Actions. |

## Reporting a Vulnerability

Please report security findings privately via a [GitHub Security Advisory](../../security/advisories/new) with reproduction details rather than opening a public issue.
