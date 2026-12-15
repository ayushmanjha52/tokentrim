import { MODELS, getModel } from "./pricing";
import { eligibleModels, tierFor } from "./tiers";
import type {
  LeverId,
  LeverStep,
  LineResult,
  ModelOption,
  ModelPrice,
  ReportSummary,
  TaskType,
  WorkloadLine,
} from "./types";

/**
 * Assumptions — all surfaced in the UI and ARCHITECTURE.md.
 */
export const ASSUMPTIONS = {
  /** Share of cached-prefix reads that miss (cache expired / first call) and pay the write or full input price. */
  cacheMissRate: 0.05,
  /** Share of requests a router can safely send to a small model, by task. */
  routableShare: {
    chat: 0.3,
    rag: 0.3,
    code: 0.2,
    agentic: 0.2,
    classification: 0,
    summarisation: 0,
  } satisfies Record<TaskType, number>,
  /** Meterline committed-capacity discount on list price. */
  committedDiscount: 0.2,
  highSavingsThreshold: 1000,
  lowSavingsThreshold: 50,
} as const;

/** Lever order. Each lever is priced on top of the ones before it, so savings never overlap. */
export const LEVER_ORDER: readonly LeverId[] = ["downgrade", "routing", "caching", "batch", "committed"];

interface Mix {
  model: ModelPrice;
  share: number;
}

interface PricingState {
  mix: Mix[];
  caching: boolean;
  batching: boolean;
}

const PER_M = 1_000_000;

/** Cost of one request on one model, optionally with prefix caching. */
function perRequestCost(m: ModelPrice, line: WorkloadLine, caching: boolean): number {
  const prefix = line.avgInputTokens * clamp01(line.cachedPrefixShare);
  const rest = line.avgInputTokens - prefix;
  let inputCost: number;
  if (caching && m.cacheRead !== undefined && prefix > 0) {
    const missPrice = m.cacheWrite ?? m.input;
    const prefixCost =
      prefix * ((1 - ASSUMPTIONS.cacheMissRate) * m.cacheRead + ASSUMPTIONS.cacheMissRate * missPrice);
    inputCost = prefixCost + rest * m.input;
  } else {
    inputCost = line.avgInputTokens * m.input;
  }
  return (inputCost + line.avgOutputTokens * m.output) / PER_M;
}

/** Monthly cost of a line under a pricing state. Pure and deterministic. */
export function monthlyCost(line: WorkloadLine, state: PricingState): number {
  const batchShare = state.batching ? clamp01(line.batchableShare) : 0;
  let total = 0;
  for (const { model, share } of state.mix) {
    const perReq = perRequestCost(model, line, state.caching);
    const requests = line.requestsPerMonth * share;
    const discounted = perReq * (1 - model.batchDiscount);
    total += requests * (batchShare * discounted + (1 - batchShare) * perReq);
  }
  return total;
}

function cheapestEligible(line: WorkloadLine): ModelPrice | undefined {
  const fullyOptimised = (m: ModelPrice) =>
    monthlyCost(line, { mix: [{ model: m, share: 1 }], caching: true, batching: true });
  return [...eligibleModels(line.task, line.quality)].sort((a, b) => fullyOptimised(a) - fullyOptimised(b))[0];
}

/** Small model a router would send easy traffic to: same provider, good-enough tier for the task. */
function routeTarget(current: ModelPrice, task: TaskType): ModelPrice | undefined {
  return MODELS.filter(
    (m) => m.provider === current.provider && m.id !== current.id && m.size === "small" && tierFor(m, task) <= 2,
  ).sort((a, b) => a.input + a.output - (b.input + b.output))[0];
}

