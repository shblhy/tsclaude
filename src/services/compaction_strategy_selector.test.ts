import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CompactionStrategySelector, CompactionStrategy } from "./compaction_strategy_selector.js";

describe("CompactionStrategySelector", () => {
  it("selects NONE when usage is low", () => {
    const s = new CompactionStrategySelector();
    assert.equal(s.select({ usagePct: 30, messageCount: 10 }), CompactionStrategy.NONE);
  });

  it("selects MICRO when usage is moderate", () => {
    const s = new CompactionStrategySelector();
    assert.equal(s.select({ usagePct: 55, messageCount: 20 }), CompactionStrategy.MICRO);
  });

  it("selects SESSION_MEMORY when usage is high", () => {
    const s = new CompactionStrategySelector();
    assert.equal(s.select({ usagePct: 75, messageCount: 40 }), CompactionStrategy.SESSION_MEMORY);
  });

  it("selects AUTO_COMPACT when usage is very high", () => {
    const s = new CompactionStrategySelector();
    assert.equal(s.select({ usagePct: 90, messageCount: 80 }), CompactionStrategy.AUTO_COMPACT);
  });

  it("selects AUTO_COMPACT when at limit", () => {
    const s = new CompactionStrategySelector();
    assert.equal(s.select({ usagePct: 100, messageCount: 100 }), CompactionStrategy.AUTO_COMPACT);
  });

  it("selects MICRO for many messages even at moderate usage", () => {
    const s = new CompactionStrategySelector();
    // high message count triggers at least MICRO
    assert.ok(
      s.select({ usagePct: 40, messageCount: 200 }) !== CompactionStrategy.NONE
    );
  });

  it("describe returns human-readable reason", () => {
    const s = new CompactionStrategySelector();
    const desc = s.describe({ usagePct: 90, messageCount: 80 });
    assert.ok(typeof desc === "string" && desc.length > 0);
  });

  it("custom thresholds override defaults", () => {
    const s = new CompactionStrategySelector({ microAt: 20, sessionAt: 60, autoAt: 80 });
    assert.equal(s.select({ usagePct: 25, messageCount: 5 }), CompactionStrategy.MICRO);
  });

  it("isUrgent returns true for AUTO_COMPACT", () => {
    const s = new CompactionStrategySelector();
    assert.equal(s.isUrgent({ usagePct: 92, messageCount: 60 }), true);
  });

  it("isUrgent returns false for NONE", () => {
    const s = new CompactionStrategySelector();
    assert.equal(s.isUrgent({ usagePct: 10, messageCount: 5 }), false);
  });
});
