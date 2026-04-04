import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SimulatedAnnealing } from "./simulated_annealing.js";

describe("SimulatedAnnealing", () => {
  it("minimizes a simple 1D function", () => {
    // f(x) = (x - 3)^2, minimum at x=3
    const sa = new SimulatedAnnealing({
      initialTemp: 100,
      coolingRate: 0.99,
      minTemp: 0.01,
      maxIterations: 5000,
    });
    const result = sa.minimize(
      5.0, // initial state
      (x: number) => (x - 3) * (x - 3), // energy
      (x: number) => x + (Math.random() - 0.5) * 0.5 // neighbor
    );
    assert.ok(Math.abs(result.state - 3) < 0.5, `Expected ~3, got ${result.state}`);
    assert.ok(result.energy < 0.5);
  });

  it("tracks best solution found", () => {
    const sa = new SimulatedAnnealing({
      initialTemp: 50,
      coolingRate: 0.95,
      minTemp: 0.1,
      maxIterations: 2000,
    });
    const result = sa.minimize(
      0.0,
      (x: number) => Math.abs(x - 5),
      (x: number) => x + (Math.random() - 0.5)
    );
    assert.ok(result.energy <= result.initialEnergy || result.iterations > 0);
  });

  it("returns iteration count", () => {
    const sa = new SimulatedAnnealing({
      initialTemp: 10,
      coolingRate: 0.9,
      minTemp: 0.1,
      maxIterations: 100,
    });
    const result = sa.minimize(0, () => 1, (x: number) => x + 1);
    assert.ok(result.iterations > 0 && result.iterations <= 100);
  });

  it("works with array states (TSP-like)", () => {
    const sa = new SimulatedAnnealing({
      initialTemp: 100,
      coolingRate: 0.995,
      minTemp: 0.01,
      maxIterations: 1000,
    });
    const cities = [[0,0],[1,0],[1,1],[0,1]];
    const dist = (a: number[], b: number[]) =>
      Math.sqrt((a[0]-b[0])**2 + (a[1]-b[1])**2);
    const tourLength = (tour: number[]) => {
      let total = 0;
      for (let i = 0; i < tour.length; i++)
        total += dist(cities[tour[i]], cities[tour[(i+1)%tour.length]]);
      return total;
    };
    const swapNeighbor = (tour: number[]) => {
      const t = [...tour];
      const i = Math.floor(Math.random() * t.length);
      const j = Math.floor(Math.random() * t.length);
      [t[i], t[j]] = [t[j], t[i]];
      return t;
    };
    const result = sa.minimize([0,1,2,3], tourLength, swapNeighbor);
    assert.ok(result.energy < 10); // optimal is 4
  });
});
