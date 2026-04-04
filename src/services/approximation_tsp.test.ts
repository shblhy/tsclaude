import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { nearestNeighborTSP, twoOptTSP } from "./approximation_tsp.js";

describe("ApproximationTSP", () => {
  it("nearest neighbor finds a complete tour", () => {
    const dist = [
      [0, 2, 9, 10],
      [1, 0, 6, 4],
      [15, 7, 0, 8],
      [6, 3, 12, 0],
    ];
    const { tour, cost } = nearestNeighborTSP(dist);
    assert.equal(tour.length, 5); // n+1, returns to start
    assert.equal(tour[0], tour[4]); // starts and ends at same city
    assert.ok(cost > 0);
    // All cities visited
    const visited = new Set(tour.slice(0, 4));
    assert.equal(visited.size, 4);
  });

  it("2-opt improves or equals nearest neighbor", () => {
    const dist = [
      [0, 2, 9, 10],
      [1, 0, 6, 4],
      [15, 7, 0, 8],
      [6, 3, 12, 0],
    ];
    const nn = nearestNeighborTSP(dist);
    const improved = twoOptTSP(dist);
    assert.ok(improved.cost <= nn.cost);
  });

  it("single city tour", () => {
    const dist = [[0]];
    const { tour, cost } = nearestNeighborTSP(dist);
    assert.equal(cost, 0);
    assert.equal(tour.length, 2);
  });

  it("two city tour", () => {
    const dist = [[0, 5], [5, 0]];
    const { tour, cost } = nearestNeighborTSP(dist);
    assert.equal(cost, 10); // 0->1->0
    assert.equal(tour.length, 3);
  });

  it("symmetric distance matrix tour is valid", () => {
    const n = 5;
    const dist: number[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? 0 : Math.abs(i - j)))
    );
    const { tour } = twoOptTSP(dist);
    assert.equal(new Set(tour.slice(0, n)).size, n);
    assert.equal(tour[0], tour[n]);
  });
});
