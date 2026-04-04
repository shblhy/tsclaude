import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { smawk, isMonotoneMinima } from "./smawk_algorithm.js";

describe("SMAWKAlgorithm", () => {
  it("finds row minima in totally monotone matrix", () => {
    // Valid totally monotone matrix: minima columns are strictly non-decreasing
    const matrix = [
      [3, 2, 1, 2, 3],   // min at col 2
      [4, 3, 2, 1, 2],   // min at col 3
      [5, 4, 3, 2, 1],   // min at col 4
    ];
    const result = smawk(matrix);
    // Verify each result[i] is the column of minimum in row i
    for (let i = 0; i < matrix.length; i++) {
      assert.equal(matrix[i][result[i]], Math.min(...matrix[i]));
    }
  });

  it("handles 1x1 matrix", () => {
    const result = smawk([[42]]);
    assert.deepEqual(result, [0]);
  });

  it("handles single row matrix", () => {
    const result = smawk([[3, 1, 4, 1, 5]]);
    assert.ok(result[0] === 1 || result[0] === 3); // both are min=1
  });

  it("handles single column matrix", () => {
    const result = smawk([[5], [3], [7], [2]]);
    for (let i = 0; i < 4; i++) assert.equal(result[i], 0);
  });

  it("verifies totally monotone property", () => {
    const matrix = [
      [9, 8, 7],
      [5, 3, 2],
      [6, 4, 2],
    ];
    assert.equal(isMonotoneMinima(matrix), true);
  });

  it("handles symmetric distance matrix style", () => {
    // f(i,j) = |i - j|^2 type (Monge array property)
    const n = 5;
    const matrix: number[][] = [];
    for (let i = 0; i < n; i++) {
      matrix.push([]);
      for (let j = 0; j < n; j++) {
        matrix[i].push((i - j) * (i - j));
      }
    }
    const result = smawk(matrix);
    for (let i = 0; i < n; i++) {
      assert.equal(result[i], i); // min |i-j|^2 is at j=i
    }
  });
});
