import { test } from "node:test";
import assert from "node:assert/strict";
import { gaussianElimination, gaussJordanInverse } from "./gaussian_elimination.js";

test("solve 2x2 system", () => {
  // 2x + y = 5, x + 3y = 10
  const A = [[2, 1, 5], [1, 3, 10]];
  const x = gaussianElimination(A);
  assert.ok(x !== null);
  assert.ok(Math.abs(x![0] - 1) < 1e-9);
  assert.ok(Math.abs(x![1] - 3) < 1e-9);
});

test("solve 3x3 system", () => {
  const A = [[1, 2, -1, 8], [2, -1, 1, 3], [3, 1, -1, 5]];
  const x = gaussianElimination(A);
  assert.ok(x !== null);
  // verify: 1*x0 + 2*x1 - 1*x2 ≈ 8
  const res = x![0] + 2 * x![1] - x![2];
  assert.ok(Math.abs(res - 8) < 1e-6);
});

test("singular system returns null", () => {
  const A = [[1, 2, 3], [2, 4, 6]];
  const x = gaussianElimination(A);
  assert.equal(x, null);
});

test("matrix inverse 2x2", () => {
  const inv = gaussJordanInverse([[2, 1], [5, 3]]);
  assert.ok(inv !== null);
  assert.ok(Math.abs(inv![0][0] - 3) < 1e-9);
  assert.ok(Math.abs(inv![0][1] + 1) < 1e-9);
});
