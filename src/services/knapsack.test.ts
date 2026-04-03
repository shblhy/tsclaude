import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { knapsack01, knapsackUnbounded } from './knapsack.ts';

describe('knapsack01', () => {
  it('selects optimal items within capacity', () => {
    const items = [
      { weight: 2, value: 3 },
      { weight: 3, value: 4 },
      { weight: 4, value: 5 },
      { weight: 5, value: 6 },
    ];
    const result = knapsack01(items, 8);
    assert.equal(result.maxValue, 10); // items 0+2 or 1+2 etc.
  });

  it('returns 0 for zero capacity', () => {
    const items = [{ weight: 1, value: 100 }];
    const result = knapsack01(items, 0);
    assert.equal(result.maxValue, 0);
  });

  it('returns 0 for empty items', () => {
    const result = knapsack01([], 10);
    assert.equal(result.maxValue, 0);
  });

  it('each item selected at most once', () => {
    const items = [{ weight: 5, value: 10 }, { weight: 5, value: 10 }];
    const result = knapsack01(items, 7);
    assert.equal(result.selectedItems.length, 1);
  });
});

describe('knapsackUnbounded', () => {
  it('can select same item multiple times', () => {
    const items = [
      { weight: 1, value: 1 },
      { weight: 3, value: 4 },
      { weight: 4, value: 5 },
    ];
    // Capacity 10: 3x item[1] (weight=3*3=9, value=12) + item[0] = 13? or 2*item[2] = 10
    const result = knapsackUnbounded(items, 6);
    assert.equal(result.maxValue, 8); // 2x item[1] weight=6, value=8
  });

  it('empty items returns 0', () => {
    const result = knapsackUnbounded([], 10);
    assert.equal(result.maxValue, 0);
  });
});