export function analyseLine(line: WorkloadLine): LineResult {
  validateLine(line);
  const current = getModel(line.modelId);
  const baseState: PricingState = {
    mix: [{ model: current, share: 1 }],
    caching: Boolean(line.alreadyCaching),
    batching: Boolean(line.alreadyBatching),
  };
  const currentCost = monthlyCost(line, baseState);

  // 1. Downgrade: cheapest model that meets the quality bar. Never "downgrade" to something pricier.
  const candidate = cheapestEligible(line);
  let recommended = current;
  if (candidate && candidate.id !== current.id) {
    const candCost = monthlyCost(line, { ...baseState, mix: [{ model: candidate, share: 1 }] });
    if (candCost < currentCost) recommended = candidate;
  }

  const steps: LeverStep[] = [];
  let state: PricingState = { ...baseState, mix: [{ model: recommended, share: 1 }] };
  let prev = currentCost;
  const push = (lever: LeverId, note: string) => {
    const cost = monthlyCost(line, state);
    steps.push({ lever, costAfter: cost, saving: Math.max(0, prev - cost), note });
    prev = Math.min(prev, cost);
  };

  push(
    "downgrade",
    recommended.id === current.id
      ? "Current model is already the cheapest that meets your quality bar."
      : `Switch to ${recommended.name}, which meets your quality bar for this task.`,
  );

  // 2. Routing: only when we kept the current model (otherwise the downgrade already captured it).
  const routable = ASSUMPTIONS.routableShare[line.task];
  const target = recommended.id === current.id ? routeTarget(current, line.task) : undefined;
  if (target && routable > 0) {
    state = { ...state, mix: [{ model: current, share: 1 - routable }, { model: target, share: routable }] };
    push("routing", `Route ~${Math.round(routable * 100)}% of easy requests to ${target.name}; keep the rest on ${current.name}.`);
  } else {
    push("routing", "No routing: the line already moved to a cheaper model or has no easy-request share.");
  }

  // 3. Caching on whatever models are now in the mix.
  state = { ...state, caching: true };
  push(
    "caching",
    line.alreadyCaching
      ? "You already cache this prefix, so no new saving is claimed."
      : `Cache the repeated ${Math.round(line.cachedPrefixShare * 100)}% prefix (assumes ${ASSUMPTIONS.cacheMissRate * 100}% cache misses).`,
  );

  // 4. Batch the share of traffic that can wait.
  state = { ...state, batching: true };
  push(
    "batch",
    line.alreadyBatching
      ? "You already batch this traffic, so no new saving is claimed."
      : `Send the ${Math.round(line.batchableShare * 100)}% of requests that can wait 24h through the batch API.`,
  );

  const beforeCommitted = prev;
  const afterCommitted = beforeCommitted * (1 - ASSUMPTIONS.committedDiscount);
  steps.push({
    lever: "committed",
    costAfter: afterCommitted,
    saving: beforeCommitted - afterCommitted,
    note: "Meterline committed capacity: assumed flat 20% off list price on the optimised spend.",
  });

  return {
    lineId: line.id,
    label: line.label,
    currentModelId: current.id,
    recommendedModelId: recommended.id,
    currentMonthlyCost: currentCost,
    optimisedBeforeCommitted: beforeCommitted,
    optimisedMonthlyCost: afterCommitted,
    steps,
    topOptions: topOptions(line),
    reason: buildReason(line, current, recommended, currentCost, beforeCommitted),
  };
}

export function topOptions(line: WorkloadLine, n = 3): ModelOption[] {
  return eligibleModels(line.task, line.quality)
    .map((m) => ({
      model: m,
      cost: monthlyCost(line, { mix: [{ model: m, share: 1 }], caching: true, batching: true }),
    }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, n)
    .map(({ model, cost }) => ({
      modelId: model.id,
      name: model.name,
      provider: model.provider,
      monthlyCost: cost,
      qualityTier: tierFor(model, line.task),
      tradeOff: tradeOffText(model, line.task),
    }));
}

function tradeOffText(m: ModelPrice, task: TaskType): string {
  const t = tierFor(m, task);
  const parts: string[] = [];
  parts.push(t === 1 ? "Frontier quality for this task" : t === 2 ? "Good enough for most production use" : "Simple cases only");
  if (m.cacheRead === undefined) parts.push("no prompt caching");
  if (m.batchDiscount === 0) parts.push("no batch discount");
  if (m.id.includes("preview")) parts.push("preview model, may change");
  if (m.openWeight) parts.push("open weights, can self-host later");
  return parts.join("; ");
}

function buildReason(
  line: WorkloadLine,
  current: ModelPrice,
  rec: ModelPrice,
  before: number,
  after: number,
): string {
  if (before - after < 1) return `${current.name} is already priced well for ${line.task}; little to gain here.`;
  if (rec.id !== current.id)
    return `${rec.name} is tier ${tierFor(rec, line.task)} for ${line.task}, which meets your "${line.quality.replace("_", " ")}" bar at a lower price.`;
  return `Keep ${current.name} for quality, and cut cost with routing, caching and batching around it.`;
}

export function analyseWorkload(lines: WorkloadLine[]): ReportSummary {
  const results = lines.map(analyseLine);
  const currentMonthly = sum(results.map((r) => r.currentMonthlyCost));
  const optimisedMonthly = sum(results.map((r) => r.optimisedMonthlyCost));
  const leverTotals = Object.fromEntries(LEVER_ORDER.map((l) => [l, 0])) as Record<LeverId, number>;
  for (const r of results) for (const s of r.steps) leverTotals[s.lever] += s.saving;
  const monthlySavings = currentMonthly - optimisedMonthly;
  const withoutMeterline = monthlySavings - leverTotals.committed;
  const verdict =
    withoutMeterline >= ASSUMPTIONS.highSavingsThreshold
      ? "high_savings"
      : withoutMeterline < ASSUMPTIONS.lowSavingsThreshold
        ? "already_efficient"
        : "moderate_savings";
  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    leverTotals,
    verdict,
  };
}

export function validateLine(line: WorkloadLine): void {
  const errs: string[] = [];
  if (!Number.isFinite(line.requestsPerMonth) || line.requestsPerMonth < 0) errs.push("requestsPerMonth must be >= 0");
  if (!Number.isFinite(line.avgInputTokens) || line.avgInputTokens < 0) errs.push("avgInputTokens must be >= 0");
  if (!Number.isFinite(line.avgOutputTokens) || line.avgOutputTokens < 0) errs.push("avgOutputTokens must be >= 0");
  if (line.cachedPrefixShare < 0 || line.cachedPrefixShare > 1) errs.push("cachedPrefixShare must be 0..1");
  if (line.batchableShare < 0 || line.batchableShare > 1) errs.push("batchableShare must be 0..1");
  if (errs.length) throw new Error(`Invalid workload line "${line.label}": ${errs.join("; ")}`);
}

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

function sum(xs: number[]): number {
  return xs.reduce((a, b) => a + b, 0);
}
