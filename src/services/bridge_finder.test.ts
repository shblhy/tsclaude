import { test } from "node:test";
import assert from "node:assert/strict";
import { findBridges } from "./bridge_finder.js";

test("single bridge", () => {
  // 0-1-2 (path graph: both edges are bridges)
  const bridges = findBridges(3, [[0,1],[1,2]]);
  assert.equal(bridges.length, 2);
});

test("cycle has no bridges", () => {
  const bridges = findBridges(3, [[0,1],[1,2],[2,0]]);
  assert.equal(bridges.length, 0);
});

test("mixed graph", () => {
  // 0-1-2-0 (triangle) + 2-3 (bridge)
  const bridges = findBridges(4, [[0,1],[1,2],[2,0],[2,3]]);
  assert.equal(bridges.length, 1);
  const [u, v] = bridges[0];
  assert.ok((u === 2 && v === 3) || (u === 3 && v === 2));
});

test("disconnected graph", () => {
  const bridges = findBridges(4, [[0,1],[2,3]]);
  assert.equal(bridges.length, 2);
});
