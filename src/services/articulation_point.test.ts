import { test } from "node:test";
import assert from "node:assert/strict";
import { findArticulationPoints } from "./articulation_point.js";

test("path graph articulation points", () => {
  // 0-1-2: node 1 is articulation point
  const aps = findArticulationPoints(3, [[0,1],[1,2]]);
  assert.deepEqual(aps.sort((a,b)=>a-b), [1]);
});

test("triangle has no articulation points", () => {
  const aps = findArticulationPoints(3, [[0,1],[1,2],[2,0]]);
  assert.equal(aps.length, 0);
});

test("mixed graph", () => {
  // 0-1-2-0 + 2-3-4 (3 is AP)
  const aps = findArticulationPoints(5, [[0,1],[1,2],[2,0],[2,3],[3,4]]);
  assert.ok(aps.includes(2));
  assert.ok(aps.includes(3));
});

test("star graph: center is AP", () => {
  const aps = findArticulationPoints(4, [[0,1],[0,2],[0,3]]);
  assert.deepEqual(aps, [0]);
});
