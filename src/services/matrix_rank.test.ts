import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { matrixRank, matrixRankMod2, gaussianElimination, solveLinearSystem } from "./matrix_rank.js";

describe("MatrixRank", () => {
  it("computes rank of identity matrix", () => {
    const identity = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    assert.equal(matrixRank(identity), 3);
  });

  it("computes rank of rank-deficient matrix", () => {
    // Row 3 = Row 1 + Row 2
    const m = [[1, 2, 3], [4, 5, 6], [5, 7, 9]];
    assert.equal(matrixRank(m), 2);
  });

  it("computes rank of zero matrix", () => {
    const m = [[0, 0], [0, 0]];
    assert.equal(matrixRank(m), 0);
  });

  it("computes rank over GF(2)", () => {
    // Bits: 3 vectors in GF(2)
    const m = [[1, 1, 0], [0, 1, 1], [1, 0, 1]]; // row 3 = row 1 XOR row 2
    assert.equal(matrixRankMod2(m), 2);
  });

  it("solves full rank linear system", () => {
    // 2x + y = 5, x + 3y = 10
    const solution = solveLinearSystem([[2, 1, 5], [1, 3, 10]]);
    assert.ok(solution !== null);
    assert.ok(Math.abs(solution[0] - 1) < 1e-9);
    assert.ok(Math.abs(solution[1] - 3) < 1e-9);
  });

  it("returns null for unsolvable system", () => {
    // 2x + y = 5, 4x + 2y = 7 (inconsistent)
    const solution = solveLinearSystem([[2, 1, 5], [4, 2, 7]]);
    assert.equal(solution, null);
  });
});
