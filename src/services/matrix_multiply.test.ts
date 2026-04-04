import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { matrixMultiply } from "./matrix_multiply.ts";

describe("matrixMultiply", () => {
  it("should multiply 2x2 matrices", () => {
    const a = [[1,2],[3,4]];
    const b = [[5,6],[7,8]];
    assert.deepStrictEqual(matrixMultiply(a, b), [[19,22],[43,50]]);
  });

  it("should multiply rectangular matrices", () => {
    const a = [[1,2,3]];
    const b = [[1],[2],[3]];
    assert.deepStrictEqual(matrixMultiply(a, b), [[14]]);
  });

  it("should throw on dimension mismatch", () => {
    assert.throws(() => matrixMultiply([[1,2]], [[1,2]]));
  });
});
