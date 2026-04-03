import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SessionCostSummary } from "./session_cost_summary.ts";

describe("SessionCostSummary", () => {
  it("starts with zero totals", () => {
    const summary = new SessionCostSummary();
    assert.equal(summary.totalCostUsd, 0);
    assert.equal(summary.totalInputTokens, 0);
    assert.equal(summary.totalOutputTokens, 0);
    assert.equal(summary.turnCount, 0);
  });

  it("records a turn and updates totals", () => {
    const summary = new SessionCostSummary();
    summary.recordTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.001 });
    assert.equal(summary.totalInputTokens, 100);
    assert.equal(summary.totalOutputTokens, 50);
    assert.equal(summary.turnCount, 1);
    assert.ok(Math.abs(summary.totalCostUsd - 0.001) < 1e-9);
  });

  it("accumulates multiple turns", () => {
    const summary = new SessionCostSummary();
    summary.recordTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.001 });
    summary.recordTurn({ inputTokens: 200, outputTokens: 80, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.002 });
    assert.equal(summary.totalInputTokens, 300);
    assert.equal(summary.totalOutputTokens, 130);
    assert.equal(summary.turnCount, 2);
    assert.ok(Math.abs(summary.totalCostUsd - 0.003) < 1e-9);
  });

  it("tracks cache read tokens", () => {
    const summary = new SessionCostSummary();
    summary.recordTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 500, cacheWriteTokens: 200, costUsd: 0.001 });
    assert.equal(summary.totalCacheReadTokens, 500);
    assert.equal(summary.totalCacheWriteTokens, 200);
  });

  it("averageTurnCost returns mean cost per turn", () => {
    const summary = new SessionCostSummary();
    summary.recordTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.002 });
    summary.recordTurn({ inputTokens: 200, outputTokens: 100, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.004 });
    assert.ok(Math.abs(summary.averageTurnCost - 0.003) < 1e-9);
  });

  it("averageTurnCost returns 0 when no turns", () => {
    const summary = new SessionCostSummary();
    assert.equal(summary.averageTurnCost, 0);
  });

  it("totalTokens returns sum of all token types", () => {
    const summary = new SessionCostSummary();
    summary.recordTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 200, cacheWriteTokens: 30, costUsd: 0 });
    assert.equal(summary.totalTokens, 380);
  });

  it("formatCost returns USD string with 4 decimal places", () => {
    const summary = new SessionCostSummary();
    summary.recordTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.0123 });
    assert.equal(summary.formatCost(), "$0.0123");
  });

  it("formatCost returns $0.0000 when no cost", () => {
    const summary = new SessionCostSummary();
    assert.equal(summary.formatCost(), "$0.0000");
  });

  it("reset clears all accumulated data", () => {
    const summary = new SessionCostSummary();
    summary.recordTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.001 });
    summary.reset();
    assert.equal(summary.totalCostUsd, 0);
    assert.equal(summary.turnCount, 0);
  });

  it("toReport returns object with all fields", () => {
    const summary = new SessionCostSummary();
    summary.recordTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 100, cacheWriteTokens: 20, costUsd: 0.005 });
    const report = summary.toReport();
    assert.ok("totalCostUsd" in report);
    assert.ok("totalInputTokens" in report);
    assert.ok("totalOutputTokens" in report);
    assert.ok("totalCacheReadTokens" in report);
    assert.ok("totalCacheWriteTokens" in report);
    assert.ok("turnCount" in report);
    assert.ok("averageTurnCost" in report);
    assert.ok("totalTokens" in report);
  });
});
