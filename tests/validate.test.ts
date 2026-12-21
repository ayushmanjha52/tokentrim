import { describe, expect, it } from "vitest";
import { parseWorkloadLines } from "../src/lib/validate";

const good = {
  label: "Support bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40000,
  avgInputTokens: 3000,
  avgOutputTokens: 400,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.6,
  batchableShare: 0,
};

describe("parseWorkloadLines", () => {
  it("accepts a valid line", () => {
    const r = parseWorkloadLines([good]);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0]?.modelId).toBe("gpt-6.3-astra");
  });

  it("rejects an unknown model and an invalid task instead of guessing", () => {
    const r = parseWorkloadLines([{ ...good, modelId: "gpt-4o", task: "translation" }]);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.some((e) => e.includes("unknown model"))).toBe(true);
      expect(r.errors.some((e) => e.includes("task must be"))).toBe(true);
    }
  });

  it("rejects shares outside 0..1 and negative or non-numeric volumes", () => {
    const r = parseWorkloadLines([{ ...good, cachedPrefixShare: 60, requestsPerMonth: "40k" }]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.length).toBeGreaterThanOrEqual(2);
  });

  it("rejects non-arrays, empty input and too many lines", () => {
    expect(parseWorkloadLines({ lines: [good] }).ok).toBe(false);
    expect(parseWorkloadLines([]).ok).toBe(false);
    expect(parseWorkloadLines(Array.from({ length: 11 }, () => good)).ok).toBe(false);
  });

  it("trims long labels instead of failing", () => {
    const r = parseWorkloadLines([{ ...good, label: "x".repeat(200) }]);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0]?.label.length).toBe(60);
  });
});
