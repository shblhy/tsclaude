import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ExtendedThinkingBudgetTracker } from './extended_thinking_budget_tracker.js';

describe('ExtendedThinkingBudgetTracker', () => {
  describe('isEnabled', () => {
    it('returns false when not configured', () => {
      const t = new ExtendedThinkingBudgetTracker();
      assert.ok(!t.isEnabled());
    });

    it('returns true when budget > 0', () => {
      const t = new ExtendedThinkingBudgetTracker(10000);
      assert.ok(t.isEnabled());
    });

    it('returns false when budget is 0', () => {
      const t = new ExtendedThinkingBudgetTracker(0);
      assert.ok(!t.isEnabled());
    });
  });

  describe('getBudget', () => {
    it('returns configured budget', () => {
      const t = new ExtendedThinkingBudgetTracker(8000);
      assert.equal(t.getBudget(), 8000);
    });

    it('returns 0 when not configured', () => {
      const t = new ExtendedThinkingBudgetTracker();
      assert.equal(t.getBudget(), 0);
    });
  });

  describe('recordThinkingTokens', () => {
    it('accumulates thinking tokens', () => {
      const t = new ExtendedThinkingBudgetTracker(10000);
      t.recordThinkingTokens(500);
      t.recordThinkingTokens(300);
      assert.equal(t.getUsedTokens(), 800);
    });
  });

  describe('getRemainingBudget', () => {
    it('returns full budget initially', () => {
      const t = new ExtendedThinkingBudgetTracker(10000);
      assert.equal(t.getRemainingBudget(), 10000);
    });

    it('decreases after recording tokens', () => {
      const t = new ExtendedThinkingBudgetTracker(10000);
      t.recordThinkingTokens(3000);
      assert.equal(t.getRemainingBudget(), 7000);
    });

    it('never goes below 0', () => {
      const t = new ExtendedThinkingBudgetTracker(100);
      t.recordThinkingTokens(999);
      assert.ok(t.getRemainingBudget() >= 0);
    });
  });

  describe('isExhausted', () => {
    it('returns false when budget remains', () => {
      const t = new ExtendedThinkingBudgetTracker(10000);
      t.recordThinkingTokens(5000);
      assert.ok(!t.isExhausted());
    });

    it('returns true when budget exceeded', () => {
      const t = new ExtendedThinkingBudgetTracker(100);
      t.recordThinkingTokens(200);
      assert.ok(t.isExhausted());
    });
  });

  describe('getUsagePercent', () => {
    it('returns 0 for fresh tracker', () => {
      const t = new ExtendedThinkingBudgetTracker(10000);
      assert.equal(t.getUsagePercent(), 0);
    });

    it('returns 50 for half used', () => {
      const t = new ExtendedThinkingBudgetTracker(10000);
      t.recordThinkingTokens(5000);
      assert.equal(t.getUsagePercent(), 50);
    });

    it('returns 0 for no budget', () => {
      const t = new ExtendedThinkingBudgetTracker(0);
      assert.equal(t.getUsagePercent(), 0);
    });
  });

  describe('reset', () => {
    it('clears used tokens', () => {
      const t = new ExtendedThinkingBudgetTracker(10000);
      t.recordThinkingTokens(5000);
      t.reset();
      assert.equal(t.getUsedTokens(), 0);
    });
  });
});
