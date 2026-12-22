# CLAUDE.md

Guidance for Claude Code (and other AI agents via the AGENTS.md symlink) working in this repo.

## What this is

CryptoViz (repo name `encryption-visualizer`, GitHub forbiddenlink/encryption-visualizer) -
an interactive educational web app that visualizes cryptographic algorithms step by step:
AES-128 (FIPS 197), RSA key generation, ECC, Diffie-Hellman, hash functions, HMAC, digital
signatures, padding schemes, password hashing, TLS, and cryptanalysis, plus a glossary,
quizzes, and guided learning paths.

**The real application lives in the nested `encryption-visualizer/` subdirectory**, not at
this repo root. Run all commands below from inside that subdirectory. The outer root holds
only deploy config (`vercel.json`, `release-please-config.json`, `renovate.json`) plus this
file and a pointer README - the ~20 stale planning/status markdown files that used to live
here (and the duplicate copies that used to sit in the nested app's own docs subfolder) were
removed as frozen,
unmaintained snapshots (all dated to a single day, superseded by this file and the code).
Treat the code in `encryption-visualizer/src/` as the source of truth.

## Stack (in `encryption-visualizer/`)

- pnpm (`pnpm-lock.yaml`), React 19, TypeScript ~6.0, Vite 8
- Tailwind CSS 4, Zustand for state, `react-router-dom` v7 (lazy-loaded routes), Framer
  Motion for animation
- PostHog (`posthog-js`) for analytics, Sentry (`@sentry/browser`) for errors. Both load lazily
  and stay off on localhost or without their env var
- `vite-plugin-pwa` (PWA support)
- ESLint (flat config, `eslint.config.js`: `@eslint/js`, `typescript-eslint`,
  `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, `eslint-plugin-react-refresh`) +
  Prettier (`.prettierrc`)
- Vitest for unit tests, Playwright for e2e (`e2e/`)

## Commands

Run from the nested `encryption-visualizer/` directory:

```bash
pnpm install
pnpm run dev          # Vite dev server
pnpm run build        # tsc -b && vite build && prerender every route
pnpm run lint         # ESLint
pnpm run preview      # preview a production build
pnpm test             # vitest (watch)
pnpm run test:run     # vitest run (single run)
pnpm run test:ui      # vitest UI
pnpm run test:e2e     # playwright test
pnpm run test:e2e:ui  # playwright test --ui
```

## Layout (inside the nested `encryption-visualizer/` dir)

- `src/lib/crypto/` - the actual algorithm implementations, one file (+ co-located
  `.test.ts`) per topic: `aes.ts`, `rsa.ts`, `ecc.ts`, `diffie-hellman.ts`, `hash.ts`,
  `hmac.ts`, `signatures.ts`, `padding.ts`, `password-hashing.ts`, `block-modes.ts`,
  `cryptanalysis.ts`, `tls.ts`, `post-quantum.ts`. `aes-trace.ts` and `rsa-trace.ts` build the
  "Work it out" questions. Use `random.ts` for randomness, never `Math.random`
- `src/pages/` - one page per algorithm/topic (`AESPage.tsx`, `RSAPage.tsx`, `ECCPage.tsx`,
  etc.), plus `HomePage.tsx`, `ComparePage.tsx`, `LearningPathsPage.tsx`, `GlossaryPage.tsx`,
  `WhyPage.tsx`, `AboutPage.tsx`
- `src/router/` - `routes.ts` (route path constants) and `index.tsx` (the router, lazy-loads
  every page except `HomePage`)
- `src/store/` - Zustand stores: `themeStore`, `progressStore`, `visualizationStore`,
  `compareStore`, `accessibilityStore`, `toastStore`
- `src/components/{compare,controls,educational,layout,learning,seo,ui,
  visualizations}/` - shared UI, organized by concern
- `src/data/quizzes/` - quiz content
- `src/lib/analytics.ts` - every event the app sends. Never add text a learner typed
- `src/hooks/`, `src/lib/types/`, `src/lib/cipher-lab.ts`, `src/lib/motionFeatures.ts`,
  `src/index.css`
- `src/test/` - test setup/utilities
- `e2e/` - Playwright specs. A run rewrites the tracked images in
  `design-research/screenshots/states/`; restore them unless the change is intended
- `vercel.json` (outer root) - the one Vercel uses: build commands, rewrites and security
  headers, including the enforced CSP. A new third-party host must be added to that CSP. The
  nested `vercel.json` is not used

## Env vars

`VITE_POSTHOG_KEY`, `VITE_POSTHOG_HOST`, `VITE_SENTRY_DSN` (all read via `import.meta.env` in the nested app).

## CI

`.github/workflows/ci.yml` at the repo root, on Node 22: a `ci` job (lint, `pnpm run test:run`,
build) and an `e2e` job in three shards. Only `ci` is required to merge, so check `e2e` too.
GitHub ignores the copy inside the nested dir. Merging to `main` deploys to production.

## Gotchas

- Root-level `.env.local` and the nested `encryption-visualizer/.env.local` are separate
  files; the app only reads the nested one at build/runtime.
