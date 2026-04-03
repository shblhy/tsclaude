import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ExtendedThinkingAccumulator } from "./extended_thinking_accumulator.ts";

describe("ExtendedThinkingAccumulator", () => {
  it("accumulates thinking block deltas", () => {
    const a = new ExtendedThinkingAccumulator();
    a.addDelta(0, "Let me ");
    a.addDelta(0, "think about");
    a.addDelta(0, " this.");
    assert.equal(a.getThinking(0), "Let me think about this.");
  });

  it("handles multiple thinking blocks independently", () => {
    const a = new ExtendedThinkingAccumulator();
    a.addDelta(0, "First thought");
    a.addDelta(1, "Second thought");
    assert.equal(a.getThinking(0), "First thought");
    assert.equal(a.getThinking(1), "Second thought");
  });

  it("blockCount returns number of active blocks", () => {
    const a = new ExtendedThinkingAccumulator();
    assert.equal(a.blockCount, 0);
    a.addDelta(0, "think");
    assert.equal(a.blockCount, 1);
    a.addDelta(1, "more");
    assert.equal(a.blockCount, 2);
  });

  it("totalChars sums all thinking text lengths", () => {
    const a = new ExtendedThinkingAccumulator();
    a.addDelta(0, "hello"); // 5 chars
    a.addDelta(1, "world!"); // 6 chars
    assert.equal(a.totalChars, 11);
  });

  it("allThinking returns concatenated content from all blocks", () => {
    const a = new ExtendedThinkingAccumulator();
    a.addDelta(0, "alpha");
    a.addDelta(1, "beta");
    const all = a.allThinking;
    assert.ok(all.includes("alpha"));
    assert.ok(all.includes("beta"));
  });

  it("getThinking returns empty string for unknown index", () => {
    const a = new ExtendedThinkingAccumulator();
    assert.equal(a.getThinking(99), "");
  });

  it("isEnabled returns false when budget is 0", () => {
    const a = new ExtendedThinkingAccumulator({ budgetTokens: 0 });
    assert.equal(a.isEnabled, false);
  });

  it("isEnabled returns true when budget > 0", () => {
    const a = new ExtendedThinkingAccumulator({ budgetTokens: 1000 });
    assert.equal(a.isEnabled, true);
  });

  it("toBlocks returns array of thinking block objects", () => {
    const a = new ExtendedThinkingAccumulator();
    a.addDelta(0, "my thoughts");
    const blocks = a.toBlocks();
    assert.equal(blocks.length, 1);
    assert.equal(blocks[0].type, "thinking");
    assert.equal(blocks[0].thinking, "my thoughts");
  });

  it("clear resets all accumulated state", () => {
    const a = new ExtendedThinkingAccumulator();
    a.addDelta(0, "think");
    a.clear();
    assert.equal(a.blockCount, 0);
    assert.equal(a.totalChars, 0);
  });
});
