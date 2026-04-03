/**
 * TDD: TokenUsageBudgetGuard - Token 使用预算守卫
 *
 * 对应 Claude Code 的 ContextBudgetAllocator 后置检查层：
 * - 跟踪累计 token 使用量（输入 + 输出）
 * - 当接近预算上限时发出警告
 * - 超出预算时拒绝新的请求
 * - 支持会话级和全局级双重限制
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { TokenUsageBudgetGuard } from './token_usage_budget_guard.js';

describe('TokenUsageBudgetGuard', () => {
  describe('basic tracking', () => {
    it('starts with zero usage', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 10000 });
      assert.equal(guard.usedTokens, 0);
    });

    it('records token usage', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 10000 });
      guard.record({ inputTokens: 100, outputTokens: 50 });
      assert.equal(guard.usedTokens, 150);
    });

    it('accumulates multiple records', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 10000 });
      guard.record({ inputTokens: 100, outputTokens: 50 });
      guard.record({ inputTokens: 200, outputTokens: 100 });
      assert.equal(guard.usedTokens, 450);
    });
  });

  describe('budget checking', () => {
    it('allows usage within budget', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 1000 });
      guard.record({ inputTokens: 400, outputTokens: 200 });
      assert.equal(guard.canProceed(100), true);
    });

    it('denies usage exceeding budget', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 500 });
      guard.record({ inputTokens: 400, outputTokens: 200 });
      assert.equal(guard.canProceed(100), false);
    });

    it('denies exactly at budget', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 500 });
      guard.record({ inputTokens: 500, outputTokens: 0 });
      assert.equal(guard.canProceed(1), false);
    });
  });

  describe('warning threshold', () => {
    it('emits warning when approaching budget', () => {
      const warnings: string[] = [];
      const guard = new TokenUsageBudgetGuard({
        budgetTokens: 1000,
        warningThreshold: 0.8,
        onWarning: (msg) => warnings.push(msg),
      });
      guard.record({ inputTokens: 850, outputTokens: 0 });
      assert.ok(warnings.length > 0);
    });

    it('does not emit warning below threshold', () => {
      const warnings: string[] = [];
      const guard = new TokenUsageBudgetGuard({
        budgetTokens: 1000,
        warningThreshold: 0.9,
        onWarning: (msg) => warnings.push(msg),
      });
      guard.record({ inputTokens: 500, outputTokens: 0 });
      assert.equal(warnings.length, 0);
    });

    it('emits warning only once per threshold cross', () => {
      const warnings: string[] = [];
      const guard = new TokenUsageBudgetGuard({
        budgetTokens: 1000,
        warningThreshold: 0.8,
        onWarning: (msg) => warnings.push(msg),
      });
      guard.record({ inputTokens: 850, outputTokens: 0 });
      guard.record({ inputTokens: 10, outputTokens: 0 });
      assert.equal(warnings.length, 1);
    });
  });

  describe('stats', () => {
    it('remainingTokens is budget minus used', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 1000 });
      guard.record({ inputTokens: 300, outputTokens: 100 });
      assert.equal(guard.remainingTokens, 600);
    });

    it('usageRatio is used / budget', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 1000 });
      guard.record({ inputTokens: 250, outputTokens: 250 });
      assert.equal(guard.usageRatio, 0.5);
    });

    it('isExhausted when used >= budget', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 100 });
      guard.record({ inputTokens: 100, outputTokens: 0 });
      assert.equal(guard.isExhausted, true);
    });

    it('isExhausted is false when under budget', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 100 });
      guard.record({ inputTokens: 50, outputTokens: 0 });
      assert.equal(guard.isExhausted, false);
    });
  });

  describe('reset', () => {
    it('reset clears accumulated usage', () => {
      const guard = new TokenUsageBudgetGuard({ budgetTokens: 1000 });
      guard.record({ inputTokens: 500, outputTokens: 200 });
      guard.reset();
      assert.equal(guard.usedTokens, 0);
    });
  });
});
