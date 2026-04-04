import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { jonkerVolgenant } from "./jonker_volgenant.js";

describe("jonkerVolgenant", () => {
  it("solves 2x2 assignment", () => {
    // cost = [[1, 4], [3, 2]]
    // opt: row0->col0(1) + row1->col1(2) = 3
    const cost = [[1, 4], [3, 2]];
    const { assignment, totalCost } = jonkerVolgenant(cost);
    assert.equal(totalCost, 3);
    assert.equal(assignment[0], 0);
    assert.equal(assignment[1], 1);
  });

  it("solves 3x3 assignment", () => {
    // cost = [[2, 3, 1], [5, 4, 8], [5, 6, 8]]
    // opt: row0->col2(1) + row1->col1(4) + row2->col0(5) = 10
    const cost = [[2, 3, 1], [5, 4, 8], [5, 6, 8]];
    const { totalCost } = jonkerVolgenant(cost);
    assert.equal(totalCost, 10);
  });

  it("handles uniform cost", () => {
    const n = 4;
    const cost = Array(n).fill(null).map(() => Array(n).fill(5));
    const { totalCost } = jonkerVolgenant(cost);
    assert.equal(totalCost, 5 * n);
  });

  it("solves 4x4 known optimal", () => {
    const cost = [
      [7, 4, 3, 4],
      [9, 5, 5, 7],
      [5, 5, 2, 6],
      [6, 4, 5, 4],
    ];
    const { totalCost } = jonkerVolgenant(cost);
    assert.equal(totalCost, 17); // opt: row0->col2, row1->col1, row2->col0, row3->col3
  });

  it("produces valid permutation", () => {
    const cost = [[5, 9, 1], [10, 3, 2], [8, 7, 4]];
    const { assignment } = jonkerVolgenant(cost);
    const assigned = new Set(assignment);
    assert.equal(assigned.size, 3);
    for (const c of assignment) {
      assert.ok(c >= 0 && c < 3);
    }
  });
});
