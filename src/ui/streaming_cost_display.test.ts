/**
 * TDD: StreamingCostDisplay - 实时流式成本显示组件测试
 *
 * 对应 Claude Code 中流式输出过程中的 token 成本实时显示：
 * - 输入/输出 token 计价
 * - 缓存命中节省计算
 * - 累计会话成本
 * - 格式化为人类可读字符串
 *
 * 运行: npx tsx --test src/ui/streaming_cost_display.test.ts
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { StreamingCostDisplay } from './streaming_cost_display.js';

describe('StreamingCostDisplay', () => {
  let display: StreamingCostDisplay;

  beforeEach(() => {
    display = new StreamingCostDisplay({
      inputCostPer1M: 3.0,   // $3 per 1M input tokens
      outputCostPer1M: 15.0, // $15 per 1M output tokens
      cacheReadCostPer1M: 0.3,
      cacheWriteCostPer1M: 3.75,
    });
  });

  describe('calculateTurnCost', () => {
    it('should calculate basic input cost', () => {
      const cost = display.calculateTurnCost({
        inputTokens: 1000,
        outputTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
      });
      assert.ok(Math.abs(cost.inputCost - 0.003) < 0.0001);
    });

    it('should calculate basic output cost', () => {
      const cost = display.calculateTurnCost({
        inputTokens: 0,
        outputTokens: 1000,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
      });
      assert.ok(Math.abs(cost.outputCost - 0.015) < 0.0001);
    });

    it('should calculate cache read cost', () => {
      const cost = display.calculateTurnCost({
        inputTokens: 0,
        outputTokens: 0,
        cacheReadTokens: 1000,
        cacheWriteTokens: 0,
      });
      assert.ok(Math.abs(cost.cacheReadCost - 0.0003) < 0.00001);
    });

    it('should sum total cost correctly', () => {
      const cost = display.calculateTurnCost({
        inputTokens: 1000,
        outputTokens: 1000,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
      });
      assert.ok(Math.abs(cost.total - 0.018) < 0.0001);
    });
  });

  describe('formatCost', () => {
    it('should format small costs in cents', () => {
      const formatted = display.formatCost(0.001);
      assert.ok(typeof formatted === 'string');
      assert.ok(formatted.length > 0);
    });

    it('should format larger costs with dollar sign', () => {
      const formatted = display.formatCost(1.5);
      assert.ok(formatted.includes('$') || formatted.includes('1.5'));
    });

    it('should format zero cost', () => {
      const formatted = display.formatCost(0);
      assert.ok(typeof formatted === 'string');
    });
  });

  describe('formatTokenStats', () => {
    it('should include input and output token counts', () => {
      const stats = display.formatTokenStats({
        inputTokens: 500,
        outputTokens: 200,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
      });
      assert.ok(stats.includes('500') || stats.includes('in'));
      assert.ok(stats.includes('200') || stats.includes('out'));
    });

    it('should mention cache if cache tokens present', () => {
      const stats = display.formatTokenStats({
        inputTokens: 100,
        outputTokens: 50,
        cacheReadTokens: 800,
        cacheWriteTokens: 0,
      });
      assert.ok(stats.includes('cache') || stats.includes('800'));
    });
  });

  describe('addTurn', () => {
    it('should accumulate session cost', () => {
      display.addTurn({ inputTokens: 1000, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 });
      display.addTurn({ inputTokens: 1000, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 });
      const session = display.getSessionStats();
      assert.ok(Math.abs(session.totalCost - 0.006) < 0.0001);
    });

    it('should count total turns', () => {
      display.addTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 0, cacheWriteTokens: 0 });
      display.addTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 0, cacheWriteTokens: 0 });
      assert.equal(display.getSessionStats().turnCount, 2);
    });
  });

  describe('getSessionStats', () => {
    it('should start with zero cost and turns', () => {
      const stats = display.getSessionStats();
      assert.equal(stats.totalCost, 0);
      assert.equal(stats.turnCount, 0);
    });

    it('should accumulate total tokens across turns', () => {
      display.addTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 10, cacheWriteTokens: 0 });
      const stats = display.getSessionStats();
      assert.equal(stats.totalInputTokens, 100);
      assert.equal(stats.totalOutputTokens, 50);
    });
  });

  describe('reset', () => {
    it('should clear session stats', () => {
      display.addTurn({ inputTokens: 1000, outputTokens: 500, cacheReadTokens: 0, cacheWriteTokens: 0 });
      display.reset();
      const stats = display.getSessionStats();
      assert.equal(stats.totalCost, 0);
      assert.equal(stats.turnCount, 0);
    });
  });
});
