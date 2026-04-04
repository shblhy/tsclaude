import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ParticleSwarmOptimization } from "./particle_swarm.js";

describe("ParticleSwarmOptimization", () => {
  it("minimizes sphere function f(x)=sum(xi^2)", () => {
    const pso = new ParticleSwarmOptimization({
      swarmSize: 20,
      maxIterations: 200,
      inertia: 0.7,
      cognitiveWeight: 1.5,
      socialWeight: 1.5,
      bounds: [[-5, 5], [-5, 5]],
    });
    const result = pso.minimize((x: number[]) => x[0]*x[0] + x[1]*x[1]);
    assert.ok(result.bestCost < 0.5, `Expected near 0, got ${result.bestCost}`);
    assert.equal(result.bestPosition.length, 2);
  });

  it("finds minimum near origin for 1D", () => {
    const pso = new ParticleSwarmOptimization({
      swarmSize: 15,
      maxIterations: 150,
      inertia: 0.6,
      cognitiveWeight: 1.5,
      socialWeight: 2.0,
      bounds: [[-10, 10]],
    });
    const result = pso.minimize((x: number[]) => (x[0] - 3) * (x[0] - 3));
    assert.ok(Math.abs(result.bestPosition[0] - 3) < 1.0, `Expected ~3, got ${result.bestPosition[0]}`);
  });

  it("respects bounds", () => {
    const pso = new ParticleSwarmOptimization({
      swarmSize: 10,
      maxIterations: 50,
      inertia: 0.7,
      cognitiveWeight: 1.5,
      socialWeight: 1.5,
      bounds: [[-2, 2], [-2, 2]],
    });
    const result = pso.minimize((x: number[]) => x[0]*x[0] + x[1]*x[1]);
    assert.ok(result.bestPosition[0] >= -2 && result.bestPosition[0] <= 2);
    assert.ok(result.bestPosition[1] >= -2 && result.bestPosition[1] <= 2);
  });

  it("returns iteration count", () => {
    const pso = new ParticleSwarmOptimization({
      swarmSize: 5,
      maxIterations: 30,
      inertia: 0.7,
      cognitiveWeight: 1.5,
      socialWeight: 1.5,
      bounds: [[-1, 1]],
    });
    const result = pso.minimize((x: number[]) => x[0]*x[0]);
    assert.ok(result.iterations > 0 && result.iterations <= 30);
  });

  it("minimizes Rosenbrock-like function", () => {
    const pso = new ParticleSwarmOptimization({
      swarmSize: 30,
      maxIterations: 300,
      inertia: 0.729,
      cognitiveWeight: 1.494,
      socialWeight: 1.494,
      bounds: [[-2, 2], [-1, 3]],
    });
    const result = pso.minimize((x: number[]) =>
      (1 - x[0])**2 + 100*(x[1] - x[0]*x[0])**2
    );
    assert.ok(result.bestCost < 5.0, `cost=${result.bestCost}`);
  });
});
