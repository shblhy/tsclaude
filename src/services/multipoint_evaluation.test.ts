import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { multipointEval, polyEval } from "./multipoint_evaluation.js";

describe("MultipointEvaluation", () => {
  it("evaluates polynomial at multiple points", () => {
    // p(x) = x^2 + 2x + 1 = (x+1)^2
    const poly = [1, 2, 1]; // constant first: 1 + 2x + x^2
    const points = [0, 1, 2, 3, -1];
    const results = multipointEval(poly, points);
    assert.ok(Math.abs(results[0] - 1) < 1e-9);   // p(0) = 1
    assert.ok(Math.abs(results[1] - 4) < 1e-9);   // p(1) = 4
    assert.ok(Math.abs(results[2] - 9) < 1e-9);   // p(2) = 9
    assert.ok(Math.abs(results[3] - 16) < 1e-9);  // p(3) = 16
    assert.ok(Math.abs(results[4] - 0) < 1e-9);   // p(-1) = 0
  });

  it("matches naive evaluation", () => {
    const poly = [3, -2, 1, 4]; // 3 - 2x + x^2 + 4x^3
    const points = [-2, -1, 0, 1, 2];
    const fast = multipointEval(poly, points);
    const naive = points.map(x => polyEval(poly, x));
    for (let i = 0; i < points.length; i++) {
      assert.ok(Math.abs(fast[i] - naive[i]) < 1e-6,
        `mismatch at x=${points[i]}: fast=${fast[i]}, naive=${naive[i]}`);
    }
  });

  it("handles constant polynomial", () => {
    const poly = [7]; // p(x) = 7
    const points = [0, 1, -5, 100];
    const results = multipointEval(poly, points);
    results.forEach(r => assert.ok(Math.abs(r - 7) < 1e-9));
  });

  it("handles empty points", () => {
    const results = multipointEval([1, 2, 3], []);
    assert.deepEqual(results, []);
  });

  it("evaluates at single point", () => {
    const poly = [1, 0, 1]; // 1 + x^2
    const results = multipointEval(poly, [3]);
    assert.ok(Math.abs(results[0] - 10) < 1e-9); // 1 + 9 = 10
  });
});
