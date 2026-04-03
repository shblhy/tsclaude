import { describe, it, expect } from 'vitest';
import {
  parseTokenBudget,
  findTokenBudgetPositions,
  getBudgetContinuationMessage,
} from './token_budget';

describe('parseTokenBudget', () => {
  describe('shorthand-start', () => {
    it('+500k', () => {
      expect(parseTokenBudget('+500k')).toBe(500_000);
    });
    it('+2M', () => {
      expect(parseTokenBudget('+2M')).toBe(2_000_000);
    });
    it('+1.5m', () => {
      expect(parseTokenBudget('+1.5m')).toBe(1_500_000);
    });
    it('+1b', () => {
      expect(parseTokenBudget('+1b')).toBe(1_000_000_000);
    });
  });

  describe('shorthand-end', () => {
    it('at-end-of-sentence', () => {
      expect(parseTokenBudget('do more +500k')).toBe(500_000);
    });
  });

  describe('verbose', () => {
    it('use-500k-tokens', () => {
      expect(parseTokenBudget('use 500k tokens')).toBe(500_000);
    });
    it('spend-2M-tokens', () => {
      expect(parseTokenBudget('spend 2M tokens')).toBe(2_000_000);
    });
    it('use-in-sentence', () => {
      expect(parseTokenBudget('please use 1m tokens here')).toBe(1_000_000);
    });
  });

  describe('no-match', () => {
    it('plain-text', () => {
      expect(parseTokenBudget('hello world')).toBeNull();
    });
    it('empty', () => {
      expect(parseTokenBudget('')).toBeNull();
    });
    it('number-without-suffix', () => {
      expect(parseTokenBudget('+500')).toBeNull();
    });
  });
});

describe('findTokenBudgetPositions', () => {
  it('no-budget-empty', () => {
    expect(findTokenBudgetPositions('hello')).toEqual([]);
  });
  it('shorthand-found', () => {
    const positions = findTokenBudgetPositions('+500k do work');
    expect(positions.length).toBeGreaterThan(0);
  });
  it('verbose-found', () => {
    const positions = findTokenBudgetPositions('use 500k tokens for this');
    expect(positions.length).toBeGreaterThan(0);
    expect(positions[0].start).toBeGreaterThanOrEqual(0);
    expect(positions[0].end).toBeGreaterThan(positions[0].start);
  });
});

describe('getBudgetContinuationMessage', () => {
  it('contains-percentage', () => {
    const msg = getBudgetContinuationMessage(80, 80_000, 100_000);
    expect(msg).toContain('80%');
  });
  it('contains-turn-tokens', () => {
    const msg = getBudgetContinuationMessage(80, 80_000, 100_000);
    expect(msg).toContain('80,000');
  });
  it('contains-budget', () => {
    const msg = getBudgetContinuationMessage(80, 80_000, 100_000);
    expect(msg).toContain('100,000');
  });
  it('contains-keep-working', () => {
    const msg = getBudgetContinuationMessage(50, 50_000, 100_000);
    expect(msg).toContain('Keep working');
  });
});
