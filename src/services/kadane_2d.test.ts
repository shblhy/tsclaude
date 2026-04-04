import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { maxSubmatrixSum } from "./kadane_2d.js";

describe("maxSubmatrixSum", () => {
  it("should find max submatrix sum", () => {
    const matrix = [
      [1, -2, 3],
      [4, -1, 2],
      [-3, 5, -1]
    ];
    const result = maxSubmatrixSum(matrix);
    assert.equal(result.sum, 8); // rows 0-2, cols 0-2: 1-2+3+4-1+2-3+5-1=8
  });

  it("should handle all negative matrix", () => {
    const matrix = [[-1,-2],[-3,-4]];
    const result = maxSubmatrixSum(matrix);
    assert.equal(result.sum, -1);
  });

  it("should handle single cell", () => {
    const result = maxSubmatrixSum([[5]]);
    assert.equal(result.sum, 5);
  });

  it("should return correct bounds for all-positive", () => {
    const matrix = [[1,2],[3,4]];
    const result = maxSubmatrixSum(matrix);
    assert.equal(result.sum, 10);
    assert.equal(result.r1, 0);
    assert.equal(result.r2, 1);
    assert.equal(result.c1, 0);
    assert.equal(result.c2, 1);
  });
});
