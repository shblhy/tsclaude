import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MonotoneQueue } from './monotone_queue.js';

describe('MonotoneQueue', () => {
  it('should return sliding window maximum', () => {
    const nums = [1, 3, -1, -3, 5, 3, 6, 7];
    const k = 3;
    const result: number[] = [];
    const mq = new MonotoneQueue<number>((a, b) => a - b); // max queue
    for (let i = 0; i < nums.length; i++) {
      mq.pushBack(nums[i], i);
      if (i >= k) mq.popFrontIfIndex(i - k);
      if (i >= k - 1) result.push(mq.front()!);
    }
    assert.deepEqual(result, [3, 3, 5, 5, 6, 7]);
  });

  it('should return sliding window minimum with reversed comparator', () => {
    const nums = [1, 3, -1, -3, 5, 3, 6, 7];
    const k = 3;
    const result: number[] = [];
    const mq = new MonotoneQueue<number>((a, b) => b - a); // min queue
    for (let i = 0; i < nums.length; i++) {
      mq.pushBack(nums[i], i);
      if (i >= k) mq.popFrontIfIndex(i - k);
      if (i >= k - 1) result.push(mq.front()!);
    }
    assert.deepEqual(result, [-1, -3, -3, -3, 3, 3]);
  });

  it('should be empty initially', () => {
    const mq = new MonotoneQueue<number>((a, b) => a - b);
    assert.equal(mq.front(), undefined);
    assert.equal(mq.size(), 0);
  });

  it('should handle single-element window', () => {
    const mq = new MonotoneQueue<number>((a, b) => a - b);
    mq.pushBack(42, 0);
    assert.equal(mq.front(), 42);
    assert.equal(mq.size(), 1);
  });
});
