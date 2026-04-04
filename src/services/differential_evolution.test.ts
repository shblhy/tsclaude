import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DifferentialEvolution } from "./differential_evolution.js";

describe("DifferentialEvolution", () => {
  it("minimizes sphere function", () => {
    const de = new DifferentialEvolution({
      populationSize: 20,
      maxIterations: 200,
      F: 0.8,   // mutation factor
      CR: 0.9,  // crossover rate
      bounds: [[-5, 5], [-5, 5]],
    });
    const result = de.minimize((x: number[]) => x[0]*x[0] + x[1]*x[1]);
    assert.ok(result.bestCost < 0.01, `Expected ~0, got ${result.bestCost}`);
  });

  it("minimizes 1D parabola", () => {
    const de = new DifferentialEvolution({
      populationSize: 10,
      maxIterations: 150,
      F: 0.5,
      CR: 0.7,
      bounds: [[-10, 10]],
    });
    const result = de.minimize((x: number[]) => (x[0] - 4) * (x[0] - 4));
    assert.ok(Math.abs(result.bestPosition[0] - 4) < 0.1, `Expected ~4, got ${result.bestPosition[0]}`);
  });

  it("respects bounds", () => {
    const de = new DifferentialEvolution({
      populationSize: 15,
      maxIterations: 100,
      F: 0.8,
      CR: 0.9,
      bounds: [[-3, 3], [-3, 3]],
    });
    const result = de.minimize((x: number[]) => x[0]*x[0] + x[1]*x[1]);
    assert.ok(result.bestPosition.every((v, i) =>
      v >= de.getBounds()[i][0] && v <= de.getBounds()[i][1]
    ));
  });

  it("minimizes Rastrigin function (multimodal)", () => {
    const de = new DifferentialEvolution({
      populationSize: 40,
      maxIterations: 500,
      F: 0.8,
      CR: 0.9,
      bounds: [[-5.12, 5.12], [-5.12, 5.12]],
    });
    const rastrigin = (x: number[]) =>
      10*x.length + x.reduce((s, xi) => s + xi*xi - 10*Math.cos(2*Math.PI*xi), 0);
    const result = de.minimize(rastrigin);
    assert.ok(result.bestCost < 5, `cost=${result.bestCost}`);
  });

  it("returns correct iteration count", () => {
    const de = new DifferentialEvolution({
      populationSize: 8,
      maxIterations: 50,
      F: 0.8,
      CR: 0.9,
      bounds: [[-1, 1], [-1, 1]],
    });
    const result = de.minimize((x: number[]) => x[0]*x[0]);
    assert.ok(result.iterations <= 50);
  });
});
