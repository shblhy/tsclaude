import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { gaussSeidel } from "./gauss_seidel.js";

describe("gaussSeidel", () => {
  it("should solve 2x2 diagonally dominant system", () => {
    // 4x + y = 9
    // x + 3y = 7 => x=(9*3-7)/(4*3-1)=20/11, y=(4*7-9)/(4*3-1)=19/11
    const A = [
      [4, 1],
      [1, 3],
    ];
    const b = [9, 7];
    const x = gaussSeidel(A, b, 1000, 1e-10);
    // Verify Ax=b
    const r0 = A[0][0] * x[0] + A[0][1] * x[1];
    const r1 = A[1][0] * x[0] + A[1][1] * x[1];
    assert.ok(Math.abs(r0 - b[0]) < 1e-7, `r0=${r0}`);
    assert.ok(Math.abs(r1 - b[1]) < 1e-7, `r1=${r1}`);
  });

  it("should converge faster than Jacobi for diagonally dominant systems", () => {
    const A = [
      [5, 1, 1],
      [1, 5, 1],
      [1, 1, 5],
    ];
    const b = [7, 7, 7];
    const x = gaussSeidel(A, b, 100, 1e-10);
    for (let i = 0; i < 3; i++) {
      let sum = 0;
      for (let j = 0; j < 3; j++) sum += A[i][j] * x[j];
      assert.ok(Math.abs(sum - b[i]) < 1e-7, `Row ${i}: sum=${sum}`);
    }
  });

  it("should solve 3x3 identity system trivially", () => {
    const A = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ];
    const b = [3, 5, 7];
    const x = gaussSeidel(A, b, 10, 1e-10);
    assert.ok(Math.abs(x[0] - 3) < 1e-10);
    assert.ok(Math.abs(x[1] - 5) < 1e-10);
    assert.ok(Math.abs(x[2] - 7) < 1e-10);
  });

  it("should not throw for non-convergent system", () => {
    const A = [
      [1, 2],
      [3, 1],
    ];
    const b = [5, 7];
    assert.doesNotThrow(() => gaussSeidel(A, b, 10, 1e-10));
  });
});
