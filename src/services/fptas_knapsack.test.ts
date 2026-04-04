import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fptasKnapsack, exactKnapsack } from "./fptas_knapsack.js";

describe("FPTASKnapsack", () => {
  it("exact solution with epsilon=0 equivalent", () => {
    const items = [
      { weight: 2, value: 6 },
      { weight: 2, value: 10 },
      { weight: 3, value: 12 },
    ];
    const exact = exactKnapsack(items, 5);
    // Best: items 1+2 (w=4, v=16) or item 2+3 (w=5, v=22)
    assert.equal(exact, 22);
  });

  it("fptas returns near-optimal result", () => {
    const items = [
      { weight: 2, value: 6 },
      { weight: 2, value: 10 },
      { weight: 3, value: 12 },
    ];
    const exact = exactKnapsack(items, 5);
    const approx = fptasKnapsack(items, 5, 0.5);
    // FPTAS guarantees (1-epsilon) * OPT
    assert.ok(approx >= (1 - 0.5) * exact);
    assert.ok(approx <= exact);
  });

  it("empty items returns 0", () => {
    assert.equal(fptasKnapsack([], 10, 0.1), 0);
    assert.equal(exactKnapsack([], 10), 0);
  });

  it("capacity 0 returns 0", () => {
    const items = [{ weight: 1, value: 5 }];
    assert.equal(fptasKnapsack(items, 0, 0.1), 0);
    assert.equal(exactKnapsack(items, 0), 0);
  });

  it("single item fits", () => {
    const items = [{ weight: 3, value: 100 }];
    assert.equal(exactKnapsack(items, 5), 100);
    const approx = fptasKnapsack(items, 5, 0.1);
    assert.ok(approx >= 90); // within 10%
  });

  it("fptas with small epsilon is close to optimal", () => {
    const items = Array.from({ length: 10 }, (_, i) => ({
      weight: i + 1,
      value: (i + 1) * (i + 1),
    }));
    const exact = exactKnapsack(items, 15);
    const approx = fptasKnapsack(items, 15, 0.2);
    assert.ok(approx >= 0.8 * exact);
  });
});
