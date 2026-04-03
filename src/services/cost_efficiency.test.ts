/**
 * TDD: CostEfficiencyAnalyzer - 成本效率分析器
 *
 * 对应 Claude Code 的成本分析系统
 * 综合分析会话费用、缓存命中率、工具错误率并生成优化建议
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CostEfficiencyAnalyzer } from "./cost_efficiency.ts";
import type { SessionMetrics } from "./cost_efficiency.ts";

const baseMetrics: SessionMetrics = {
  totalInputTokens: 10000,
  totalOutputTokens: 2000,
  cacheReadTokens: 0,
  cacheCreationTokens: 0,
  apiCalls: 5,
  toolCalls: 10,
  toolErrors: 0,
  userRequests: 2,
  elapsedMs: 30000,
};

describe("CostEfficiencyAnalyzer", () => {
  describe("analyze - totalCost", () => {
    it("calculates non-zero cost for sonnet model", () => {
      const result = CostEfficiencyAnalyzer.analyze(baseMetrics, "claude-sonnet");
      assert.ok(result.totalCost > 0);
    });

    it("opus costs more than sonnet for same tokens", () => {
      const sonnet = CostEfficiencyAnalyzer.analyze(baseMetrics, "claude-sonnet");
      const opus = CostEfficiencyAnalyzer.analyze(baseMetrics, "claude-opus");
      assert.ok(opus.totalCost > sonnet.totalCost);
    });

    it("haiku costs less than sonnet for same tokens", () => {
      const sonnet = CostEfficiencyAnalyzer.analyze(baseMetrics, "claude-sonnet");
      const haiku = CostEfficiencyAnalyzer.analyze(baseMetrics, "claude-haiku");
      assert.ok(haiku.totalCost < sonnet.totalCost);
    });

    it("cache reads reduce effective cost vs regular input", () => {
      const noCacheMetrics: SessionMetrics = { ...baseMetrics, cacheReadTokens: 0 };
      const withCacheMetrics: SessionMetrics = { ...baseMetrics, cacheReadTokens: 5000 };
      const noCacheResult = CostEfficiencyAnalyzer.analyze(noCacheMetrics, "sonnet");
      const withCacheResult = CostEfficiencyAnalyzer.analyze(withCacheMetrics, "sonnet");
      assert.ok(withCacheResult.totalCost < noCacheResult.totalCost);
    });
  });

  describe("analyze - unit costs", () => {
    it("costPerApiCall equals totalCost / apiCalls", () => {
      const result = CostEfficiencyAnalyzer.analyze(baseMetrics, "sonnet");
      assert.ok(Math.abs(result.costPerApiCall - result.totalCost / baseMetrics.apiCalls) < 1e-10);
    });

    it("costPerToolCall equals totalCost / toolCalls", () => {
      const result = CostEfficiencyAnalyzer.analyze(baseMetrics, "sonnet");
      assert.ok(Math.abs(result.costPerToolCall - result.totalCost / baseMetrics.toolCalls) < 1e-10);
    });

    it("costPerRequest equals totalCost / userRequests", () => {
      const result = CostEfficiencyAnalyzer.analyze(baseMetrics, "sonnet");
      assert.ok(Math.abs(result.costPerRequest - result.totalCost / baseMetrics.userRequests) < 1e-10);
    });

    it("zero apiCalls yields costPerApiCall of 0", () => {
      const m: SessionMetrics = { ...baseMetrics, apiCalls: 0 };
      const result = CostEfficiencyAnalyzer.analyze(m, "sonnet");
      assert.equal(result.costPerApiCall, 0);
    });
  });

  describe("analyze - cacheHitRatio", () => {
    it("returns 0 when no cache reads", () => {
      const result = CostEfficiencyAnalyzer.analyze(baseMetrics, "sonnet");
      assert.equal(result.cacheHitRatio, 0);
    });

    it("returns ratio of cacheReadTokens to totalInputTokens", () => {
      const m: SessionMetrics = { ...baseMetrics, cacheReadTokens: 5000, totalInputTokens: 10000 };
      const result = CostEfficiencyAnalyzer.analyze(m, "sonnet");
      assert.ok(Math.abs(result.cacheHitRatio - 0.5) < 1e-10);
    });

    it("returns 0 when totalInputTokens is 0", () => {
      const m: SessionMetrics = { ...baseMetrics, totalInputTokens: 0, cacheReadTokens: 0 };
      const result = CostEfficiencyAnalyzer.analyze(m, "sonnet");
      assert.equal(result.cacheHitRatio, 0);
    });
  });

  describe("analyze - toolErrorRate", () => {
    it("returns 0 when no tool errors", () => {
      const result = CostEfficiencyAnalyzer.analyze(baseMetrics, "sonnet");
      assert.equal(result.toolErrorRate, 0);
    });

    it("returns ratio of toolErrors to toolCalls", () => {
      const m: SessionMetrics = { ...baseMetrics, toolCalls: 10, toolErrors: 3 };
      const result = CostEfficiencyAnalyzer.analyze(m, "sonnet");
      assert.ok(Math.abs(result.toolErrorRate - 0.3) < 1e-10);
    });

    it("returns 0 when toolCalls is 0", () => {
      const m: SessionMetrics = { ...baseMetrics, toolCalls: 0, toolErrors: 0 };
      const result = CostEfficiencyAnalyzer.analyze(m, "sonnet");
      assert.equal(result.toolErrorRate, 0);
    });
  });

  describe("analyze - tokensPerRequest", () => {
    it("calculates total tokens divided by userRequests", () => {
      const result = CostEfficiencyAnalyzer.analyze(baseMetrics, "sonnet");
      const expected = Math.round((10000 + 2000) / 2);
      assert.equal(result.tokensPerRequest, expected);
    });

    it("returns 0 when userRequests is 0", () => {
      const m: SessionMetrics = { ...baseMetrics, userRequests: 0 };
      const result = CostEfficiencyAnalyzer.analyze(m, "sonnet");
      assert.equal(result.tokensPerRequest, 0);
    });
  });

  describe("analyze - suggestions", () => {
    it("returns empty suggestions for healthy session", () => {
      const healthyMetrics: SessionMetrics = {
        totalInputTokens: 10000,
        totalOutputTokens: 2000,
        cacheReadTokens: 5000,
        cacheCreationTokens: 1000,
        apiCalls: 3,
        toolCalls: 10,
        toolErrors: 0,
        userRequests: 3,
        elapsedMs: 10000,
      };
      const result = CostEfficiencyAnalyzer.analyze(healthyMetrics, "sonnet");
      assert.equal(result.suggestions.length, 0);
    });

    it("suggests cache improvement for low hit ratio with enough api calls", () => {
      const m: SessionMetrics = {
        ...baseMetrics,
        totalInputTokens: 10000,
        cacheReadTokens: 100,
        apiCalls: 5,
      };
      const result = CostEfficiencyAnalyzer.analyze(m, "sonnet");
      assert.ok(result.suggestions.some(s => s.includes("缓存")));
    });

    it("suggests tool error fix for high error rate", () => {
      const m: SessionMetrics = {
        ...baseMetrics,
        toolCalls: 10,
        toolErrors: 4,
      };
      const result = CostEfficiencyAnalyzer.analyze(m, "sonnet");
      assert.ok(result.suggestions.some(s => s.includes("工具错误率")));
    });

    it("suggests compact for high tokens per request", () => {
      const m: SessionMetrics = {
        ...baseMetrics,
        totalInputTokens: 80000,
        totalOutputTokens: 25000,
        userRequests: 2,
      };
      const result = CostEfficiencyAnalyzer.analyze(m, "sonnet");
      assert.ok(result.suggestions.some(s => s.includes("compact")));
    });
  });

  describe("format", () => {
    it("returns a non-empty string", () => {
      const report = CostEfficiencyAnalyzer.format(baseMetrics, "sonnet");
      assert.ok(report.length > 0);
    });

    it("includes cost section", () => {
      const report = CostEfficiencyAnalyzer.format(baseMetrics, "sonnet");
      assert.ok(report.includes("总费用"));
    });

    it("includes cache hit ratio", () => {
      const m: SessionMetrics = { ...baseMetrics, cacheReadTokens: 3000 };
      const report = CostEfficiencyAnalyzer.format(m, "sonnet");
      assert.ok(report.includes("缓存命中率"));
    });
  });
});
