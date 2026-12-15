import type { ModelPrice, ProviderId } from "./types";

/**
 * List prices in USD per 1M tokens, checked 2026-12-15.
 * Every number here is traced to an official page in PRICING_SOURCES.md.
 * Keep this file data-only so a price change is a one-line diff.
 */
export const PRICES_CHECKED_ON = "2026-12-15";

export const MODELS: readonly ModelPrice[] = [
  // OpenAI — cached input has no separate write charge; Batch API is 50% off.
  { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", size: "flagship", input: 8, output: 40, cacheRead: 0.4, batchDiscount: 0.5 },
  { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", size: "mid", input: 2, output: 10, cacheRead: 0.1, batchDiscount: 0.5 },
  { id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", size: "mid", input: 1, output: 5, cacheRead: 0.05, batchDiscount: 0.5 },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", size: "small", input: 0.1, output: 0.5, cacheRead: 0.01, batchDiscount: 0.5 },

  // Anthropic — 5-minute cache write is 1.25x input, cache read is 0.05x input; Batch API is 50% off.
  { id: "claude-opus-5-5", provider: "anthropic", name: "Claude Opus 5.5", size: "flagship", input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5, batchDiscount: 0.5 },
  { id: "claude-sonnet-5-5", provider: "anthropic", name: "Claude Sonnet 5.5", size: "mid", input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, batchDiscount: 0.5 },
  { id: "claude-haiku-5-5", provider: "anthropic", name: "Claude Haiku 5.5", size: "small", input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125, batchDiscount: 0.5 },

  // Google Gemini — prompts <=200k tokens. Context-cache storage ($/hour) is not modelled; see ARCHITECTURE.md.
  { id: "gemini-3.1-pro-preview", provider: "google", name: "Gemini 3.1 Pro (preview)", size: "flagship", input: 2, output: 12, cacheRead: 0.2, batchDiscount: 0.5 },
  { id: "gemini-3.5-flash", provider: "google", name: "Gemini 3.5 Flash", size: "mid", input: 1.5, output: 9, cacheRead: 0.15, batchDiscount: 0.5 },
  { id: "gemini-3.1-flash-lite", provider: "google", name: "Gemini 3.1 Flash-Lite", size: "small", input: 0.25, output: 1.5, cacheRead: 0.025, batchDiscount: 0.5 },

  // Mistral — batch is 50% off per the pricing page; cached input only listed for Large 4.
  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", size: "flagship", input: 0.7, output: 2.1, cacheRead: 0.07, batchDiscount: 0.5 },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", size: "mid", input: 0.15, output: 0.6, batchDiscount: 0.5 },
  { id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 3B", size: "small", input: 0.1, output: 0.1, batchDiscount: 0.5 },

  // DeepSeek — peak-hour prices (the conservative case). Off-peak is 50% cheaper. No batch API listed.
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", size: "flagship", input: 1.32, output: 3.96, cacheRead: 0.044, batchDiscount: 0 },
  { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", size: "small", input: 0.3, output: 1.2, cacheRead: 0.006, batchDiscount: 0 },

  // Together AI (hosted) — no batch price visible on the serverless table, so none is assumed.
  { id: "together-qwen4-max", provider: "together", name: "Qwen4 Max (Together)", size: "flagship", input: 1.5, output: 4.5, cacheRead: 0.075, batchDiscount: 0 },
  { id: "together-qwen3.6-plus", provider: "together", name: "Qwen3.6-Plus (Together)", size: "mid", input: 0.5, output: 3, batchDiscount: 0 },
  { id: "together-qwen3.5-9b", provider: "together", name: "Qwen3.5 9B (Together, open-weight)", size: "small", input: 0.17, output: 0.25, batchDiscount: 0, openWeight: true },
];

export const PROVIDER_NAMES: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  together: "Together AI (open-weight hosting)",
};

const byId = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): ModelPrice {
  const m = byId.get(id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}

export function hasModel(id: string): boolean {
  return byId.has(id);
}
