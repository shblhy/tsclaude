import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { StreamingTokenBudgetMonitor } from "./streaming_token_budget_monitor.js";

describe("StreamingTokenBudgetMonitor", () => {
  it("starts with zero consumed tokens", () => {
    const m = new StreamingTokenBudgetMonitor(1000);
    assert.equal(m.consumed, 0);
    assert.equal(m.budget, 1000);
  });

  it("records token increments", () => {
    const m = new StreamingTokenBudgetMonitor(1000);
    m.record(50);
    m.record(30);
    assert.equal(m.consumed, 80);
  });

  it("remaining returns budget minus consumed", () => {
    const m = new StreamingTokenBudgetMonitor(200);
    m.record(60);
    assert.equal(m.remaining, 140);
  });

  it("isExhausted is false while under budget", () => {
    const m = new StreamingTokenBudgetMonitor(100);
    m.record(99);
    assert.equal(m.isExhausted, false);
  });

  it("isExhausted is true when consumed equals budget", () => {
    const m = new StreamingTokenBudgetMonitor(100);
    m.record(100);
    assert.equal(m.isExhausted, true);
  });

  it("isExhausted is true when consumed exceeds budget", () => {
    const m = new StreamingTokenBudgetMonitor(100);
    m.record(150);
    assert.equal(m.isExhausted, true);
  });

  it("usagePercent is correct", () => {
    const m = new StreamingTokenBudgetMonitor(200);
    m.record(50);
    assert.equal(m.usagePercent, 25);
  });

  it("usagePercent is capped at 100 when over budget", () => {
    const m = new StreamingTokenBudgetMonitor(100);
    m.record(200);
    assert.equal(m.usagePercent, 100);
  });

  it("reset clears consumed tokens", () => {
    const m = new StreamingTokenBudgetMonitor(500);
    m.record(300);
    m.reset();
    assert.equal(m.consumed, 0);
  });

  it("threshold alert fires when crossing percent threshold", () => {
    const m = new StreamingTokenBudgetMonitor(100);
    const alerts: number[] = [];
    m.onThreshold(80, (pct) => alerts.push(pct));
    m.record(79);
    assert.equal(alerts.length, 0);
    m.record(1);
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0], 80);
  });

  it("threshold alert fires only once per crossing", () => {
    const m = new StreamingTokenBudgetMonitor(100);
    const count = { n: 0 };
    m.onThreshold(50, () => count.n++);
    m.record(51);
    m.record(10);
    assert.equal(count.n, 1);
  });

  it("setBudget updates the budget mid-stream", () => {
    const m = new StreamingTokenBudgetMonitor(100);
    m.record(80);
    m.setBudget(200);
    assert.equal(m.budget, 200);
    assert.equal(m.isExhausted, false);
  });
});
