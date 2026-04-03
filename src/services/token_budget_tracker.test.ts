import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TokenBudgetTracker } from './token_budget_tracker.js';

describe('TokenBudgetTracker', () => {
  describe('constructor', () => {
    it('sets initial budget', () => {
      const t = new TokenBudgetTracker(1000);
      assert.equal(t.getBudget(), 1000);
    });
    it('starts with zero used', () => {
      const t = new TokenBudgetTracker(500);
      assert.equal(t.getUsed(), 0);
    });
  });

  describe('consume', () => {
    it('increases used count', () => {
      const t = new TokenBudgetTracker(1000);
      t.consume(100);
      assert.equal(t.getUsed(), 100);
    });
    it('accumulates multiple calls', () => {
      const t = new TokenBudgetTracker(1000);
      t.consume(100);
      t.consume(200);
      assert.equal(t.getUsed(), 300);
    });
    it('throws when exceeding budget', () => {
      const t = new TokenBudgetTracker(100);
      assert.throws(() => t.consume(200), /budget exceeded/i);
    });
    it('allows consuming exactly the budget', () => {
      const t = new TokenBudgetTracker(100);
      assert.doesNotThrow(() => t.consume(100));
    });
  });

  describe('getRemaining', () => {
    it('returns full budget initially', () => {
      const t = new TokenBudgetTracker(1000);
      assert.equal(t.getRemaining(), 1000);
    });
    it('decreases after consume', () => {
      const t = new TokenBudgetTracker(1000);
      t.consume(300);
      assert.equal(t.getRemaining(), 700);
    });
  });

  describe('isExhausted', () => {
    it('false when tokens remain', () => {
      const t = new TokenBudgetTracker(100);
      assert.equal(t.isExhausted(), false);
    });
    it('true when budget fully consumed', () => {
      const t = new TokenBudgetTracker(100);
      t.consume(100);
      assert.equal(t.isExhausted(), true);
    });
  });

  describe('reset', () => {
    it('resets used to zero', () => {
      const t = new TokenBudgetTracker(1000);
      t.consume(500);
      t.reset();
      assert.equal(t.getUsed(), 0);
    });
    it('restores full remaining', () => {
      const t = new TokenBudgetTracker(1000);
      t.consume(500);
      t.reset();
      assert.equal(t.getRemaining(), 1000);
    });
  });

  describe('getUsagePercentage', () => {
    it('returns 0 initially', () => {
      const t = new TokenBudgetTracker(100);
      assert.equal(t.getUsagePercentage(), 0);
    });
    it('returns 50 at half usage', () => {
      const t = new TokenBudgetTracker(100);
      t.consume(50);
      assert.equal(t.getUsagePercentage(), 50);
    });
    it('returns 100 when exhausted', () => {
      const t = new TokenBudgetTracker(100);
      t.consume(100);
      assert.equal(t.getUsagePercentage(), 100);
    });
  });
});
