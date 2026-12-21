# Architecture

## System diagram (as built)

```
 Browser (GitHub Pages, static)
 ┌──────────────────────────────────────────────────────────────┐
 │ docs/index.html + docs/app.js (bundled from src/web/main.ts)│
 │                                                              │
 │  Workload form ──► localStorage (persists across reloads)    │
 │        │                                                     │
 │        ▼                                                     │
 │  parseWorkloadLines()  (src/lib/validate.ts, schema checks)  │
 │        │                                                     │
 │        ▼                                                     │
 │  analyseWorkload()     (src/lib/engine.ts, deterministic)    │
 │     uses MODELS (pricing.ts) + tierFor() (tiers.ts)          │
 │        │                                                     │
 │        ▼                                                     │
 │  Report: KPIs, lever chart, per-line, top-3 options          │
 │        │                                                     │
 │        ▼                                                     │
 │  Share link: #r=<base64url(models + volumes)>                │
 └──────────────────────────────────────────────────────────────┘
```

## Planned additions (not built)

```
 Browser ──POST /api/intake (text ≤1,500 chars)──► Serverless fn ──► Gemini (JSON mode)
                                                     │  per-IP rate limit, daily $ cap
                                                     ▼
                                     parseWorkloadLines() ── invalid ──► manual form + message
 Browser ──POST /api/lead──► Serverless fn ──► Supabase (leads, reports) ──► Resend email
 Crawler ──GET /r/:id/og.png──► OG image route (savings figure)
```

## Data flow: plain-English input to final report

1. **Today:** the user fills in the form directly. The plain-English box is shown but disabled, with a message pointing to the form.
2. Every edit is saved to `localStorage` and the workload is re-validated by `parseWorkloadLines`. That function rejects unknown models, invalid task types, shares outside 0–1, and negative or non-numeric volumes, and caps the input at 10 lines.
3. `analyseWorkload` runs each line through the levers in a fixed order: downgrade → routing → caching → batch → committed capacity. Each lever is priced on the state left by the previous one, so lever savings always add up exactly to current minus optimised cost (tested).
4. The report is rendered from the result. The share link encodes only models and volumes. When someone opens it, the data goes through the same validator before anything is computed.
5. **Planned:** an LLM turns the description into the same JSON shape. The same validator checks it, and the user reviews the fields (inferred ones marked) before the engine runs.

## Why this stack

- **Vanilla TypeScript + esbuild, static hosting.** I had one evening, so I wanted the smallest thing that could be correct: one 17 KB bundle, no framework runtime, good mobile performance, and free GitHub Pages hosting. The engine and validator are framework-free modules, so they could move into a Next.js app later without changes.
- **TypeScript in strict mode** with `noUncheckedIndexedAccess`. Money logic is where silent `undefined`s hurt.
- **Vitest** for fast unit tests of pure functions. **ESLint** plus `tsc --noEmit` in CI.

## Keeping LLM cost and latency bounded (design for the planned intake)

- The LLM is used only to parse a description into fields, never for prices or recommendations.
- Input is capped at 1,500 characters. Output is capped (about 600 tokens) and uses JSON mode against a schema.
- A small, cheap model (e.g. Gemini Flash-Lite) costs well under $0.001 per parse.
- Rate limit per IP: 5 parses per 10 minutes. A global daily counter stops parsing at a hard $2/day, under the $5 cap. When the cap is hit, the box shows "AI intake is paused for today, please use the form" and the tool keeps working.
- 8-second timeout. On a timeout, an error or invalid JSON, it falls back to the manual form.

## What I'd change for 10,000 reports a day

- Move report computation into a shared package used by both the client and an API, and store each report under a short ID (a Postgres row with a JSONB workload). That gives clean URLs and server-rendered OG images.
- Cache the OG images on a CDN, keyed by report ID.
- Put the intake behind a queue only if LLM latency becomes the bottleneck. At 10k/day that's about 7 per minute, which one serverless function handles. Watch the daily-spend counter instead.
- Load prices from a versioned JSON file with a check date. A nightly job diffs the providers' pricing pages and opens a PR, so prices don't go stale.
