import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { auctionAlgorithm } from "./auction_algorithm.js";

describe("auctionAlgorithm", () => {
  it("solves 2x2 assignment", () => {
    // Maximize profit: [[4, 1], [2, 3]] → assign row0->col0, row1->col1 = 4+3=7
    const profit = [[4, 1], [2, 3]];
    const { assignment, totalProfit } = auctionAlgorithm(profit);
    assert.equal(totalProfit, 7);
    assert.equal(assignment[0], 0);
    assert.equal(assignment[1], 1);
  });

  it("solves 3x3 maximization", () => {
    const profit = [[9, 2, 7], [3, 6, 1], [5, 8, 4]];
    // opt: row0->col0(9), row1->col1(6), row2->col2(4)? = 19
    // or row0->col2(7), row1->col1(6), row2->col0(5)? = 18
    // or row0->col0(9), row1->col1(6), row2->col2(4) = 19
    const { totalProfit } = auctionAlgorithm(profit);
    assert.equal(totalProfit, 19);
  });

  it("produces valid permutation", () => {
    const profit = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
    const { assignment } = auctionAlgorithm(profit);
    const cols = new Set(assignment);
    assert.equal(cols.size, 3);
    for (const c of assignment) {
      assert.ok(c >= 0 && c < 3);
    }
  });

  it("handles uniform profit matrix", () => {
    const n = 3;
    const profit = Array(n).fill(null).map(() => Array(n).fill(10));
    const { totalProfit } = auctionAlgorithm(profit);
    assert.equal(totalProfit, 30);
  });

  it("finds globally optimal 4x4", () => {
    const profit = [
      [2, 3, 1, 4],
      [3, 1, 4, 2],
      [1, 4, 2, 3],
      [4, 2, 3, 1],
    ];
    // Each row has max in different column: row0->col3, row1->col2, row2->col1, row3->col0
    const { totalProfit } = auctionAlgorithm(profit);
    assert.equal(totalProfit, 16); // 4+4+4+4=16
  });
});
