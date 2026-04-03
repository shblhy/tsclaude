import { describe, it, expect, beforeEach } from 'vitest';
import { CostBudgetAlarm } from './cost_budget_alarm';

describe('CostBudgetAlarm', () => {
  let alarm: CostBudgetAlarm;

  beforeEach(() => {
    alarm = new CostBudgetAlarm({ dailyLimitUsd: 10, warnThresholdPct: 80 });
  });

  it('starts with no spend', () => {
    expect(alarm.spentUsd()).toBe(0);
  });

  it('records spend correctly', () => {
    alarm.record(2.5);
    expect(alarm.spentUsd()).toBeCloseTo(2.5);
  });

  it('isOverBudget returns false when under limit', () => {
    alarm.record(5);
    expect(alarm.isOverBudget()).toBe(false);
  });

  it('isOverBudget returns true when spend exceeds limit', () => {
    alarm.record(11);
    expect(alarm.isOverBudget()).toBe(true);
  });

  it('isWarnLevel returns true when spend exceeds warn threshold', () => {
    alarm.record(8.5); // 85% of 10
    expect(alarm.isWarnLevel()).toBe(true);
  });

  it('isWarnLevel returns false when below warn threshold', () => {
    alarm.record(7); // 70% of 10
    expect(alarm.isWarnLevel()).toBe(false);
  });

  it('remainingUsd returns budget minus spent', () => {
    alarm.record(3);
    expect(alarm.remainingUsd()).toBeCloseTo(7);
  });

  it('remainingUsd never goes below 0', () => {
    alarm.record(15);
    expect(alarm.remainingUsd()).toBe(0);
  });

  it('percentUsed reflects spend ratio', () => {
    alarm.record(5);
    expect(alarm.percentUsed()).toBeCloseTo(50);
  });

  it('reset clears all spend', () => {
    alarm.record(6);
    alarm.reset();
    expect(alarm.spentUsd()).toBe(0);
    expect(alarm.isOverBudget()).toBe(false);
  });

  it('status returns "ok" when under warn level', () => {
    alarm.record(3);
    expect(alarm.status()).toBe('ok');
  });

  it('status returns "warn" when at warn level', () => {
    alarm.record(8.5);
    expect(alarm.status()).toBe('warn');
  });

  it('status returns "over" when budget exceeded', () => {
    alarm.record(11);
    expect(alarm.status()).toBe('over');
  });

  it('summary returns spend and limit info', () => {
    alarm.record(4);
    const s = alarm.summary();
    expect(s).toContain('4');
    expect(s).toContain('10');
  });
});
