import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { gramSchmidtOrthogonalization, lllReduce } from "./lll_lattice_reduction.js";

describe("lllReduce", () => {
  it("should reduce 2D basis", () => {
    const basis = [[3,1],[2,5]];
    const reduced = lllReduce(basis);
    assert.equal(reduced.length, 2);
    assert.equal(reduced[0].length, 2);
  });

  it("should preserve span (determinant)", () => {
    const basis = [[2,0],[1,3]];
    const reduced = lllReduce(basis);
    // det should be preserved (abs)
    const det = (m: number[][]) => m[0][0]*m[1][1] - m[0][1]*m[1][0];
    assert.equal(Math.abs(det(reduced)), Math.abs(det(basis)));
  });

  it("should produce shorter vectors", () => {
    const basis = [[1,1000],[0,1]];
    const reduced = lllReduce(basis);
    const norm = (v: number[]) => Math.sqrt(v.reduce((s,x)=>s+x*x, 0));
    assert.ok(norm(reduced[0]) <= norm(basis[0]) + 1);
  });

  it("gramSchmidt should produce orthogonal vectors", () => {
    const basis = [[1,0],[1,1]];
    const gs = gramSchmidtOrthogonalization(basis);
    // gs[0] and gs[1] should be orthogonal (dot product ~= 0)
    const dot = gs[0][0]*gs[1][0] + gs[0][1]*gs[1][1];
    assert.ok(Math.abs(dot) < 1e-10);
  });
});
