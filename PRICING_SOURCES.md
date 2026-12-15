# Pricing sources

All prices are USD per 1M tokens, standard (non-batch) tier, list price. They are stored in `src/lib/pricing.ts`.

## OpenAI
- gpt-6.3-astra: input $8.00 / cached input $0.40 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- gpt-6.2-sol: input $2.00 / cached input $0.10 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- gpt-6.1-terra: input $1.00 / cached input $0.05 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- gpt-6-luna: input $0.10 / cached input $0.01 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Prompt caching: no separate write charge; cached reads at the "cached input" price above — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Batch API: 50% off input, cached input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-15

## Anthropic
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Haiku 5.5 (prompts up to 100k tokens): input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Prompt caching (5-minute): write $5 / read $0.20 (Opus 5.5); write $2.50 / read $0.10 (Sonnet 5.5); write $0.125 / read $0.01 (Haiku 5.5) per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Batch API: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Not modelled: Haiku 5.5's higher price above 100k-token prompts ($0.50 / $2.50). The form caps average input at 100k tokens per request for now.

## Google (Gemini API, paid tier, prompts ≤200k tokens)
- gemini-3.1-pro-preview: input $2.00 / output $12.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- gemini-3.5-flash: input $1.50 / output $9.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- gemini-3.1-flash-lite: input $0.25 / output $1.50 per 1M tokens (text) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Context caching: read $0.20 (Pro) / $0.15 (Flash) / $0.025 (Flash-Lite) per 1M tokens, plus hourly storage — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Batch mode: 50% of standard price — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Not modelled yet: per-hour cache storage. At the request volumes where caching matters it is small relative to token spend; documented as an assumption.

## Mistral
- Mistral Large 4: input $0.70 / cached input $0.07 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Ministral 3 3B: input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Batch processing: 50% off — https://mistral.ai/pricing — checked 2026-12-15
- Note: the main pricing page (https://mistral.ai/pricing) quotes Mistral Large at $0.50 / $1.50 without naming a version; the docs table above names Large 4 explicitly, so the engine uses the docs table.

## DeepSeek
- deepseek-v4-pro: input $1.32 (cache miss) / $0.044 (cache hit) / output $3.96 per 1M tokens, peak hours — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- deepseek-flash (DeepSeek-V4.1-Flash): input $0.30 (cache miss) / $0.006 (cache hit) / output $1.20 per 1M tokens, peak hours — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- Off-peak prices are half of peak; the engine uses peak prices as the conservative case. No batch API is listed. DeepSeek publishes only two API models, so it has no separate mid tier.

## Together AI (hosted open-weight provider)
- Qwen3.5 9B (open weights): input $0.17 / output $0.25 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Qwen3.6-Plus: input $0.50 / output $3.00 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Qwen4 Max: input $1.50 / cached input $0.075 / output $4.50 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- No batch price is visible in the serverless table, so no batch discount is applied.
- Why Together and not Groq: Groq's model page lists its Llama models as "contact sales" with no public per-token price (https://console.groq.com/docs/models, checked 2026-12-15), so they can't be cited.
