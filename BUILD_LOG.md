# Build log

## Day 1 — 2026-12-15
**Hours worked:** 2 (AI-assisted; see RETRO.md for how)
**Shipped today:** Read the brief and split it into a 6-day plan. Collected list prices from the official pricing pages of OpenAI, Anthropic, Google, Mistral, DeepSeek and Together AI into `src/lib/pricing.ts` and `PRICING_SOURCES.md`. Built the deterministic cost engine (`src/lib/engine.ts`): current cost, model downgrade, routing, prompt caching, batch, and a 20% committed-capacity step, applied in a fixed order so savings can't be counted twice. First pass of quality tiers (`src/lib/tiers.ts`). 13 Vitest tests, ESLint, strict TypeScript and a GitHub Actions workflow.
**Learned:** Lever order matters more than I expected: caching savings priced on the model you are about to replace are fake, so the engine prices caching only after the model choice. DeepSeek has only two API models, and Groq doesn't publish Llama per-token prices, so I host the open-weight option on Together instead.
**Stuck on:** The tier table is still too coarse. On a test workload it suggested replacing Claude Opus with DeepSeek V4 Pro for a "frontier" agentic job, which nobody managing a real budget would accept without evidence.
**Tomorrow:** Benchmark-backed MODEL_TIERS.md and tiers per task; prefer same-provider swaps unless the saving is large; start the Next.js app and the workload form.

Assumptions made today (no questions allowed, so written down here):
- 5% of cached-prefix reads miss and pay the write price (or full input price where there is no write charge).
- Routing sends 30% of chat/RAG and 20% of code/agentic requests to the same provider's small model, and only when the line keeps its current model.
- Caching and batch stack on the batchable share where both are offered.
- DeepSeek prices use peak hours.

## Day 2 — 2026-12-16
**Hours worked:** 0
**Shipped today:** Nothing. I was travelling and away from my laptop.
**Learned:** —
**Stuck on:** —
**Tomorrow:** —

## Day 3 — 2026-12-17
**Hours worked:** 0
**Shipped today:** Nothing. Still travelling.
**Learned:** —
**Stuck on:** —
**Tomorrow:** —

## Day 4 — 2026-12-18
**Hours worked:** 0
**Shipped today:** Nothing. Travelling, and time went to other job applications.
**Learned:** —
**Stuck on:** —
**Tomorrow:** —

## Day 5 — 2026-12-19
**Hours worked:** 0
**Shipped today:** Nothing. I didn't come back to the project (also 0 hours on 2026-12-20).
**Learned:** —
**Stuck on:** —
**Tomorrow:** Submit whatever works on the deadline day rather than nothing.

## Day 6 — 2026-12-21
**Hours worked:** 4 (AI-assisted)
**Shipped today:** Cut scope to what could ship in one evening: a static vanilla-TypeScript page on top of the existing engine. It has a multi-line workload form saved in `localStorage`; a results page with headline numbers, savings by lever, a per-line change with a reason, and the top three options; an honest "already efficient" state; and a share link that carries only models and volumes. Added `src/lib/validate.ts`, which validates untrusted workload JSON, plus 5 tests for it (18 tests total). Deployed on GitHub Pages. Wrote all the required Markdown files, marking clearly what isn't built.
**Learned:** A schema validator written for share links is exactly what LLM intake output would need too, so the AI feature now has its safety net in place before the AI exists. Also: losing 4 of 6 days is not recoverable in an evening. The honest move is to cut scope and say so.
**Stuck on:** No LLM key or email/database accounts were set up in time, so the plain-English intake, lead capture with transactional email, rate limiting, and the dynamic Open Graph image are not built.
**Tomorrow:** If shortlisted: add a serverless intake endpoint (Gemini with JSON output, validated by `parseWorkloadLines`, with a per-IP rate limit and a daily spend cap), a Supabase leads table with Resend email, and an OG image route.
