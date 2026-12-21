# Prompts

**Status: the LLM intake is not built in this submission.** No prompt is live and no LLM call is made anywhere in the app. Everything below is the design I would ship next. It is written down so the reviewer can judge the approach, but it has not been tested against a real model, so I make no claims about how well it works.

## Planned intake prompt (system)

```
You convert a description of an LLM workload into JSON. Output JSON only.

Return {"lines": [...]} where each line has:
- label: short name of the job, max 60 chars
- modelId: one of [<list of model ids from src/lib/pricing.ts>], or null if the user did not name a model you can map
- requestsPerMonth: integer; convert "per day" x30, "per week" x4.3
- avgInputTokens, avgOutputTokens: integers; if not stated, estimate and list the field in "inferred"
- task: one of chat | classification | summarisation | code | rag | agentic
- quality: one of frontier | good_enough | cheapest (default good_enough)
- cachedPrefixShare: 0..1 (a "long system prompt" or shared context suggests 0.5-0.8)
- batchableShare: 0..1 (nightly/offline jobs = 1, live chat = 0)
- inferred: list of field names you estimated rather than read from the text

Never invent prices or savings. If the text is not about an LLM workload, return {"lines": []}.
```

## Planned output handling

- The response is parsed as JSON. Each line then goes through `parseWorkloadLines` (`src/lib/validate.ts`), which is already built and tested. That rejects unknown models, out-of-range shares, wrong types and more than 10 lines.
- A `modelId` of `null` makes the user pick a model in the form. It is never mapped silently.
- Fields listed in `inferred` are highlighted in the form, and the user confirms them before any cost is calculated.
- On a timeout, an error or invalid JSON, the app falls back to the manual form with a clear message.

## Why it's written this way

- The model only fills in fields. Prices and recommendations stay in deterministic code, so an LLM error can't produce a wrong saving, only a wrong input that the user can see and fix.
- A closed list of model IDs, plus `null`, stops the model from inventing models.
- The `inferred` field makes the uncertainty visible to the user instead of hiding it.

## What I tried that didn't work

Nothing has been tried against a live model yet. See RETRO.md question 3.
