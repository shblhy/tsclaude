import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { countWaysToClimbStairs, climbStairsDP, climbStairsMemo } from "./stair_climbing.js";

describe("StairClimbing", () => {
  it("computes ways with steps {1,2}", () => {
    // n=4: 1+1+1+1, 1+1+2, 1+2+1, 2+1+1, 2+2 = 5 ways
    assert.equal(countWaysToClimbStairs(4, [1, 2]), 5);
  });

  it("base case n=0 is 1 (empty path)", () => {
    assert.equal(countWaysToClimbStairs(0, [1, 2]), 1);
  });

  it("base case n=1 with step 1", () => {
    assert.equal(countWaysToClimbStairs(1, [1]), 1);
  });

  it("steps {1,2,3} for n=4", () => {
    assert.equal(countWaysToClimbStairs(4, [1, 2, 3]), 7);
  });

  it("climbStairsDP matches recursive for n=10", () => {
    const steps = [1, 2, 3];
    const dp = climbStairsDP(10, steps);
    const memo = climbStairsMemo(10, steps);
    assert.equal(dp, memo);
  });

  it("large n=30 with {1,2} returns correct Fibonacci-based value", () => {
    const result = climbStairsDP(30, [1, 2]);
    assert.ok(result > 0);
    assert.equal(result, 1346269); // fib(32)
  });
});
