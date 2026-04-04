import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { NelderMead } from "./nelder_mead.js";

describe("NelderMead", () => {
  it("minimizes 1D quadratic", () => {
    const nm = new NelderMead({ maxIterations: 200, tolerance: 1e-8 });
    const result = nm.minimize(
      [5.0],
      (x: number[]) => (x[0] - 3) * (x[0] - 3)
    );
    assert.ok(Math.abs(result.x[0] - 3) < 0.01, `Expected ~3, got ${result.x[0]}`);
    assert.ok(result.fval < 1e-4);
  });

  it("minimizes 2D sphere function", () => {
    const nm = new NelderMead({ maxIterations: 500, tolerance: 1e-8 });
    const result = nm.minimize(
      [3.0, -2.0],
      (x: number[]) => x[0]*x[0] + x[1]*x[1]
    );
    assert.ok(Math.abs(result.x[0]) < 0.01, `x=${result.x[0]}`);
    assert.ok(Math.abs(result.x[1]) < 0.01, `y=${result.x[1]}`);
  });

  it("minimizes Rosenbrock function", () => {
    const nm = new NelderMead({ maxIterations: 2000, tolerance: 1e-10 });
    const result = nm.minimize(
      [-1.0, 1.0],
      (x: number[]) => (1 - x[0])**2 + 100 * (x[1] - x[0]**2)**2
    );
    assert.ok(result.fval < 0.01, `fval=${result.fval}`);
  });

  it("respects maxIterations", () => {
    const nm = new NelderMead({ maxIterations: 10, tolerance: 1e-20 });
    const result = nm.minimize(
      [100.0, 100.0],
      (x: number[]) => x[0]*x[0] + x[1]*x[1]
    );
    assert.ok(result.iterations <= 20);
  });

  it("reports convergence", () => {
    const nm = new NelderMead({ maxIterations: 1000, tolerance: 1e-6 });
    const result = nm.minimize(
      [1.0, 1.0],
      (x: number[]) => x[0]*x[0] + x[1]*x[1]
    );
    assert.ok(result.converged);
  });

  it("works on 3D function", () => {
    const nm = new NelderMead({ maxIterations: 1000, tolerance: 1e-7 });
    const result = nm.minimize(
      [2.0, -2.0, 3.0],
      (x: number[]) => x[0]*x[0] + x[1]*x[1] + x[2]*x[2]
    );
    assert.ok(result.fval < 0.01);
  });
});
