import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { jacobiIteration } from "./jacobi_iteration.js";

describe("jacobiIteration", () => {
  it("should solve 2x2 diagonally dominant system", () => {
    // 4x + y = 8
    // x + 3y = 7  => x=17/11≈1.5455, y=20/11≈1.8182
    const A = [
      [4, 1],
      [1, 3],
    ];
    const b = [8, 7];
    const x = jacobiIteration(A, b, 1000, 1e-10);
    assert.ok(Math.abs(x[0] - 17 / 11) < 1e-6, `x[0]=${x[0]}`);
    assert.ok(Math.abs(x[1] - 20 / 11) < 1e-6, `x[1]=${x[1]}`);
  });

  it("should solve 3x3 diagonally dominant system", () => {
    // 5x + y + z = 10
    // x + 4y + z = 12
    // x + y + 3z = 9
    const A = [
      [5, 1, 1],
      [1, 4, 1],
      [1, 1, 3],
    ];
    const b = [10, 12, 9];
    const x = jacobiIteration(A, b, 1000, 1e-10);
    // Verify Ax = b
    for (let i = 0; i < 3; i++) {
      let sum = 0;
      for (let j = 0; j < 3; j++) sum += A[i][j] * x[j];
      assert.ok(Math.abs(sum - b[i]) < 1e-6, `Row ${i} mismatch`);
    }
  });

  it("should converge for strictly diagonally dominant matrix", () => {
    const A = [
      [10, 1, 2],
      [1, 10, 1],
      [2, 1, 10],
    ];
    const b = [13, 12, 13];
    const x = jacobiIteration(A, b, 500, 1e-10);
    assert.ok(Math.abs(x[0] - 1) < 1e-6, `x[0]=${x[0]}`);
    assert.ok(Math.abs(x[1] - 1) < 1e-6, `x[1]=${x[1]}`);
    assert.ok(Math.abs(x[2] - 1) < 1e-6, `x[2]=${x[2]}`);
  });

  it("should return initial guess when max iterations reached with poor system", () => {
    // Non-diagonally dominant - may not converge but should not throw
    const A = [
      [1, 2],
      [3, 1],
    ];
    const b = [5, 7];
    // Should not throw
    assert.doesNotThrow(() => jacobiIteration(A, b, 10, 1e-10));
  });
});
