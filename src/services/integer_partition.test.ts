import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { countPartitions, listPartitions, conjugatePartition } from './integer_partition.js';

describe('IntegerPartition', () => {
  it('counts partitions of small numbers', () => {
    assert.equal(countPartitions(0), 1);
    assert.equal(countPartitions(1), 1);
    assert.equal(countPartitions(4), 5);  // 4,3+1,2+2,2+1+1,1+1+1+1
    assert.equal(countPartitions(5), 7);
  });

  it('lists all partitions of 4', () => {
    const parts = listPartitions(4);
    assert.equal(parts.length, 5);
    assert.deepEqual(parts[0], [4]);
    assert.deepEqual(parts[parts.length - 1], [1, 1, 1, 1]);
  });

  it('computes conjugate partition', () => {
    // conjugate of [3,2,1] is [3,2,1]
    assert.deepEqual(conjugatePartition([3, 2, 1]), [3, 2, 1]);
    // conjugate of [4,2] is [2,2,1,1]
    assert.deepEqual(conjugatePartition([4, 2]), [2, 2, 1, 1]);
  });

  it('handles n=1', () => {
    const parts = listPartitions(1);
    assert.equal(parts.length, 1);
    assert.deepEqual(parts[0], [1]);
  });
});
