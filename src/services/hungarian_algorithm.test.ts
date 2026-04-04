import { strict as assert } from "assert";
import { test } from "node:test";
import { hungarian } from "./hungarian_algorithm.js";

test("Hungarian - 3x3 cost matrix", () => {
  const cost = [[4,1,3],[2,0,5],[3,2,2]];
  const { assignment, totalCost } = hungarian(cost);
  assert.strictEqual(totalCost, 5);
});

test("Hungarian - 2x2 trivial", () => {
  const cost = [[1,2],[2,1]];
  const { totalCost } = hungarian(cost);
  assert.strictEqual(totalCost, 2);
});

test("Hungarian - assignment length equals n", () => {
  const cost = [[3,1],[2,4]];
  const { assignment } = hungarian(cost);
  assert.strictEqual(assignment.length, 2);
  const unique = new Set(assignment);
  assert.strictEqual(unique.size, 2);
});

test("Hungarian - 4x4 cost matrix optimal", () => {
  const cost = [
    [82,83,69,92],
    [77,37,49,92],
    [11,69,5,86],
    [8,9,98,23]
  ];
  const { totalCost } = hungarian(cost);
  assert.strictEqual(totalCost, 140);
});

test("Hungarian - zero cost matrix", () => {
  const cost = [[0,0],[0,0]];
  const { totalCost } = hungarian(cost);
  assert.strictEqual(totalCost, 0);
});
