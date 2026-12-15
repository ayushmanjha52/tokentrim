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
