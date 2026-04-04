import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MonotonicDeque } from "./deque_monotonic.js";

describe("MonotonicDeque", () => {
  it("sliding window maximum", () => {
    const nums = [1, 3, -1, -3, 5, 3, 6, 7];
    const k = 3;
    const dq = new MonotonicDeque("max");
    const result: number[] = [];
    for (let i = 0; i < nums.length; i++) {
      dq.push(i, nums[i]);
      dq.evictBefore(i - k + 1);
      if (i >= k - 1) result.push(dq.front()!);
    }
    assert.deepEqual(result, [3, 3, 5, 5, 6, 7]);
  });

  it("sliding window minimum", () => {
    const nums = [4, 2, 7, 1, 5, 3];
    const k = 3;
    const dq = new MonotonicDeque("min");
    const result: number[] = [];
    for (let i = 0; i < nums.length; i++) {
      dq.push(i, nums[i]);
      dq.evictBefore(i - k + 1);
      if (i >= k - 1) result.push(dq.front()!);
    }
    assert.deepEqual(result, [2, 1, 1, 1]);
  });

  it("empty deque returns undefined", () => {
    const dq = new MonotonicDeque("max");
    assert.equal(dq.front(), undefined);
  });

  it("single element window", () => {
    const dq = new MonotonicDeque("max");
    dq.push(0, 42);
    assert.equal(dq.front(), 42);
  });
});
