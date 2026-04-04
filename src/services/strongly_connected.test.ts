import { test } from "node:test";
import assert from "node:assert/strict";
import { kosarajuSCC, tarjanSCC } from "./strongly_connected.js";

test("kosaraju: simple SCC", () => {
  // 0->1->2->0, 3->4
  const sccs = kosarajuSCC(5, [[0,1],[1,2],[2,0],[3,4]]);
  assert.equal(sccs.length, 3);
  // Find the SCC containing 0,1,2
  const big = sccs.find(s => s.length === 3)!;
  assert.ok(big.sort().join() === "0,1,2");
});

test("tarjan: same graph", () => {
  const sccs = tarjanSCC(5, [[0,1],[1,2],[2,0],[3,4]]);
  assert.equal(sccs.length, 3);
  const big = sccs.find(s => s.length === 3)!;
  assert.ok(big.sort().join() === "0,1,2");
});

test("DAG: every node is own SCC", () => {
  const sccs = kosarajuSCC(4, [[0,1],[1,2],[2,3]]);
  assert.equal(sccs.length, 4);
});

test("all nodes in one SCC", () => {
  const sccs = tarjanSCC(3, [[0,1],[1,2],[2,0]]);
  assert.equal(sccs.length, 1);
  assert.equal(sccs[0].length, 3);
});
