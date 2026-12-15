# TokenTrim

A free calculator that shows teams what their LLM API bill should be: describe your workload, and see which cheaper models meet your quality bar, which pricing levers (caching, batch, routing) you're missing, and how much you'd save per month. Built for engineers and founders whose API bill grows every month and who never had time to revisit their first model choice.

> Work in progress — Round 1 build for the Meterline brief. Live URL, screenshots, demo video and the Decisions section are added as the week goes on (see BUILD_LOG.md).

## Quick start

```bash
npm install
npm test        # cost-engine tests
npm run lint
npm run typecheck
```

## What's here so far

- `src/lib/pricing.ts`: list prices for 18 models across 6 providers, each traced to `PRICING_SOURCES.md`.
- `src/lib/engine.ts`: deterministic cost engine. No LLM is involved in any number.
- `src/lib/tiers.ts`: quality tiers per task type (being replaced by a sourced table on Day 2).
