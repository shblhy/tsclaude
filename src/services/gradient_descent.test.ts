import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GradientDescent } from "./gradient_descent.js";

describe("GradientDescent", () => {
  it("minimizes 1D quadratic f(x) = x^2", () => {
    const gd = new GradientDescent({ learningRate: 0.1, maxIterations: 200, tolerance: 1e-6 });
    const result = gd.minimize(
      [5.0],
      (x: number[]) => x[0] * x[0],
      (x: number[]) => [2 * x[0]]
    );
    assert.ok(Math.abs(result.params[0]) < 0.01, `Expected ~0, got ${result.params[0]}`);
  });

  it("minimizes 2D quadratic f(x,y) = x^2 + y^2", () => {
    const gd = new GradientDescent({ learningRate: 0.1, maxIterations: 300, tolerance: 1e-7 });
    const result = gd.minimize(
      [3.0, -4.0],
      (p: number[]) => p[0]*p[0] + p[1]*p[1],
      (p: number[]) => [2*p[0], 2*p[1]]
    );
    assert.ok(Math.abs(result.params[0]) < 0.01);
    assert.ok(Math.abs(result.params[1]) < 0.01);
  });

  it("minimizes Rosenbrock with momentum (a=1, b=100)", () => {
    const gd = new GradientDescent({
      learningRate: 0.001,
      maxIterations: 5000,
      tolerance: 1e-5,
      momentum: 0.9,
    });
    const result = gd.minimize(
      [0.0, 0.0],
      (p: number[]) => (1-p[0])**2 + 100*(p[1]-p[0]**2)**2,
      (p: number[]) => [
        -2*(1-p[0]) - 400*p[0]*(p[1]-p[0]**2),
        200*(p[1]-p[0]**2)
      ]
    );
    // Should get close to (1,1)
    assert.ok(result.loss < 1.0, `loss=${result.loss}`);
  });

  it("converges in fewer iterations with higher learning rate", () => {
    const gd1 = new GradientDescent({ learningRate: 0.01, maxIterations: 1000, tolerance: 1e-6 });
    const gd2 = new GradientDescent({ learningRate: 0.3, maxIterations: 1000, tolerance: 1e-6 });
    const r1 = gd1.minimize([10.0], x => x[0]*x[0], x => [2*x[0]]);
    const r2 = gd2.minimize([10.0], x => x[0]*x[0], x => [2*x[0]]);
    assert.ok(r2.iterations <= r1.iterations, "higher lr should converge faster");
  });

  it("reports convergence status", () => {
    const gd = new GradientDescent({ learningRate: 0.5, maxIterations: 1000, tolerance: 1e-8 });
    const result = gd.minimize([1.0], x => x[0]*x[0], x => [2*x[0]]);
    assert.ok(result.converged);
  });

  it("respects maxIterations", () => {
    const gd = new GradientDescent({ learningRate: 0.001, maxIterations: 10, tolerance: 1e-20 });
    const result = gd.minimize([100.0], x => x[0]*x[0], x => [2*x[0]]);
    assert.equal(result.iterations, 10);
    assert.equal(result.converged, false);
  });
});
