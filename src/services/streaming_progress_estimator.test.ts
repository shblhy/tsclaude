import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { StreamingProgressEstimator } from "./streaming_progress_estimator.js";

describe("StreamingProgressEstimator", () => {
  it("starts with zero progress", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 1000 });
    assert.equal(est.progressRatio, 0);
  });

  it("recordTokens advances progress ratio", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 100 });
    est.recordTokens(50);
    assert.equal(est.progressRatio, 0.5);
  });

  it("progressRatio caps at 1.0 even if tokens exceed expected", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 100 });
    est.recordTokens(150);
    assert.equal(est.progressRatio, 1);
  });

  it("receivedTokens accumulates across multiple calls", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 200 });
    est.recordTokens(80);
    est.recordTokens(40);
    assert.equal(est.receivedTokens, 120);
  });

  it("isComplete returns true when ratio reaches 1.0", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 50 });
    est.recordTokens(50);
    assert.equal(est.isComplete, true);
  });

  it("isComplete returns false before completion", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 100 });
    est.recordTokens(99);
    assert.equal(est.isComplete, false);
  });

  it("markComplete forces isComplete true", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 1000 });
    est.recordTokens(10);
    est.markComplete();
    assert.equal(est.isComplete, true);
    assert.equal(est.progressRatio, 1);
  });

  it("remainingTokens returns expectedTokens minus received", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 100 });
    est.recordTokens(30);
    assert.equal(est.remainingTokens, 70);
  });

  it("remainingTokens is zero after completion", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 100 });
    est.recordTokens(100);
    assert.equal(est.remainingTokens, 0);
  });

  it("reset clears all state", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 100 });
    est.recordTokens(60);
    est.reset();
    assert.equal(est.receivedTokens, 0);
    assert.equal(est.progressRatio, 0);
    assert.equal(est.isComplete, false);
  });

  it("progressPercent returns ratio as integer percentage", () => {
    const est = new StreamingProgressEstimator({ expectedTokens: 200 });
    est.recordTokens(50);
    assert.equal(est.progressPercent, 25);
  });
});
