import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MatrixChainDP } from "./matrix_chain_dp.js";

describe("MatrixChainDP", () => {
  it("computes minimum multiplications for 4 matrices", () => {
    // dimensions [40,20,30,10,30]
    // matrices: 40x20, 20x30, 30x10, 10x30
    const mc = new MatrixChainDP([40, 20, 30, 10, 30]);
    assert.equal(mc.minOperations(), 26000);
  });

  it("single matrix requires 0 operations", () => {
    const mc = new MatrixChainDP([10, 20]);
    assert.equal(mc.minOperations(), 0);
  });

  it("two matrices: dims p x q x r = p*q*r", () => {
    const mc = new MatrixChainDP([2, 3, 4]);
    assert.equal(mc.minOperations(), 24); // 2*3*4
  });

  it("returns optimal parenthesization string", () => {
    const mc = new MatrixChainDP([40, 20, 30, 10, 30]);
    const paren = mc.getParenthesization();
    assert.ok(typeof paren === "string");
    assert.ok(paren.includes("A"));
  });

  it("three matrices [10,30,5,60]", () => {
    const mc = new MatrixChainDP([10, 30, 5, 60]);
    assert.equal(mc.minOperations(), 4500); // (A1 A2) A3 = 10*30*5 + 10*5*60 = 1500+3000 = 4500
  });
});
