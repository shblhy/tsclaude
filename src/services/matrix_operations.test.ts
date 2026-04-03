import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MatrixOperations } from "./matrix_operations.js";

describe("MatrixOperations", () => {
  it("should add two matrices", () => {
    const a = [[1, 2], [3, 4]];
    const b = [[5, 6], [7, 8]];
    const result = MatrixOperations.add(a, b);
    assert.deepEqual(result, [[6, 8], [10, 12]]);
  });

  it("should multiply two matrices", () => {
    const a = [[1, 2], [3, 4]];
    const b = [[2, 0], [1, 2]];
    const result = MatrixOperations.multiply(a, b);
    assert.deepEqual(result, [[4, 4], [10, 8]]);
  });

  it("should transpose a matrix", () => {
    const a = [[1, 2, 3], [4, 5, 6]];
    const result = MatrixOperations.transpose(a);
    assert.deepEqual(result, [[1, 4], [2, 5], [3, 6]]);
  });

  it("should scale a matrix", () => {
    const a = [[1, 2], [3, 4]];
    const result = MatrixOperations.scale(a, 2);
    assert.deepEqual(result, [[2, 4], [6, 8]]);
  });

  it("should compute determinant of 2x2 matrix", () => {
    const a = [[1, 2], [3, 4]];
    assert.equal(MatrixOperations.determinant(a), -2);
  });

  it("should compute determinant of 3x3 matrix", () => {
    const a = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
    assert.equal(MatrixOperations.determinant(a), 0);
  });

  it("should create identity matrix", () => {
    const identity = MatrixOperations.identity(3);
    assert.deepEqual(identity, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  });

  it("should throw on dimension mismatch for add", () => {
    assert.throws(() => MatrixOperations.add([[1, 2]], [[1], [2]]), /dimension/i);
  });
});
