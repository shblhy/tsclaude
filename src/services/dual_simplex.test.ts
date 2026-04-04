import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DualSimplex } from "./dual_simplex.js";

function near(a: number, b: number, eps = 1e-6): boolean {
  return Math.abs(a - b) < eps;
}

describe("DualSimplex", () => {
  it("solves basic LP: min 2x+3y s.t. -x-y<=-4, -x<=-1, -y<=-1", () => {
    // Equivalent to: x+y>=4, x>=1, y>=1, x>=0, y>=0
    // Optimal: x=3, y=1 → value=9, or x=1,y=3 → value=11
    // Dual simplex gives value in objective row (positive = obj value for min)
    const ds = new DualSimplex(
      [2, 3],
      [[-1, -1], [-1, 0], [0, -1]],
      [-4, -1, -1]
    );
    const result = ds.solve();
    assert.ok(result !== null);
    // The dual simplex tableau stores obj as c^T x; value in tableau has sign
    // x=[3,1]: 2*3+3*1=9 or we check the solution directly
    const objVal = result.x[0] * 2 + result.x[1] * 3;
    assert.ok(near(objVal, 9, 1e-6));
  });

  it("solves simple LP: min x s.t. x>=1", () => {
    // As: -x <= -1 → dual simplex start is dual feasible (c=[1]>=0)
    const ds = new DualSimplex([1], [[-1]], [-1]);
    const result = ds.solve();
    assert.ok(result !== null);
    assert.ok(near(result.x[0], 1, 1e-6));
  });

  it("detects infeasible LP", () => {
    // x <= -1 and -x <= -1 → x<=-1 and x>=1: infeasible
    const ds = new DualSimplex([1], [[1], [-1]], [-1, -1]);
    const result = ds.solve();
    assert.equal(result, null);
  });

  it("handles equality constraint: min x+y s.t. x+y>=2", () => {
    // As: -x-y <= -2 → dual feasible since c=[1,1]>=0
    const ds = new DualSimplex([1, 1], [[-1, -1]], [-2]);
    const result = ds.solve();
    assert.ok(result !== null);
    const objVal = result.x[0] + result.x[1];
    assert.ok(near(objVal, 2, 1e-6));
  });

  it("solves 3-variable LP: min x+y+z s.t. x>=1, y>=2, z>=3", () => {
    const ds = new DualSimplex(
      [1, 1, 1],
      [[-1, 0, 0], [0, -1, 0], [0, 0, -1]],
      [-1, -2, -3]
    );
    const result = ds.solve();
    assert.ok(result !== null);
    const objVal = result.x[0] + result.x[1] + result.x[2];
    assert.ok(near(objVal, 6, 1e-6));
  });
});
