import { hasModel } from "./pricing";
import type { QualityRequirement, TaskType, WorkloadLine } from "./types";

const TASKS: readonly TaskType[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
const QUALITY: readonly QualityRequirement[] = ["frontier", "good_enough", "cheapest"];

export const LIMITS = {
  maxLines: 10,
  maxRequestsPerMonth: 1_000_000_000,
  maxTokensPerRequest: 2_000_000,
  maxLabelLength: 60,
} as const;

export type ParseResult = { ok: true; lines: WorkloadLine[] } | { ok: false; errors: string[] };

/**
 * Validates untrusted JSON (a shared report link today, LLM intake output later)
 * against the WorkloadLine schema. Never throws; returns every problem it finds.
 */
export function parseWorkloadLines(input: unknown): ParseResult {
  const errors: string[] = [];
  if (!Array.isArray(input)) return { ok: false, errors: ["Expected a list of workload lines."] };
  if (input.length === 0) return { ok: false, errors: ["At least one workload line is needed."] };
  if (input.length > LIMITS.maxLines) return { ok: false, errors: [`At most ${LIMITS.maxLines} lines are allowed.`] };

  const lines: WorkloadLine[] = [];
  input.forEach((raw: unknown, i) => {
    const where = `Line ${i + 1}`;
    if (typeof raw !== "object" || raw === null) {
      errors.push(`${where}: not an object.`);
      return;
    }
    const r = raw as Record<string, unknown>;
    const num = (key: string, min: number, max: number): number => {
      const v = r[key];
      if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) {
        errors.push(`${where}: ${key} must be a number between ${min} and ${max}.`);
        return min;
      }
      return v;
    };
    const modelId = typeof r.modelId === "string" ? r.modelId : "";
    if (!hasModel(modelId)) errors.push(`${where}: unknown model "${modelId}".`);
    const task = r.task as TaskType;
    if (!TASKS.includes(task)) errors.push(`${where}: task must be one of ${TASKS.join(", ")}.`);
    const quality = r.quality as QualityRequirement;
    if (!QUALITY.includes(quality)) errors.push(`${where}: quality must be one of ${QUALITY.join(", ")}.`);
    const label = typeof r.label === "string" && r.label.trim() ? r.label.trim().slice(0, LIMITS.maxLabelLength) : `Line ${i + 1}`;

    lines.push({
      id: typeof r.id === "string" && r.id ? r.id.slice(0, 20) : `l${i + 1}`,
      label,
      modelId,
      requestsPerMonth: num("requestsPerMonth", 0, LIMITS.maxRequestsPerMonth),
      avgInputTokens: num("avgInputTokens", 0, LIMITS.maxTokensPerRequest),
      avgOutputTokens: num("avgOutputTokens", 0, LIMITS.maxTokensPerRequest),
      task,
      quality,
      cachedPrefixShare: num("cachedPrefixShare", 0, 1),
      batchableShare: num("batchableShare", 0, 1),
      alreadyCaching: r.alreadyCaching === true,
      alreadyBatching: r.alreadyBatching === true,
    });
  });
  return errors.length ? { ok: false, errors } : { ok: true, lines };
}
