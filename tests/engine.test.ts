import { describe, expect, it } from "vitest";
import { ASSUMPTIONS, analyseLine, analyseWorkload, monthlyCost } from "../src/lib/engine";
import { getModel, MODELS } from "../src/lib/pricing";
import type { WorkloadLine } from "../src/lib/types";

const base: WorkloadLine = {
  id: "l1",
  label: "Support bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40_000,
  avgInputTokens: 2_000,
  avgOutputTokens: 300,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.6,
  batchableShare: 0,
};

describe("monthlyCost", () => {
  it("matches hand-computed list price with no levers", () => {
    const m = getModel("gpt-6.3-astra");
    const cost = monthlyCost(base, { mix: [{ model: m, share: 1 }], caching: false, batching: false });
    // 40k * (2000*8 + 300*40) / 1e6 = 40k * 0.028 = 1120
    expect(cost).toBeCloseTo(1120, 6);
  });

  it("caching only reduces the repeated-prefix part of the input", () => {
    const m = getModel("claude-sonnet-5-5");
    const line = { ...base, modelId: m.id, avgOutputTokens: 0 };
    const off = monthlyCost(line, { mix: [{ model: m, share: 1 }], caching: false, batching: false });
    const on = monthlyCost(line, { mix: [{ model: m, share: 1 }], caching: true, batching: false });
    const prefix = 2000 * 0.6;
    const expectedPrefix = prefix * (0.95 * 0.1 + 0.05 * 2.5);
    const expected = (40_000 * (expectedPrefix + 800 * 2)) / 1e6;
    expect(on).toBeCloseTo(expected, 6);
    expect(on).toBeLessThan(off);
  });

  it("batch discount applies only to the batchable share", () => {
    const m = getModel("claude-haiku-5-5");
    const line = { ...base, modelId: m.id, batchableShare: 0.5 };
    const full = monthlyCost(line, { mix: [{ model: m, share: 1 }], caching: false, batching: false });
    const batched = monthlyCost(line, { mix: [{ model: m, share: 1 }], caching: false, batching: true });
    expect(batched).toBeCloseTo(full * (1 - 0.5 * 0.5), 6);
  });

  it("gives no batch saving for providers without a batch API", () => {
    const m = getModel("deepseek-flash");
    const line = { ...base, modelId: m.id, batchableShare: 1 };
    const a = monthlyCost(line, { mix: [{ model: m, share: 1 }], caching: false, batching: false });
    const b = monthlyCost(line, { mix: [{ model: m, share: 1 }], caching: false, batching: true });
    expect(b).toBe(a);
  });
});

describe("analyseLine", () => {
  it("never double-counts: lever savings add up exactly to current minus optimised", () => {
    const line = { ...base, batchableShare: 0.4, quality: "frontier" as const };
    const r = analyseLine(line);
    const leverSum = r.steps.reduce((s, x) => s + x.saving, 0);
    expect(leverSum).toBeCloseTo(r.currentMonthlyCost - r.optimisedMonthlyCost, 6);
    // Each step's costAfter is non-increasing.
    for (let i = 1; i < r.steps.length; i++) expect(r.steps[i]!.costAfter).toBeLessThanOrEqual(r.steps[i - 1]!.costAfter + 1e-9);
  });

  it("prices caching on the recommended model, not the one being replaced", () => {
    const r = analyseLine({ ...base, quality: "cheapest" });
    expect(r.recommendedModelId).not.toBe("gpt-6.3-astra");
    const rec = getModel(r.recommendedModelId);
    const afterDowngrade = r.steps.find((s) => s.lever === "downgrade")!.costAfter;
    const caching = r.steps.find((s) => s.lever === "caching")!;
    // Caching saving is bounded by the recommended model's input spend, far below Astra's.
    const recInputSpend = (40_000 * 2_000 * rec.input) / 1e6;
    expect(caching.saving).toBeLessThanOrEqual(recInputSpend);
    expect(caching.costAfter).toBeLessThanOrEqual(afterDowngrade);
  });

  it("keeps a frontier model when the user requires frontier quality, and routes instead", () => {
    const r = analyseLine({ ...base, quality: "frontier", modelId: "claude-opus-5-5" });
    const rec = getModel(r.recommendedModelId);
    expect(rec.size).toBe("flagship");
    const routing = r.steps.find((s) => s.lever === "routing")!;
    if (r.recommendedModelId === "claude-opus-5-5") expect(routing.saving).toBeGreaterThan(0);
  });

  it("does not claim caching or batch savings the team already has", () => {
    const r = analyseLine({ ...base, batchableShare: 0.5, alreadyCaching: true, alreadyBatching: true, quality: "frontier" });
    expect(r.steps.find((s) => s.lever === "caching")!.saving).toBeCloseTo(0, 9);
    expect(r.steps.find((s) => s.lever === "batch")!.saving).toBeCloseTo(0, 9);
  });

  it("applies the Meterline discount last, at the documented 20%", () => {
    const r = analyseLine(base);
    const committed = r.steps.at(-1)!;
    expect(committed.lever).toBe("committed");
    expect(committed.saving).toBeCloseTo(r.optimisedBeforeCommitted * ASSUMPTIONS.committedDiscount, 9);
  });

  it("rejects invalid input", () => {
    expect(() => analyseLine({ ...base, cachedPrefixShare: 1.5 })).toThrow(/cachedPrefixShare/);
    expect(() => analyseLine({ ...base, requestsPerMonth: -1 })).toThrow(/requestsPerMonth/);
    expect(() => analyseLine({ ...base, modelId: "gpt-nope" })).toThrow(/Unknown model/);
  });
});

describe("analyseWorkload", () => {
  it("says so honestly when a small setup is already efficient", () => {
    const s = analyseWorkload([
      { ...base, modelId: "ministral-3-3b", requestsPerMonth: 1_000, task: "classification", quality: "cheapest", cachedPrefixShare: 0 },
    ]);
    expect(s.verdict).toBe("already_efficient");
  });

  it("flags high-savings workloads for the Meterline call", () => {
    const s = analyseWorkload([{ ...base, requestsPerMonth: 400_000, quality: "cheapest" }]);
    expect(s.verdict).toBe("high_savings");
    expect(s.annualSavings).toBeCloseTo(s.monthlySavings * 12, 6);
  });
});

describe("pricing data", () => {
  it("covers six providers with sane prices", () => {
    expect(new Set(MODELS.map((m) => m.provider)).size).toBe(6);
    for (const m of MODELS) {
      expect(m.input).toBeGreaterThan(0);
      expect(m.output).toBeGreaterThan(0);
      if (m.cacheRead !== undefined) expect(m.cacheRead).toBeLessThan(m.input);
    }
  });
});
