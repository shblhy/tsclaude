import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ChebyshevApproximation } from "./chebyshev_approximation.js";

describe("ChebyshevApproximation", () => {
  it("approximates sin function", () => {
    const approx = new ChebyshevApproximation(Math.sin, -Math.PI, Math.PI, 12);
    for (const x of [-2, -1, 0, 1, 2]) {
      assert.ok(Math.abs(approx.evaluate(x) - Math.sin(x)) < 1e-6,
        `sin(${x}) approx error too large`);
    }
  });

  it("approximates polynomial exactly", () => {
    // f(x) = x^3 - 2x + 1 on [-1, 1]
    const f = (x: number) => x ** 3 - 2 * x + 1;
    const approx = new ChebyshevApproximation(f, -1, 1, 8);
    for (const x of [-0.9, -0.5, 0, 0.5, 0.9]) {
      assert.ok(Math.abs(approx.evaluate(x) - f(x)) < 1e-10,
        `polynomial approx error too large at x=${x}`);
    }
  });

  it("approximates exp function", () => {
    const approx = new ChebyshevApproximation(Math.exp, 0, 1, 10);
    for (const x of [0, 0.25, 0.5, 0.75, 1]) {
      assert.ok(Math.abs(approx.evaluate(x) - Math.exp(x)) < 1e-8,
        `exp approx error too large at x=${x}`);
    }
  });

  it("returns Chebyshev coefficients", () => {
    const approx = new ChebyshevApproximation(x => x, -1, 1, 4);
    const coeffs = approx.coefficients();
    // c[1] should be close to 1 (identity function)
    assert.ok(Math.abs(coeffs[1] - 1) < 1e-10);
    assert.ok(Math.abs(coeffs[0]) < 1e-10);
  });

  it("handles constant function", () => {
    const approx = new ChebyshevApproximation(() => 5, -10, 10, 6);
    assert.ok(Math.abs(approx.evaluate(0) - 5) < 1e-10);
    assert.ok(Math.abs(approx.evaluate(-5) - 5) < 1e-10);
  });
});
