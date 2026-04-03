import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ModelPricingCalculator } from "./model_pricing_calculator.ts";

describe("ModelPricingCalculator", () => {
  it("calculates input cost in USD", () => {
    const c = new ModelPricingCalculator();
    // claude-3-5-sonnet: $3 per 1M input tokens
    const cost = c.calculateInputCost("claude-3-5-sonnet-20241022", 1_000_000);
    assert.equal(cost, 3.0);
  });

  it("calculates output cost in USD", () => {
    const c = new ModelPricingCalculator();
    // claude-3-5-sonnet: $15 per 1M output tokens
    const cost = c.calculateOutputCost("claude-3-5-sonnet-20241022", 1_000_000);
    assert.equal(cost, 15.0);
  });

  it("calculates total cost for request", () => {
    const c = new ModelPricingCalculator();
    const total = c.calculateTotalCost("claude-3-5-sonnet-20241022", {
      inputTokens: 1000,
      outputTokens: 500,
    });
    // input: 1000 * 3/1M = 0.003, output: 500 * 15/1M = 0.0075
    assert.ok(Math.abs(total - 0.0105) < 0.0001);
  });

  it("applies cache read discount", () => {
    const c = new ModelPricingCalculator();
    const normal = c.calculateInputCost("claude-3-5-sonnet-20241022", 1_000_000);
    const cached = c.calculateCacheReadCost("claude-3-5-sonnet-20241022", 1_000_000);
    assert.ok(cached < normal);
  });

  it("calculates cache write cost", () => {
    const c = new ModelPricingCalculator();
    const cacheWrite = c.calculateCacheWriteCost("claude-3-5-sonnet-20241022", 1_000_000);
    assert.ok(cacheWrite > 0);
  });

  it("returns 0 for unknown model", () => {
    const c = new ModelPricingCalculator();
    assert.equal(c.calculateInputCost("unknown-model", 1000), 0);
    assert.equal(c.calculateOutputCost("unknown-model", 1000), 0);
  });

  it("isKnownModel returns true for registered models", () => {
    const c = new ModelPricingCalculator();
    assert.equal(c.isKnownModel("claude-3-5-sonnet-20241022"), true);
    assert.equal(c.isKnownModel("gpt-99"), false);
  });

  it("knownModels returns all registered model names", () => {
    const c = new ModelPricingCalculator();
    const models = c.knownModels();
    assert.ok(models.length > 0);
    assert.ok(models.includes("claude-3-5-sonnet-20241022"));
  });

  it("formatCost formats to dollar string", () => {
    const c = new ModelPricingCalculator();
    assert.equal(c.formatCost(0.0105), "$0.0105");
    assert.equal(c.formatCost(3.5), "$3.5");
  });

  it("registerModel adds custom pricing", () => {
    const c = new ModelPricingCalculator();
    c.registerModel("my-model", { inputPerMillion: 1.0, outputPerMillion: 2.0 });
    assert.equal(c.isKnownModel("my-model"), true);
    assert.equal(c.calculateInputCost("my-model", 1_000_000), 1.0);
  });
});
