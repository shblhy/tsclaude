import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LeanCompactDecider } from "./lean_compact_decider.js";

describe("LeanCompactDecider", () => {
  it("does not recommend compact when usage is low", () => {
    const decider = new LeanCompactDecider({ thresholdRatio: 0.8, maxTokens: 100_000 });
    const result = decider.evaluate({ usedTokens: 30_000, messageCount: 10 });
    assert.equal(result.shouldCompact, false);
  });

  it("recommends compact when token usage exceeds threshold", () => {
    const decider = new LeanCompactDecider({ thresholdRatio: 0.8, maxTokens: 100_000 });
    const result = decider.evaluate({ usedTokens: 85_000, messageCount: 10 });
    assert.equal(result.shouldCompact, true);
    assert.equal(result.reason, "token_threshold");
  });

  it("recommends compact when message count exceeds limit", () => {
    const decider = new LeanCompactDecider({ thresholdRatio: 0.8, maxTokens: 100_000, maxMessages: 20 });
    const result = decider.evaluate({ usedTokens: 10_000, messageCount: 25 });
    assert.equal(result.shouldCompact, true);
    assert.equal(result.reason, "message_limit");
  });

  it("token threshold takes priority over message limit", () => {
    const decider = new LeanCompactDecider({ thresholdRatio: 0.8, maxTokens: 100_000, maxMessages: 20 });
    const result = decider.evaluate({ usedTokens: 90_000, messageCount: 25 });
    assert.equal(result.reason, "token_threshold");
  });

  it("usageRatio is computed correctly", () => {
    const decider = new LeanCompactDecider({ thresholdRatio: 0.8, maxTokens: 100_000 });
    const result = decider.evaluate({ usedTokens: 50_000, messageCount: 5 });
    assert.equal(result.usageRatio, 0.5);
  });

  it("urgencyLevel is high when near 100%", () => {
    const decider = new LeanCompactDecider({ thresholdRatio: 0.8, maxTokens: 100_000 });
    const result = decider.evaluate({ usedTokens: 98_000, messageCount: 5 });
    assert.equal(result.urgencyLevel, "high");
  });

  it("urgencyLevel is medium when just above threshold", () => {
    const decider = new LeanCompactDecider({ thresholdRatio: 0.8, maxTokens: 100_000 });
    const result = decider.evaluate({ usedTokens: 82_000, messageCount: 5 });
    assert.equal(result.urgencyLevel, "medium");
  });

  it("urgencyLevel is low when below threshold", () => {
    const decider = new LeanCompactDecider({ thresholdRatio: 0.8, maxTokens: 100_000 });
    const result = decider.evaluate({ usedTokens: 40_000, messageCount: 5 });
    assert.equal(result.urgencyLevel, "low");
  });

  it("remainingTokens reports available capacity", () => {
    const decider = new LeanCompactDecider({ thresholdRatio: 0.8, maxTokens: 100_000 });
    const result = decider.evaluate({ usedTokens: 60_000, messageCount: 5 });
    assert.equal(result.remainingTokens, 40_000);
  });

  it("no compact when maxMessages is unset and usage low", () => {
    const decider = new LeanCompactDecider({ thresholdRatio: 0.9, maxTokens: 200_000 });
    const result = decider.evaluate({ usedTokens: 1_000, messageCount: 100 });
    assert.equal(result.shouldCompact, false);
  });
});
