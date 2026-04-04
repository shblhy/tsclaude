import { test } from "node:test";
import assert from "node:assert/strict";
import { greedySetCover } from "./set_cover_greedy.js";

test("basic coverage", () => {
  const universe = [1, 2, 3, 4, 5];
  const sets = [[1,2,3],[2,4],[3,4],[4,5]];
  const cover = greedySetCover(universe, sets);
  // Should cover all elements
  const covered = new Set(cover.flatMap(i => sets[i]));
  assert.ok(universe.every(e => covered.has(e)));
});

test("single set covers all", () => {
  const universe = [1, 2, 3];
  const sets = [[1,2,3],[1],[2]];
  const cover = greedySetCover(universe, sets);
  assert.equal(cover.length, 1);
  assert.equal(cover[0], 0);
});

test("empty universe", () => {
  const cover = greedySetCover([], [[1,2],[3]]);
  assert.equal(cover.length, 0);
});

test("greedy gives valid cover", () => {
  const universe = [1,2,3,4,5,6];
  const sets = [[1,2,3],[2,3,4],[4,5,6],[1,4,6]];
  const cover = greedySetCover(universe, sets);
  const covered = new Set(cover.flatMap(i => sets[i]));
  assert.ok(universe.every(e => covered.has(e)));
});
