import { test } from "node:test";
import assert from "node:assert/strict";
import { hierholzer, hasEulerianPath } from "./euler_path_hierholzer.js";

test("Eulerian circuit on simple graph", () => {
  // Triangle: all vertices have degree 2 (even)
  const path = hierholzer(3, [[0,1],[1,2],[2,0]], false);
  assert.ok(path !== null);
  assert.equal(path!.length, 4); // n_edges + 1
});

test("Eulerian path on path graph", () => {
  // 0-1-2-3: vertices 0 and 3 have odd degree
  const path = hierholzer(4, [[0,1],[1,2],[2,3]], true);
  assert.ok(path !== null);
  assert.equal(path!.length, 4);
});

test("hasEulerianPath detects correctly", () => {
  assert.equal(hasEulerianPath(3, [[0,1],[1,2],[2,0]]), true); // circuit
  assert.equal(hasEulerianPath(4, [[0,1],[1,2],[2,3]]), true); // path
  // K4: all vertices have degree 3 (odd), so 4 odd-degree => no Euler path
  assert.equal(hasEulerianPath(4, [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]), false);
});

test("disconnected has no Eulerian path", () => {
  assert.equal(hasEulerianPath(4, [[0,1],[2,3]]), false);
});
