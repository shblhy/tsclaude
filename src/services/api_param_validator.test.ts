/**
 * TDD: ApiParamValidator - API 参数验证器
 *
 * 对应 Claude Code 的 API 参数验证逻辑
 * 验证 temperature, top_p, max_tokens, thinking budget 及互斥规则
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  validateTemperature,
  validateTopP,
  validateMaxTokens,
  validateThinkingBudget,
  validateApiParams,
  parseNumberParam,
} from "./api_param_validator.ts";

describe("validateTemperature", () => {
  it("accepts undefined", () => {
    assert.equal(validateTemperature(undefined).ok, true);
  });

  it("accepts 0", () => {
    assert.equal(validateTemperature(0).ok, true);
  });

  it("accepts 1", () => {
    assert.equal(validateTemperature(1).ok, true);
  });

  it("accepts 0.5", () => {
    assert.equal(validateTemperature(0.5).ok, true);
  });

  it("rejects negative value", () => {
    const r = validateTemperature(-0.1);
    assert.equal(r.ok, false);
    assert.ok(r.error.length > 0);
  });

  it("rejects value > 1", () => {
    assert.equal(validateTemperature(1.1).ok, false);
  });

  it("rejects NaN", () => {
    assert.equal(validateTemperature(NaN).ok, false);
  });
});

describe("validateTopP", () => {
  it("accepts undefined", () => {
    assert.equal(validateTopP(undefined).ok, true);
  });

  it("accepts 0 to 1", () => {
    assert.equal(validateTopP(0).ok, true);
    assert.equal(validateTopP(0.9).ok, true);
    assert.equal(validateTopP(1).ok, true);
  });

  it("rejects out of range", () => {
    assert.equal(validateTopP(-0.1).ok, false);
    assert.equal(validateTopP(1.1).ok, false);
  });
});

describe("validateMaxTokens", () => {
  it("accepts undefined", () => {
    assert.equal(validateMaxTokens(undefined).ok, true);
  });

  it("accepts 1", () => {
    assert.equal(validateMaxTokens(1).ok, true);
  });

  it("accepts 128000", () => {
    assert.equal(validateMaxTokens(128000).ok, true);
  });

  it("rejects 0", () => {
    assert.equal(validateMaxTokens(0).ok, false);
  });

  it("rejects negative", () => {
    assert.equal(validateMaxTokens(-1).ok, false);
  });

  it("rejects value > 128000", () => {
    assert.equal(validateMaxTokens(128001).ok, false);
  });

  it("rejects float", () => {
    assert.equal(validateMaxTokens(1.5).ok, false);
  });
});

describe("validateThinkingBudget", () => {
  it("accepts undefined", () => {
    assert.equal(validateThinkingBudget(undefined).ok, true);
  });

  it("accepts 1 to 128000", () => {
    assert.equal(validateThinkingBudget(1).ok, true);
    assert.equal(validateThinkingBudget(128000).ok, true);
  });

  it("rejects 0 and negatives", () => {
    assert.equal(validateThinkingBudget(0).ok, false);
  });

  it("rejects float", () => {
    assert.equal(validateThinkingBudget(100.5).ok, false);
  });
});

describe("validateApiParams", () => {
  it("accepts empty params", () => {
    assert.equal(validateApiParams({}).ok, true);
  });

  it("accepts valid params together", () => {
    assert.equal(validateApiParams({ temperature: 0.7, topP: 0.9, maxTokens: 1000 }).ok, true);
  });

  it("fails on invalid temperature", () => {
    assert.equal(validateApiParams({ temperature: 2 }).ok, false);
  });

  it("fails on thinking + temperature > 0 conflict", () => {
    const r = validateApiParams({ thinkingBudget: 5000, temperature: 0.5 });
    assert.equal(r.ok, false);
    assert.ok(r.error.includes("thinking") || r.error.includes("temperature"));
  });

  it("allows thinking + temperature = 0", () => {
    assert.equal(validateApiParams({ thinkingBudget: 5000, temperature: 0 }).ok, true);
  });

  it("allows thinking without temperature", () => {
    assert.equal(validateApiParams({ thinkingBudget: 5000 }).ok, true);
  });
});

describe("parseNumberParam", () => {
  it("returns undefined for undefined input", () => {
    const r = parseNumberParam(undefined);
    assert.equal(r.ok, true);
    assert.equal((r as { ok: true; value: undefined }).value, undefined);
  });

  it("parses valid number string", () => {
    const r = parseNumberParam("0.7");
    assert.equal(r.ok, true);
    assert.ok(Math.abs((r as { ok: true; value: number }).value - 0.7) < 1e-10);
  });

  it("fails on empty string", () => {
    assert.equal(parseNumberParam("").ok, false);
  });

  it("fails on non-numeric string", () => {
    assert.equal(parseNumberParam("abc").ok, false);
  });

  it("parses zero", () => {
    const r = parseNumberParam("0");
    assert.equal(r.ok, true);
    assert.equal((r as { ok: true; value: number }).value, 0);
  });
});
