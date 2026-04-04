import { test } from "node:test";
import assert from "node:assert/strict";
import { lagrangeInterpolate, berlekampWelch } from "./berlekamp_welch.js";

test("lagrange interpolation with no errors", () => {
  // polynomial p(x) = x^2: points (0,0),(1,1),(2,4),(3,9)
  const xs = [0, 1, 2, 3];
  const ys = [0, 1, 4, 9];
  assert.strictEqual(lagrangeInterpolate(xs, ys, 4), 16);
  assert.strictEqual(lagrangeInterpolate(xs, ys, 5), 25);
});

test("berlekampWelch recovers polynomial with 0 errors", () => {
  // p(x) = 2x + 1: at x=0,1,2 => 1,3,5
  const xs = [0, 1, 2];
  const ys = [1, 3, 5];
  const coeffs = berlekampWelch(xs, ys, 0);
  // evaluate at x=3 should give 7
  const val = coeffs.reduce((acc, c, i) => acc + c * Math.pow(3, i), 0);
  assert.ok(Math.abs(val - 7) < 1e-6);
});

test("lagrange interpolation for degree 0", () => {
  const xs = [1, 2, 3];
  const ys = [5, 5, 5]; // constant 5
  assert.ok(Math.abs(lagrangeInterpolate(xs, ys, 0) - 5) < 1e-6);
  assert.ok(Math.abs(lagrangeInterpolate(xs, ys, 4) - 5) < 1e-6);
});

test("lagrange with linear polynomial", () => {
  const xs = [0, 1];
  const ys = [3, 5]; // p(x) = 2x + 3
  assert.ok(Math.abs(lagrangeInterpolate(xs, ys, 2) - 7) < 1e-6);
});
