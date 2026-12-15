export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "together";

export type SizeClass = "flagship" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement = "frontier" | "good_enough" | "cheapest";

/** Prices are USD per 1M tokens, list price, standard (non-batch) tier. */
export interface ModelPrice {
  id: string;
  provider: ProviderId;
  name: string;
  size: SizeClass;
  input: number;
  output: number;
  /** Price for reading a cached prefix. Undefined = provider publishes no caching for this model. */
  cacheRead?: number;
  /** Price for writing a prefix into the cache. Undefined = no separate write charge. */
  cacheWrite?: number;
  /** Fraction taken off input+output for batch traffic (0.5 = 50% off). 0 = no batch API. */
  batchDiscount: number;
  openWeight?: boolean;
}

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  /** 0..1 share of input tokens that is a repeated prefix (system prompt, shared context). */
  cachedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h. */
  batchableShare: number;
  /** Whether the team already caches / batches today, so we don't claim those savings twice. */
  alreadyCaching?: boolean;
  alreadyBatching?: boolean;
}

export type LeverId = "downgrade" | "caching" | "batch" | "routing" | "committed";

export interface LeverStep {
  lever: LeverId;
  /** Monthly cost after this lever has been applied (cumulative). */
  costAfter: number;
  /** Monthly saving attributed to this lever alone, in the order applied. */
  saving: number;
  note: string;
}

export interface ModelOption {
  modelId: string;
  name: string;
  provider: ProviderId;
  monthlyCost: number;
  qualityTier: 1 | 2 | 3;
  tradeOff: string;
}

export interface LineResult {
  lineId: string;
  label: string;
  currentModelId: string;
  recommendedModelId: string;
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  /** Optimised cost before the Meterline committed-capacity discount. */
  optimisedBeforeCommitted: number;
  steps: LeverStep[];
  topOptions: ModelOption[];
  reason: string;
}

export interface ReportSummary {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  leverTotals: Record<LeverId, number>;
  verdict: "high_savings" | "moderate_savings" | "already_efficient";
}
