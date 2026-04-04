import { strict as assert } from "assert";
import { test } from "node:test";
import {
  countDominance2D,
  paretoFront,
  skylineQuery,
} from "./dominance_counting.js";

test("countDominance2D counts correctly", () => {
  // Point p strictly dominates q if p.x > q.x AND p.y > q.y
  const points = [
    { x: 1, y: 1 }, // 0: dominated by all
    { x: 2, y: 2 }, // 1: dominates (1,1) only
    { x: 3, y: 3 }, // 2: dominates (1,1),(2,2) => 2
    { x: 1, y: 3 }, // 3: dominates (1,1) => 1? No: x=1 not > 1
    { x: 3, y: 1 }, // 4: dominates (1,1) since 3>1 and 1>1? No
  ];
  const counts = countDominance2D(points);
  // (3,3) strictly dominates (1,1),(2,2): count=2
  assert.strictEqual(counts[2], 2);
  // (2,2) strictly dominates (1,1): count=1
  assert.strictEqual(counts[1], 1);
  // (1,1) dominates nobody: count=0
  assert.strictEqual(counts[0], 0);
});

test("countDominance2D with no dominance", () => {
  // Incomparable points (Pareto front)
  const points = [{ x: 1, y: 3 }, { x: 2, y: 2 }, { x: 3, y: 1 }];
  const counts = countDominance2D(points);
  assert.deepStrictEqual(counts, [0, 0, 0]);
});

test("paretoFront finds non-dominated points", () => {
  const points = [
    { x: 1, y: 3 },  // Pareto
    { x: 2, y: 2 },  // Pareto
    { x: 3, y: 1 },  // Pareto
    { x: 1, y: 1 },  // dominated by (1,3),(2,2),(3,1)
    { x: 2, y: 1 },  // dominated by (2,2)
  ];
  const front = paretoFront(points);
  // Pareto front = {(1,3),(2,2),(3,1)} - maximize both
  assert.strictEqual(front.length, 3);
  const xs = front.map((p) => p.x).sort((a, b) => a - b);
  assert.deepStrictEqual(xs, [1, 2, 3]);
});

test("paretoFront all equal returns one", () => {
  const points = [
    { x: 2, y: 2 },
    { x: 2, y: 2 },
    { x: 2, y: 2 },
  ];
  const front = paretoFront(points);
  assert.strictEqual(front.length, 1);
});

test("skylineQuery 2D returns maximal points", () => {
  // Skyline problem: point (x,y) is on skyline if no other point has x<=p.x AND y<=p.y (strictly better)
  // Using maximize: a dominates b if a.x >= b.x AND a.y >= b.y (and at least one strict)
  const buildings = [
    { x: 1, y: 3 },
    { x: 2, y: 2 },
    { x: 1, y: 1 }, // dominated by (1,3)
    { x: 3, y: 1 },
  ];
  const sky = skylineQuery(buildings);
  assert.strictEqual(sky.length, 3);
});
