import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ModelResponseLatencyTracker } from "./model_response_latency_tracker.js";

describe("ModelResponseLatencyTracker", () => {
  it("starts with zero samples", () => {
    const t = new ModelResponseLatencyTracker();
    assert.equal(t.count, 0);
  });

  it("record adds a latency sample", () => {
    const t = new ModelResponseLatencyTracker();
    t.record(200);
    assert.equal(t.count, 1);
  });

  it("mean returns average of samples", () => {
    const t = new ModelResponseLatencyTracker();
    t.record(100);
    t.record(300);
    assert.equal(t.mean, 200);
  });

  it("min returns smallest sample", () => {
    const t = new ModelResponseLatencyTracker();
    t.record(500);
    t.record(100);
    t.record(300);
    assert.equal(t.min, 100);
  });

  it("max returns largest sample", () => {
    const t = new ModelResponseLatencyTracker();
    t.record(500);
    t.record(100);
    assert.equal(t.max, 500);
  });

  it("p50 returns median", () => {
    const t = new ModelResponseLatencyTracker();
    [100, 200, 300, 400, 500].forEach(v => t.record(v));
    assert.equal(t.p50, 300);
  });

  it("p95 returns 95th percentile", () => {
    const t = new ModelResponseLatencyTracker();
    for (let i = 1; i <= 20; i++) t.record(i * 100);
    // 95th pct of [100,200,...,2000] = index 18 = 1900
    assert.ok(t.p95 >= 1800);
  });

  it("reset clears all samples", () => {
    const t = new ModelResponseLatencyTracker();
    t.record(100);
    t.reset();
    assert.equal(t.count, 0);
  });

  it("mean is 0 when no samples", () => {
    const t = new ModelResponseLatencyTracker();
    assert.equal(t.mean, 0);
  });

  it("records per-model latency", () => {
    const t = new ModelResponseLatencyTracker();
    t.recordFor("claude-3-5-sonnet", 150);
    t.recordFor("claude-3-5-sonnet", 250);
    assert.equal(t.meanFor("claude-3-5-sonnet"), 200);
  });

  it("modelNames returns all models with samples", () => {
    const t = new ModelResponseLatencyTracker();
    t.recordFor("sonnet", 100);
    t.recordFor("haiku", 50);
    const names = t.modelNames();
    assert.ok(names.includes("sonnet") && names.includes("haiku"));
  });
});
