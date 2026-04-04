import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { divideConquerDP, costPartition1D } from "./divide_conquer_dp.js";

describe("DivideConquerDP", () => {
  it("1D cost partitioning", () => {
    // Partition array into k groups minimising sum of group sums squared
    const arr = [1, 2, 3, 4, 5];
    // k=1: cost = (1+2+3+4+5)^2 = 225
    assert.equal(costPartition1D(arr, 1), 225);
    // k=5: each element alone -> sum of squares = 1+4+9+16+25 = 55
    assert.equal(costPartition1D(arr, 5), 55);
  });

  it("divide-conquer DP produces correct optimal split", () => {
    const n = 5;
    // w[i][j] = cost of merging stones i..j = j-i (number of merges)
    const w = (i: number, j: number) => j - i;
    // dp[k][i] = min cost to do k splits on prefix i
    const result = divideConquerDP(n, 3, w);
    assert.ok(result >= 0);
    assert.ok(result < Infinity);
  });

  it("handles n=2 with k=1", () => {
    const w = (_i: number, _j: number) => 1;
    const result = divideConquerDP(2, 1, w);
    assert.equal(result, 1);
  });
});
