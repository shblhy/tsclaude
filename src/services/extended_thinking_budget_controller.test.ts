import { describe, it, expect, beforeEach } from 'vitest';
import { ExtendedThinkingBudgetController } from './extended_thinking_budget_controller';

describe('ExtendedThinkingBudgetController', () => {
  let controller: ExtendedThinkingBudgetController;

  beforeEach(() => {
    controller = new ExtendedThinkingBudgetController({ maxBudgetTokens: 10000, minBudgetTokens: 1000 });
  });

  it('returns default budget when no usage recorded', () => {
    expect(controller.currentBudget()).toBe(10000);
  });

  it('reduces budget after thinking tokens used', () => {
    controller.recordUsage(3000);
    expect(controller.currentBudget()).toBe(7000);
  });

  it('never goes below minBudgetTokens', () => {
    controller.recordUsage(9500);
    expect(controller.currentBudget()).toBe(1000);
  });

  it('never goes below 0 even if minBudgetTokens is 0', () => {
    const c = new ExtendedThinkingBudgetController({ maxBudgetTokens: 500, minBudgetTokens: 0 });
    c.recordUsage(600);
    expect(c.currentBudget()).toBe(0);
  });

  it('isEnabled returns true when budget above minBudgetTokens', () => {
    expect(controller.isEnabled()).toBe(true);
  });

  it('isEnabled returns false when budget depleted to minimum', () => {
    controller.recordUsage(9500);
    expect(controller.isEnabled()).toBe(false);
  });

  it('reset restores budget to max', () => {
    controller.recordUsage(5000);
    controller.reset();
    expect(controller.currentBudget()).toBe(10000);
  });

  it('usagePercentage reflects consumed tokens', () => {
    controller.recordUsage(4000);
    expect(controller.usagePercentage()).toBeCloseTo(40);
  });

  it('totalUsed tracks cumulative usage', () => {
    controller.recordUsage(2000);
    controller.recordUsage(3000);
    expect(controller.totalUsed()).toBe(5000);
  });

  it('setBudget allows dynamic adjustment', () => {
    controller.setBudget(8000);
    expect(controller.currentBudget()).toBe(8000);
  });

  it('setBudget cannot exceed maxBudgetTokens', () => {
    controller.setBudget(15000);
    expect(controller.currentBudget()).toBe(10000);
  });

  it('budgetForNextRequest returns remaining or min based on availability', () => {
    // full budget => return remaining
    expect(controller.budgetForNextRequest()).toBe(10000);
    // after heavy use => capped at min
    controller.recordUsage(9500);
    expect(controller.budgetForNextRequest()).toBe(1000);
  });
});
