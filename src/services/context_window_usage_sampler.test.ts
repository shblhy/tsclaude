import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ContextWindowUsageSampler } from "./context_window_usage_sampler.ts";

describe("ContextWindowUsageSampler", () => {
  it("records a sample with timestamp", () => {
    const s = new ContextWindowUsageSampler({ capacity: 200_000 });
    s.record(50_000);
    assert.equal(s.count, 1);
  });

  it("calculates usageRatio from latest sample", () => {
    const s = new ContextWindowUsageSampler({ capacity: 200_000 });
    s.record(100_000);
    assert.equal(s.usageRatio, 0.5);
  });

  it("usagePercent rounds to integer", () => {
    const s = new ContextWindowUsageSampler({ capacity: 200_000 });
    s.record(100_000);
    assert.equal(s.usagePercent, 50);
  });

  it("remainingTokens = capacity - latest usage", () => {
    const s = new ContextWindowUsageSampler({ capacity: 200_000 });
    s.record(80_000);
    assert.equal(s.remainingTokens, 120_000);
  });

  it("isNearCapacity when usage > threshold", () => {
    const s = new ContextWindowUsageSampler({ capacity: 100_000, nearCapacityThreshold: 0.8 });
    s.record(79_000);
    assert.equal(s.isNearCapacity, false);
    s.record(81_000);
    assert.equal(s.isNearCapacity, true);
  });

  it("peak returns highest recorded usage", () => {
    const s = new ContextWindowUsageSampler({ capacity: 100_000 });
    s.record(30_000);
    s.record(70_000);
    s.record(50_000);
    assert.equal(s.peak, 70_000);
  });

  it("average returns mean of all samples", () => {
    const s = new ContextWindowUsageSampler({ capacity: 100_000 });
    s.record(20_000);
    s.record(40_000);
    s.record(60_000);
    assert.equal(s.average, 40_000);
  });

  it("samples returns all recorded values", () => {
    const s = new ContextWindowUsageSampler({ capacity: 100_000 });
    s.record(10_000);
    s.record(20_000);
    assert.deepEqual(s.samples.map((x) => x.tokens), [10_000, 20_000]);
  });

  it("clear resets all state", () => {
    const s = new ContextWindowUsageSampler({ capacity: 100_000 });
    s.record(50_000);
    s.clear();
    assert.equal(s.count, 0);
    assert.equal(s.usageRatio, 0);
  });

  it("returns 0 ratio when no samples", () => {
    const s = new ContextWindowUsageSampler({ capacity: 100_000 });
    assert.equal(s.usageRatio, 0);
    assert.equal(s.remainingTokens, 100_000);
  });
});
