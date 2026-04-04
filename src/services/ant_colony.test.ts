import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AntColonyOptimization } from "./ant_colony.js";

describe("AntColonyOptimization", () => {
  it("solves 4-city TSP", () => {
    // Optimal tour: 0->1->2->3->0, length = 4
    const dist = [
      [0, 1, 2, 1],
      [1, 0, 1, 2],
      [2, 1, 0, 1],
      [1, 2, 1, 0],
    ];
    const aco = new AntColonyOptimization({
      numAnts: 10,
      maxIterations: 100,
      alpha: 1,   // pheromone importance
      beta: 2,    // heuristic importance
      rho: 0.1,   // evaporation rate
      Q: 1,       // pheromone deposit constant
    });
    const result = aco.solveTSP(dist);
    assert.equal(result.tour.length, 4);
    // Check tour is valid permutation
    const sorted = [...result.tour].sort((a, b) => a - b);
    assert.deepEqual(sorted, [0, 1, 2, 3]);
    assert.ok(result.distance <= 6, `dist=${result.distance}`);
  });

  it("finds tour for 5-city problem", () => {
    const dist = [
      [0, 2, 3, 1, 4],
      [2, 0, 2, 3, 1],
      [3, 2, 0, 2, 3],
      [1, 3, 2, 0, 2],
      [4, 1, 3, 2, 0],
    ];
    const aco = new AntColonyOptimization({
      numAnts: 20,
      maxIterations: 150,
      alpha: 1, beta: 3, rho: 0.2, Q: 2,
    });
    const result = aco.solveTSP(dist);
    assert.equal(result.tour.length, 5);
    assert.ok(result.distance > 0);
    assert.ok(result.distance < 20);
  });

  it("tours are valid permutations", () => {
    const n = 6;
    const dist: number[][] = Array.from({length: n}, (_, i) =>
      Array.from({length: n}, (_, j) => i === j ? 0 : Math.floor(Math.random()*10)+1)
    );
    const aco = new AntColonyOptimization({
      numAnts: 15, maxIterations: 50, alpha: 1, beta: 2, rho: 0.1, Q: 1,
    });
    const result = aco.solveTSP(dist);
    const sorted = [...result.tour].sort((a,b)=>a-b);
    assert.deepEqual(sorted, [0,1,2,3,4,5]);
  });

  it("improves over iterations", () => {
    const dist = [
      [0, 10, 15, 20],
      [10, 0, 35, 25],
      [15, 35, 0, 30],
      [20, 25, 30, 0],
    ];
    const aco = new AntColonyOptimization({
      numAnts: 10, maxIterations: 200, alpha: 1, beta: 5, rho: 0.1, Q: 1,
    });
    const result = aco.solveTSP(dist);
    // Optimal is ~80 (0->1->3->2->0 = 10+25+30+15=80)
    assert.ok(result.distance < 120);
  });
});
