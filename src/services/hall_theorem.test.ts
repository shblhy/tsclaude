import { test } from "node:test";
import assert from "node:assert/strict";
import { hallConditionHolds, findPerfectMatching } from "./hall_theorem.js";

test("Hall's condition satisfied", () => {
  // Bipartite: L={0,1,2}, R={0,1,2}
  // 0->0,1; 1->1,2; 2->0,2
  const neighbors = [[0,1],[1,2],[0,2]];
  assert.equal(hallConditionHolds(neighbors, 3), true);
});

test("Hall's condition violated", () => {
  // 0->0; 1->0; 2->1 -- {0,1} only map to {0}, |N({0,1})|=1 < 2
  const neighbors = [[0],[0],[1]];
  assert.equal(hallConditionHolds(neighbors, 2), false);
});

test("perfect matching found", () => {
  const neighbors = [[0,1],[1,2],[0,2]];
  const match = findPerfectMatching(neighbors, 3);
  assert.ok(match !== null);
  assert.equal(match!.length, 3);
  // All right-side vertices are distinct
  const rSide = new Set(match!);
  assert.equal(rSide.size, 3);
});

test("no perfect matching", () => {
  const neighbors = [[0],[0],[1]];
  const match = findPerfectMatching(neighbors, 2);
  assert.equal(match, null);
});
