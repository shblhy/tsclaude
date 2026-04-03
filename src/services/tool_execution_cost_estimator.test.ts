import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ToolExecutionCostEstimator } from "./tool_execution_cost_estimator.js";

describe("ToolExecutionCostEstimator", () => {
  const e = new ToolExecutionCostEstimator();

  describe("estimateInputTokens", () => {
    it("estimates tokens for small tool name", () => {
      const tokens = e.estimateInputTokens("Read", { file_path: "/foo/bar.ts" });
      assert.ok(tokens > 0);
    });

    it("larger input produces more tokens", () => {
      const small = e.estimateInputTokens("Bash", { command: "ls" });
      const large = e.estimateInputTokens("Bash", { command: "ls -la " + "a".repeat(200) });
      assert.ok(large > small);
    });

    it("empty input produces minimal tokens", () => {
      const tokens = e.estimateInputTokens("Ping", {});
      assert.ok(tokens >= 1);
    });
  });

  describe("estimateCostUsd", () => {
    it("returns 0 for 0 tokens", () => {
      assert.equal(e.estimateCostUsd(0, 0, "claude-3-5-sonnet"), 0);
    });

    it("calculates cost for input-only", () => {
      const cost = e.estimateCostUsd(1000, 0, "claude-3-5-sonnet");
      assert.ok(cost > 0);
    });

    it("calculates cost for output-only", () => {
      const cost = e.estimateCostUsd(0, 1000, "claude-3-5-sonnet");
      assert.ok(cost > 0);
    });

    it("output costs more per token than input", () => {
      const inputCost = e.estimateCostUsd(1000, 0, "claude-3-5-sonnet");
      const outputCost = e.estimateCostUsd(0, 1000, "claude-3-5-sonnet");
      assert.ok(outputCost > inputCost);
    });

    it("uses haiku pricing when model is haiku", () => {
      const haiku = e.estimateCostUsd(1000, 1000, "claude-3-haiku");
      const sonnet = e.estimateCostUsd(1000, 1000, "claude-3-5-sonnet");
      assert.ok(haiku < sonnet);
    });

    it("uses default pricing for unknown model", () => {
      const cost = e.estimateCostUsd(1000, 1000, "unknown-model");
      assert.ok(cost > 0);
    });
  });

  describe("estimateToolCost", () => {
    it("returns cost estimate with model and tokens", () => {
      const result = e.estimateToolCost("Read", { file_path: "/foo" }, 50, "claude-3-5-sonnet");
      assert.ok("inputTokens" in result);
      assert.ok("outputTokens" in result);
      assert.ok("costUsd" in result);
      assert.equal(result.outputTokens, 50);
    });

    it("costUsd is non-negative", () => {
      const result = e.estimateToolCost("Bash", { command: "echo hi" }, 10, "claude-3-5-sonnet");
      assert.ok(result.costUsd >= 0);
    });
  });

  describe("formatCost", () => {
    it("formats zero as $0.000000", () => {
      assert.equal(e.formatCost(0), "$0.000000");
    });

    it("formats sub-cent value with 6 decimals", () => {
      const s = e.formatCost(0.000123);
      assert.ok(s.startsWith("$"));
      assert.ok(s.includes("0.000123"));
    });

    it("formats dollar value with 6 decimals", () => {
      const s = e.formatCost(1.5);
      assert.ok(s.startsWith("$1.5"));
    });
  });

  describe("accumulateCost", () => {
    it("starts at zero", () => {
      const acc = e.createAccumulator();
      assert.equal(acc.total(), 0);
    });

    it("adds costs", () => {
      const acc = e.createAccumulator();
      acc.add(0.001);
      acc.add(0.002);
      assert.ok(Math.abs(acc.total() - 0.003) < 1e-10);
    });

    it("tracks count", () => {
      const acc = e.createAccumulator();
      acc.add(0.001);
      acc.add(0.002);
      assert.equal(acc.count(), 2);
    });

    it("reset clears total and count", () => {
      const acc = e.createAccumulator();
      acc.add(0.001);
      acc.reset();
      assert.equal(acc.total(), 0);
      assert.equal(acc.count(), 0);
    });
  });
});
