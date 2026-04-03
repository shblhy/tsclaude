import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { InputTokenEstimator } from "./input_token_estimator.js";

describe("InputTokenEstimator", () => {
  const e = new InputTokenEstimator();

  describe("estimateText", () => {
    it("returns 0 for empty string", () => {
      assert.equal(e.estimateText(""), 0);
    });

    it("estimates tokens for simple ASCII text", () => {
      // ~4 chars per token heuristic
      const tokens = e.estimateText("Hello world");
      assert.ok(tokens >= 2 && tokens <= 5);
    });

    it("larger text produces more tokens", () => {
      const small = e.estimateText("hi");
      const large = e.estimateText("hello world this is a longer piece of text");
      assert.ok(large > small);
    });

    it("handles whitespace-only text", () => {
      const tokens = e.estimateText("   ");
      assert.ok(tokens >= 0);
    });
  });

  describe("estimateMessages", () => {
    it("returns 0 for empty messages array", () => {
      assert.equal(e.estimateMessages([]), 0);
    });

    it("sums tokens across messages", () => {
      const messages = [
        { role: "user", content: "hello" },
        { role: "assistant", content: "world" },
      ];
      const total = e.estimateMessages(messages);
      const each = e.estimateText("hello") + e.estimateText("world");
      // should be at least as much as raw text (overhead for roles)
      assert.ok(total >= each);
    });

    it("accounts for message overhead tokens", () => {
      const msg = [{ role: "user", content: "hi" }];
      const raw = e.estimateText("hi");
      const withMsg = e.estimateMessages(msg);
      assert.ok(withMsg > raw);
    });
  });

  describe("estimateSystemPrompt", () => {
    it("returns 0 for empty string", () => {
      assert.equal(e.estimateSystemPrompt(""), 0);
    });

    it("estimates system prompt tokens including overhead", () => {
      const tokens = e.estimateSystemPrompt("You are a helpful assistant.");
      const raw = e.estimateText("You are a helpful assistant.");
      assert.ok(tokens >= raw);
    });
  });

  describe("estimateTotal", () => {
    it("returns total for system + messages", () => {
      const system = "You are a helpful assistant.";
      const messages = [{ role: "user", content: "help me" }];
      const total = e.estimateTotal(system, messages);
      const sysTokens = e.estimateSystemPrompt(system);
      const msgTokens = e.estimateMessages(messages);
      assert.equal(total, sysTokens + msgTokens);
    });

    it("handles empty system and messages", () => {
      assert.equal(e.estimateTotal("", []), 0);
    });
  });

  describe("estimateTools", () => {
    it("returns 0 for empty tools array", () => {
      assert.equal(e.estimateTools([]), 0);
    });

    it("estimates tokens for tool definitions", () => {
      const tools = [
        { name: "Read", description: "Read a file", parameters: { type: "object", properties: {} } },
      ];
      const tokens = e.estimateTools(tools);
      assert.ok(tokens > 0);
    });

    it("more tools produce more tokens", () => {
      const one = [{ name: "A", description: "desc A", parameters: {} }];
      const two = [
        { name: "A", description: "desc A", parameters: {} },
        { name: "B", description: "desc B with more description text", parameters: {} },
      ];
      assert.ok(e.estimateTools(two) > e.estimateTools(one));
    });
  });

  describe("percentUsed", () => {
    it("calculates percentage of context window used", () => {
      const pct = e.percentUsed(1000, 100000);
      assert.ok(Math.abs(pct - 1.0) < 0.001);
    });

    it("returns 100 when tokens exceed window", () => {
      assert.equal(e.percentUsed(200000, 100000), 100);
    });

    it("returns 0 for zero tokens", () => {
      assert.equal(e.percentUsed(0, 100000), 0);
    });
  });
});
