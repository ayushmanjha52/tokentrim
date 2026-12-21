import { MODELS } from "./pricing";
import type { ModelPrice, QualityRequirement, TaskType } from "./types";

/**
 * Quality tier of a model for a given task.
 *   1 = frontier quality for this task
 *   2 = good enough for most production use of this task
 *   3 = works for simple / tolerant cases only
 *
 * Base rule: tier follows the provider's own size class, shifted one tier up
 * for "easy" tasks (classification/extraction, summarisation) where smaller
 * models close most of the gap. Overrides encode judgment calls; each one is
 * justified with a source in MODEL_TIERS.md.
 */
export type Tier = 1 | 2 | 3;

const EASY_TASKS: ReadonlySet<TaskType> = new Set(["classification", "summarisation"]);

const OVERRIDES: Record<string, Partial<Record<TaskType, Tier>>> = {
  // Strong small model: close to mid-tier models on chat/code/RAG leaderboards.
  "deepseek-flash": { chat: 2, code: 2, rag: 2 },
  // Cheap flagship, but behind the top closed models on agentic/coding benchmarks.
  "mistral-large-4": { code: 2, agentic: 2 },
  "together-qwen4-max": { code: 2, agentic: 2 },
  "deepseek-v4-pro": { code: 2, agentic: 2 },
  // 3B model: fine for tagging, too weak for long-document summarisation.
  "ministral-3-3b": { summarisation: 3 },
  // Preview model: still frontier quality, flagged as preview in the UI instead.
};

export function tierFor(model: ModelPrice, task: TaskType): Tier {
  const override = OVERRIDES[model.id]?.[task];
  if (override) return override;
  const base: Tier = model.size === "flagship" ? 1 : model.size === "mid" ? 2 : 3;
  if (EASY_TASKS.has(task) && base > 1) return (base - 1) as Tier;
  return base;
}

export function maxTierAllowed(q: QualityRequirement): Tier {
  return q === "frontier" ? 1 : q === "good_enough" ? 2 : 3;
}

export function eligibleModels(task: TaskType, quality: QualityRequirement): ModelPrice[] {
  const max = maxTierAllowed(quality);
  return MODELS.filter((m) => tierFor(m, task) <= max);
}
