import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fisherYatesShuffle, seededShuffle, reservoirSample } from './fisher_yates_shuffle.js';

describe('fisherYatesShuffle', () => {
  it('should return array with same elements', () => {
    const arr = [1, 2, 3, 4, 5];
    const shuffled = fisherYatesShuffle([...arr]);
    shuffled.sort((a, b) => a - b);
    assert.deepEqual(shuffled, [1, 2, 3, 4, 5]);
  });

  it('should handle empty array', () => {
    assert.deepEqual(fisherYatesShuffle([]), []);
  });

  it('should handle single element', () => {
    assert.deepEqual(fisherYatesShuffle([42]), [42]);
  });

  it('seededShuffle should produce deterministic output', () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8];
    const r1 = seededShuffle([...arr], 42);
    const r2 = seededShuffle([...arr], 42);
    assert.deepEqual(r1, r2);
  });

  it('different seeds produce different results', () => {
    const arr = Array.from({ length: 20 }, (_, i) => i);
    const r1 = seededShuffle([...arr], 1);
    const r2 = seededShuffle([...arr], 2);
    assert.notDeepEqual(r1, r2);
  });

  it('reservoirSample should return k items from stream', () => {
    const stream = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const sample = reservoirSample(stream, 4, 42);
    assert.equal(sample.length, 4);
    // All items should come from the original stream
    for (const item of sample) {
      assert.ok(stream.includes(item));
    }
    // No duplicates
    assert.equal(new Set(sample).size, 4);
  });

  it('reservoirSample with k >= n returns all items', () => {
    const stream = [1, 2, 3];
    const sample = reservoirSample(stream, 10, 1);
    assert.equal(sample.length, 3);
  });
});
