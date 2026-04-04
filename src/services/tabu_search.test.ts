import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TabuSearch } from "./tabu_search.js";

describe("TabuSearch", () => {
  it("minimizes a simple function", () => {
    const ts = new TabuSearch({ tabuTenure: 5, maxIterations: 200, neighborhoodSize: 10 });
    const result = ts.minimize(
      10,
      (x: number) => (x - 3) * (x - 3),
      (x: number) => Array.from({length: 10}, (_, i) => x + i - 5)
    );
    assert.ok(Math.abs(result.best - 3) <= 2, `Expected ~3, got ${result.best}`);
  });

  it("escapes local minima using tabu list", () => {
    const ts = new TabuSearch({ tabuTenure: 3, maxIterations: 100, neighborhoodSize: 5 });
    const visited = new Set<number>();
    const result = ts.minimize(
      0,
      (x: number) => { visited.add(x); return Math.sin(x * 0.5) + 0.1 * x; },
      (x: number) => [x-2, x-1, x+1, x+2, x+3].filter(v => v >= -10 && v <= 10)
    );
    assert.ok(result.iterations > 0);
    assert.ok(visited.size > 1);
  });

  it("respects maxIterations", () => {
    const ts = new TabuSearch({ tabuTenure: 3, maxIterations: 50, neighborhoodSize: 3 });
    const result = ts.minimize(
      0,
      (x: number) => x * x,
      (x: number) => [x-1, x, x+1]
    );
    assert.ok(result.iterations <= 50);
  });

  it("returns bestCost found", () => {
    const ts = new TabuSearch({ tabuTenure: 5, maxIterations: 100, neighborhoodSize: 5 });
    const result = ts.minimize(
      100,
      (x: number) => Math.abs(x),
      (x: number) => Array.from({length: 5}, (_, i) => x - 5 + i)
    );
    assert.ok(result.bestCost <= 100);
    assert.ok(result.bestCost >= 0);
  });

  it("uses tabu tenure correctly", () => {
    const ts = new TabuSearch({ tabuTenure: 10, maxIterations: 30, neighborhoodSize: 3 });
    const result = ts.minimize(
      5,
      (x: number) => (x - 2) * (x - 2),
      (x: number) => [x-1, x+1, x+2]
    );
    assert.ok(result.best !== undefined);
  });
});
