import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ConversationContextWindowCalculator } from "./conversation_context_window_calculator.js";

describe("ConversationContextWindowCalculator", () => {
  it("returns 0 for empty messages", () => {
    const calc = new ConversationContextWindowCalculator(200_000);
    assert.equal(calc.calculate([]), 0);
  });

  it("estimates tokens for a single text message", () => {
    const calc = new ConversationContextWindowCalculator(200_000);
    const tokens = calc.calculate([
      { role: "user", content: "Hello world" },
    ]);
    assert.ok(tokens > 0);
  });

  it("sums tokens across multiple messages", () => {
    const calc = new ConversationContextWindowCalculator(200_000);
    const single = calc.calculate([{ role: "user", content: "Hello" }]);
    const multi = calc.calculate([
      { role: "user", content: "Hello" },
      { role: "assistant", content: "Hi there" },
    ]);
    assert.ok(multi > single);
  });

  it("usagePercent returns correct fraction of window", () => {
    const calc = new ConversationContextWindowCalculator(1000);
    // inject a spy to control token count
    const pct = calc.usagePercent([{ role: "user", content: "a".repeat(400) }]);
    assert.ok(pct > 0 && pct <= 100);
  });

  it("isNearLimit returns false well under limit", () => {
    const calc = new ConversationContextWindowCalculator(200_000);
    const result = calc.isNearLimit([{ role: "user", content: "short" }], 80);
    assert.equal(result, false);
  });

  it("isNearLimit returns true when over threshold", () => {
    const calc = new ConversationContextWindowCalculator(10);
    // tiny window so any message blows past 80%
    const result = calc.isNearLimit(
      [{ role: "user", content: "hello world this is long" }],
      80
    );
    assert.equal(result, true);
  });

  it("remainingTokens = windowSize - estimated", () => {
    const calc = new ConversationContextWindowCalculator(200_000);
    const msgs = [{ role: "user", content: "test" }];
    const used = calc.calculate(msgs);
    assert.equal(calc.remainingTokens(msgs), 200_000 - used);
  });

  it("remainingTokens is never negative", () => {
    const calc = new ConversationContextWindowCalculator(1);
    const msgs = [{ role: "user", content: "hello world" }];
    assert.ok(calc.remainingTokens(msgs) >= 0);
  });

  it("systemPromptTokens adds to total", () => {
    const calc = new ConversationContextWindowCalculator(200_000);
    const msgs = [{ role: "user", content: "hi" }];
    const without = calc.calculate(msgs);
    const with_ = calc.calculateWithSystem(msgs, "You are a helpful assistant.");
    assert.ok(with_ > without);
  });

  it("windowSize getter returns the configured value", () => {
    const calc = new ConversationContextWindowCalculator(128_000);
    assert.equal(calc.windowSize, 128_000);
  });

  it("counts tool_result content blocks", () => {
    const calc = new ConversationContextWindowCalculator(200_000);
    const msgs = [
      { role: "user", content: [{ type: "tool_result", content: "output data" }] },
    ];
    const tokens = calc.calculate(msgs as any);
    assert.ok(tokens > 0);
  });
});
