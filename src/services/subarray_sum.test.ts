import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { subarraySum, maxSubarraySum, minSubarrayLen, subarraySumEqualsK } from './subarray_sum.js';

describe('subarraySum', () => {
  it('finds count of subarrays summing to k', () => {
    assert.equal(subarraySum([1, 1, 1], 2), 2);
  });

  it('returns 0 when no subarray sums to k', () => {
    assert.equal(subarraySum([1, 2, 3], 7), 0);
  });

  it('handles negative numbers', () => {
    assert.equal(subarraySum([1, -1, 1, -1], 0), 4);
  });
});

describe('maxSubarraySum (Kadane)', () => {
  it('finds maximum subarray sum', () => {
    assert.equal(maxSubarraySum([-2, 1, -3, 4, -1, 2, 1, -5, 4]), 6);
  });

  it('handles all negative', () => {
    assert.equal(maxSubarraySum([-1, -2, -3]), -1);
  });

  it('handles single element', () => {
    assert.equal(maxSubarraySum([5]), 5);
  });
});

describe('minSubarrayLen', () => {
  it('finds minimum length subarray with sum >= target', () => {
    assert.equal(minSubarrayLen(7, [2, 3, 1, 2, 4, 3]), 2);
  });

  it('returns 0 when no subarray meets target', () => {
    assert.equal(minSubarrayLen(100, [1, 2, 3]), 0);
  });

  it('handles exact match with full array', () => {
    assert.equal(minSubarrayLen(15, [1, 2, 3, 4, 5]), 5);
  });
});

describe('subarraySumEqualsK', () => {
  it('returns all subarrays summing to k', () => {
    const result = subarraySumEqualsK([1, 2, 3, 1, 2], 3);
    assert.ok(result.some(([i, j]) => i === 0 && j === 1));
    assert.ok(result.some(([i, j]) => i === 2 && j === 2));
  });
});
