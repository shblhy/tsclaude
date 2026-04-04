import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lagrangeInterpolate, lagrangePolynomial, newtonInterpolate } from "./lagrange_interpolation.js";

const EPS = 1e-9;
function near(a: number, b: number) { return Math.abs(a - b) < EPS; }

describe("LagrangeInterpolation", () => {
  it("interpolates through 2 points (line)", () => {
    const xs = [0, 2];
    const ys = [1, 5]; // y = 2x + 1
    assert.ok(near(lagrangeInterpolate(xs, ys, 1), 3));
    assert.ok(near(lagrangeInterpolate(xs, ys, 3), 7));
  });

  it("interpolates through 3 points (parabola)", () => {
    // y = x^2: points (0,0),(1,1),(2,4)
    const xs = [0, 1, 2];
    const ys = [0, 1, 4];
    assert.ok(near(lagrangeInterpolate(xs, ys, 1.5), 2.25));
    assert.ok(near(lagrangeInterpolate(xs, ys, 3), 9));
  });

  it("interpolates at given sample points exactly", () => {
    const xs = [1, 3, 5, 7];
    const ys = [2, 8, 18, 32]; // y = 0.5x^2 + 1.5x - 1
    for (let i = 0; i < 4; i++) {
      assert.ok(near(lagrangeInterpolate(xs, ys, xs[i]), ys[i]));
    }
  });

  it("lagrangePolynomial returns evaluator function", () => {
    const xs = [0, 1, 2];
    const ys = [0, 1, 4]; // y = x^2
    const poly = lagrangePolynomial(xs, ys);
    assert.ok(near(poly(0), 0));
    assert.ok(near(poly(1), 1));
    assert.ok(near(poly(2), 4));
    assert.ok(near(poly(1.5), 2.25));
  });

  it("Newton divided differences give same result", () => {
    const xs = [0, 1, 2, 3];
    const ys = [1, 2, 5, 10]; // some polynomial
    for (let x = 0; x <= 3; x++) {
      const l = lagrangeInterpolate(xs, ys, x);
      const n = newtonInterpolate(xs, ys, x);
      assert.ok(near(l, n));
    }
  });

  it("single point interpolation", () => {
    const result = lagrangeInterpolate([5], [42], 0);
    assert.ok(near(result, 42));
  });

  it("works with non-integer sample points", () => {
    const xs = [0, 0.5, 1];
    const ys = [0, 0.25, 1]; // y = x^2
    assert.ok(near(lagrangeInterpolate(xs, ys, 0.75), 0.5625));
  });
});
