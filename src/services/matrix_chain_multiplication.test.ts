import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { matrixChainOrder, printOptimalParens } from "./matrix_chain_multiplication.js";

describe("MatrixChainMultiplication", () => {
  it("computes minimum multiplications for 3 matrices", () => {
    // A: 10x30, B: 30x5, C: 5x60
    const dims = [10, 30, 5, 60];
    const { minOps } = matrixChainOrder(dims);
    assert.equal(minOps, 4500);
  });

  it("computes minimum multiplications for 4 matrices", () => {
    // A: 40x20, B: 20x30, C: 30x10, D: 10x30
    const dims = [40, 20, 30, 10, 30];
    const { minOps } = matrixChainOrder(dims);
    assert.equal(minOps, 26000);
  });

  it("handles single matrix", () => {
    const dims = [5, 10];
    const { minOps } = matrixChainOrder(dims);
    assert.equal(minOps, 0);
  });

  it("handles two matrices", () => {
    const dims = [10, 20, 30];
    const { minOps } = matrixChainOrder(dims);
    assert.equal(minOps, 6000);
  });

  it("returns optimal parenthesization string", () => {
    const dims = [10, 30, 5, 60];
    const { split } = matrixChainOrder(dims);
    const parens = printOptimalParens(split, 0, dims.length - 2);
    assert.ok(typeof parens === "string");
    assert.ok(parens.length > 0);
  });
});
