# TokenTrim

TokenTrim is a free calculator that shows what your LLM API bill should be. You describe your workload, and it shows which cheaper models meet your quality bar, which pricing levers (routing, prompt caching, batch) you're missing, and how much you'd save each month. It's for engineers and founders whose API bill keeps growing and who never had time to revisit the model they picked at launch.

**Live:** https://ayushmanjha52.github.io/tokentrim/

> **Status: partial submission.** The deterministic cost engine, the multi-line workload form (saved across reloads), the results page and share links work. The LLM plain-English intake, the lead-capture backend with transactional email, and the dynamic Open Graph image are **not built**. Customer conversations were not done (see CUSTOMER_CONVERSATIONS.md). BUILD_LOG.md is honest about the days with no work.

## Screenshots

![Workload form](docs/screenshots/1-form.jpg)
![Report: headline numbers and savings by lever](docs/screenshots/2-report.jpg)
![Per-line breakdown with the top three options](docs/screenshots/3-line-options.jpg)
![Mobile view](docs/screenshots/4-mobile.jpg)

Demo video: not recorded.

## Quick start

```bash
npm install
npm test          # 18 Vitest tests (cost engine + input validation)
npm run lint
npm run typecheck
npm run build     # bundles src/web/main.ts into docs/app.js
python3 -m http.server -d docs 8080   # then open http://localhost:8080
```

**Deploy:** the site is static. GitHub Pages serves the `docs/` folder on `main`. Any static host (Netlify, Cloudflare Pages, Vercel) works the same way: build command `npm run build`, publish directory `docs`.

**Environment variables:** none in this build. The planned LLM intake would need `GEMINI_API_KEY` on a serverless function only, never in the client bundle.

## What works

- **Workload input:** several lines, each with model (18 models from OpenAI, Anthropic, Google, Mistral, DeepSeek and Together AI, including open-weight Qwen), requests/month, input and output tokens, task type, quality requirement, repeated-prefix share and batchable share. State persists in `localStorage`.
- **Cost engine** (`src/lib/engine.ts`): current cost, then downgrade → routing → caching → batch → committed capacity, applied in that order. Each lever is priced on top of the previous ones, so savings are never counted twice (there's a test that proves it).
- **Results:** headline spend, optimised spend and annual savings; savings by lever; per-line change with a reason; top three model options with tier and trade-off; an honest "already efficient" message under $50/month; a Meterline call-out over $1,000/month.
- **Share link:** the report URL carries only models and volumes (no email or company), and it is validated on load.

## Decisions

1. **Static site with a vanilla TypeScript front end instead of Next.js.** With little time left, a static bundle (17 KB, built with esbuild) meant no server to run, fast mobile loads, and free hosting. The cost is no server-side rendering and therefore no dynamic Open Graph image.
2. **Deterministic engine, no LLM anywhere in the numbers.** Every saving traces back to a list price in PRICING_SOURCES.md. An LLM would only ever fill in the form, and the user reviews its output first.
3. **Fixed lever order: downgrade first, committed capacity last.** Caching priced on a model you're about to replace isn't a real saving, so caching and batch are priced on the recommended model. The Meterline discount comes last so users can see what they'd save on their own.
4. **Routing only when the current model is kept.** If a line already moves to a cheaper model, routing part of its traffic to a small model would mostly re-count the same saving. So routing applies only to "must stay frontier" lines (30% of chat/RAG and 20% of code/agentic requests).
5. **Share links encode the workload in the URL hash instead of storing reports.** There's no database in this build, and the hash never reaches a server, so nothing personal is stored. The downside is long URLs and no unique report IDs.

## Repo map

- `src/lib/pricing.ts`: list prices (data only). Sources are in PRICING_SOURCES.md.
- `src/lib/tiers.ts`: quality tiers per task. Reasoning is in MODEL_TIERS.md.
- `src/lib/engine.ts`: the cost engine.
- `src/lib/validate.ts`: schema validation for untrusted workload JSON (share links; LLM output later).
- `src/web/main.ts`: the page.
- `docs/`: the built site served by GitHub Pages.
