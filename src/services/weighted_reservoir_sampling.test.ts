import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { weightedReservoirSample, reservoirSampleK, efraimidisSpiral } from './weighted_reservoir_sampling.js';

describe('weightedReservoirSample', () => {
  it('always selects the only element with full weight', () => {
    const items = [{ value: 'only', weight: 1 }];
    const result = weightedReservoirSample(items, 1);
    assert.deepEqual(result, ['only']);
  });

  it('returns k items from stream', () => {
    const items = Array.from({ length: 100 }, (_, i) => ({ value: i, weight: 1 }));
    const result = weightedReservoirSample(items, 10);
    assert.equal(result.length, 10);
    // All items should be from the original set
    assert.ok(result.every(v => v >= 0 && v < 100));
  });

  it('respects k <= n constraint', () => {
    const items = [
      { value: 'a', weight: 1 },
      { value: 'b', weight: 2 },
      { value: 'c', weight: 3 },
    ];
    const result = weightedReservoirSample(items, 5);
    assert.equal(result.length, 3); // can't sample more than available
  });
});

describe('reservoirSampleK', () => {
  it('samples k elements uniformly from array', () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result = reservoirSampleK(arr, 4);
    assert.equal(result.length, 4);
    assert.ok(result.every(v => arr.includes(v)));
  });

  it('returns all elements when k >= n', () => {
    const arr = [1, 2, 3];
    const result = reservoirSampleK(arr, 10);
    assert.equal(result.length, 3);
  });
});

describe('efraimidisSpiral', () => {
  it('biases selection toward higher-weight items', () => {
    // Item B has 9x the weight of A; in 10000 trials B should dominate
    const items = [
      { value: 'A', weight: 1 },
      { value: 'B', weight: 9 },
    ];
    const counts: Record<string, number> = { A: 0, B: 0 };
    const trials = 10000;
    for (let i = 0; i < trials; i++) {
      const result = efraimidisSpiral(items, 1);
      counts[result[0]]++;
    }
    // B should be selected roughly 90% of the time
    assert.ok(counts['B'] / trials > 0.85);
    assert.ok(counts['A'] / trials < 0.15);
  });
});
