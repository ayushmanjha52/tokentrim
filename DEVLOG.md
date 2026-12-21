# Dev log

Technical notes that complement BUILD_LOG.md (the day-by-day log). This file records how the code changed and why. CI has been green on every commit since the cost engine landed on 2026-12-15.

## 2026-12-15 — engine

- Scaffolded a strict TypeScript project with ESLint, Vitest and a GitHub Actions workflow (lint, type-check, tests on every push to main). The first four CI runs failed while the project was being scaffolded; CI is green from the engine commit onward.
- `src/lib/pricing.ts`: list prices for 18 models across 6 providers, data only, each traced to PRICING_SOURCES.md.
- `src/lib/engine.ts`: levers are applied in a fixed order (downgrade, routing, caching, batch, committed). Each lever is priced on the state left by the previous one, so lever savings sum exactly to current minus optimised cost. This is covered by a test.
- `src/lib/tiers.ts`: first-pass quality tiers based on size class, with overrides.

## 2026-12-16 to 2026-12-20

No code changes (see BUILD_LOG.md).

## 2026-12-21 — web page, validation, deploy

- `src/lib/validate.ts`: `parseWorkloadLines` validates untrusted JSON (share links now, LLM intake output later). It never throws and returns every error it finds. Five tests.
- `src/lib/tiers.ts`: DeepSeek V4 Pro moved to tier 2 for code and agentic tasks, so the engine no longer swaps a frontier Claude Opus line to it.
- `src/web/main.ts`: vanilla TypeScript page bundled with esbuild into `docs/app.js` (about 17 KB). The form state persists in localStorage. The report shows headline numbers, a lever chart, per-line results and top-3 options. Share links are base64url in the URL hash and carry models and volumes only.
- ESLint was linting the minified bundle (35 `no-undef` errors); `docs/` is now ignored.
- Deployed with GitHub Pages from `docs/` on `main`.

## Not built

LLM plain-English intake, lead capture backend (database, transactional email, rate limiting, spend cap), dynamic Open Graph image, demo video. See README.md and ARCHITECTURE.md for the planned design.
