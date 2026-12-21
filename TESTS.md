# Tests

Run all tests with:

```bash
npm install
npm test
```

18 tests in 2 files, all run with Vitest. CI (`.github/workflows/ci.yml`) runs lint, type-check and these tests on every push to `main`.

## tests/engine.test.ts — cost engine (13 tests)

| Test | What it covers |
|---|---|
| matches hand-computed list price with no levers | Current monthly cost equals the manual price × tokens calculation |
| caching only reduces the repeated-prefix part of the input | Cache pricing applies to the prefix share only, including the 5% miss assumption |
| batch discount applies only to the batchable share | Batch pricing touches only traffic that can wait 24h |
| gives no batch saving for providers without a batch API | No invented batch savings (e.g. DeepSeek, Together) |
| never double-counts: lever savings add up exactly to current minus optimised | **Proves the levers aren't double-counted** |
| prices caching on the recommended model, not the one being replaced | Caching savings are computed after the downgrade |
| keeps a frontier model when the user requires frontier quality, and routes instead | The quality bar is respected; routing is used instead |
| does not claim caching or batch savings the team already has | "Already caching/batching" means no saving is claimed |
| applies the Meterline discount last, at the documented 20% | Committed capacity is the last step at exactly 20% |
| rejects invalid input | Engine-level validation throws on bad lines |
| says so honestly when a small setup is already efficient | "already_efficient" verdict under $50/month |
| flags high-savings workloads for the Meterline call | "high_savings" verdict over $1,000/month |
| covers six providers with sane prices | Pricing data covers 6 providers with positive prices |

## tests/validate.test.ts — validating untrusted workload JSON (5 tests)

`parseWorkloadLines` validates share links today. It is the same validator the LLM intake output will go through, so these are the output-validation tests.

| Test | What it covers |
|---|---|
| accepts a valid line | Well-formed JSON passes and keeps its values |
| rejects an unknown model and an invalid task instead of guessing | An LLM-style hallucinated model ("gpt-4o") or unknown task is rejected, not mapped |
| rejects shares outside 0..1 and negative or non-numeric volumes | "60" instead of 0.6 and "40k" as a string are rejected |
| rejects non-arrays, empty input and too many lines | Wrong top-level shape, empty input, over 10 lines |
| trims long labels instead of failing | Labels capped at 60 characters |
