import { strict as assert } from "assert";
import { test } from "node:test";
import {
  lagrangianRelaxation,
  welfareMaximization,
  penaltyMethod,
} from "./lagrangian_relaxation.js";

test("lagrangianRelaxation: simple knapsack bound", () => {
  // 0/1 knapsack: items with (value, weight)
  // capacity = 10
  const items = [
    { value: 10, weight: 5 },
    { value: 6, weight: 4 },
    { value: 5, weight: 3 },
  ];
  const { lowerBound, upperBound } = lagrangianRelaxation(items, 10, 100);
  assert.ok(lowerBound <= upperBound + 1e-6);
  assert.ok(upperBound >= 15); // optimal is 16 (items 0+2)
});

test("lagrangianRelaxation: exact solution", () => {
  // When relaxation is tight
  const items = [
    { value: 4, weight: 2 },
    { value: 3, weight: 1 },
  ];
  const { upperBound } = lagrangianRelaxation(items, 3, 200);
  assert.ok(upperBound >= 7 - 1e-6); // take both
});

test("penaltyMethod: linear programming relaxation", () => {
  // Minimize f(x) = (x-3)^2 subject to x >= 2
  // Optimal: x=3 (feasible and minimizes f)
  const result = penaltyMethod(
    (x) => (x - 3) * (x - 3),  // objective: min at x=3
    (x) => 2 - x,               // constraint: g(x) <= 0 means x >= 2
    5,                           // start from feasible point x=5
    1000,                        // max iterations
    1e-6                         // tolerance
  );
  assert.ok(Math.abs(result.x - 3) < 0.1, `Expected x near 3, got ${result.x}`);
});

test("welfareMaximization: basic allocation", () => {
  // Two agents bidding for 3 items
  const bids = [
    [10, 5, 3],  // agent 0
    [4, 8, 6],   // agent 1
  ];
  const { totalValue } = welfareMaximization(bids);
  assert.ok(totalValue >= 20); // at least 10+8+3=21 or similar
});

test("lagrangianRelaxation: no items", () => {
  const { lowerBound, upperBound } = lagrangianRelaxation([], 10, 50);
  assert.strictEqual(lowerBound, 0);
  assert.strictEqual(upperBound, 0);
});
