import { test } from "node:test";
import assert from "node:assert/strict";
import { fractionalKnapsack } from "./fractional_knapsack.js";

test("basic fractional knapsack", () => {
  const items = [{weight:10,value:60},{weight:20,value:100},{weight:30,value:120}];
  const result = fractionalKnapsack(items, 50);
  // Optimal: take all of item0 and item1 (30kg), then 20/30 of item2
  // 60 + 100 + 120*(20/30) = 60 + 100 + 80 = 240
  assert.ok(Math.abs(result.totalValue - 240) < 1e-9);
});

test("capacity larger than total weight", () => {
  const items = [{weight:5,value:10},{weight:3,value:6}];
  const result = fractionalKnapsack(items, 100);
  assert.ok(Math.abs(result.totalValue - 16) < 1e-9);
});

test("empty items", () => {
  const result = fractionalKnapsack([], 10);
  assert.equal(result.totalValue, 0);
});

test("zero capacity", () => {
  const items = [{weight:5,value:10}];
  const result = fractionalKnapsack(items, 0);
  assert.equal(result.totalValue, 0);
});
