# Model quality tiers

Tiers per task type, as implemented in `src/lib/tiers.ts`:

- **Tier 1:** frontier quality for this task
- **Tier 2:** good enough for most production use of this task
- **Tier 3:** fine for simple or tolerant cases only

A user's quality requirement maps to the tiers allowed: "must stay frontier" = tier 1 only, "good enough is fine" = tiers 1–2, "cheapest that works" = tiers 1–3.

## Base rule (judgment, documented)

Tier follows each provider's own size class: flagship = 1, mid = 2, small = 3. The provider's own docs position each model this way:

- OpenAI — https://developers.openai.com/api/docs/models
- Anthropic — https://platform.claude.com/docs/en/about-claude/models/overview
- Google — https://ai.google.dev/gemini-api/docs/models
- Mistral — https://docs.mistral.ai/getting-started/models/models_overview/
- DeepSeek — https://api-docs.deepseek.com/quick_start/pricing
- Together AI (Qwen) — https://www.together.ai/models

For **classification/extraction** and **summarisation**, smaller models are moved up one tier (small → 2, mid → 1). These tasks are short and well-specified, and providers themselves recommend their small models for them (for example, the model-selection guidance on the Anthropic and OpenAI model pages above). This is the main judgment call in the table.

## Overrides

| Model | Task(s) | Tier | Why |
|---|---|---|---|
| DeepSeek V4.1 Flash | chat, code, RAG | 2 (instead of 3) | Positioned by DeepSeek as its general-purpose model; strong for its price on public leaderboards such as LMArena (https://lmarena.ai/leaderboard). Judgment: treated as mid-tier, not small. |
| Mistral Large 4 | code, agentic | 2 (instead of 1) | A low-cost flagship, but behind the top closed models on public coding and agentic leaderboards such as SWE-bench (https://www.swebench.com/) and LMArena. Judgment: not frontier for these tasks. |
| Qwen4 Max (Together) | code, agentic | 2 (instead of 1) | Same reasoning as Mistral Large 4. |
| DeepSeek V4 Pro | code, agentic | 2 (instead of 1) | Same reasoning; added on Day 6 after the Day 1 build recommended it in place of Claude Opus for "frontier" agentic work. |
| Ministral 3 3B | summarisation | 3 (no move up) | 3B parameters is too small for long-document summarisation, even though it's fine for tagging. Judgment. |

## Where I used judgment

- The size-class rule is a proxy. I didn't run my own evaluations, and leaderboard positions change month to month.
- The Day 1 build suggested replacing Claude Opus with DeepSeek V4 Pro for a "frontier" agentic job. I fixed that on Day 6 with the DeepSeek V4 Pro override above: a cross-provider swap for frontier agentic work needs evidence I don't have. Flagships stay tier 1 only where they are clearly frontier for that task.
- Preview models (Gemini 3.1 Pro preview) keep their tier, but the UI flags them as preview in the trade-off column.
