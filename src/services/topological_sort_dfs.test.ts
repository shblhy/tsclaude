import { test } from "node:test";
import assert from "node:assert/strict";
import { topologicalSort, hasCycle } from "./topological_sort_dfs.js";

test("simple DAG", () => {
  // 0->1->3, 0->2->3
  const order = topologicalSort(4, [[0,1],[0,2],[1,3],[2,3]]);
  assert.ok(order !== null);
  const pos = new Map(order!.map((v, i) => [v, i]));
  assert.ok(pos.get(0)! < pos.get(1)!);
  assert.ok(pos.get(0)! < pos.get(2)!);
  assert.ok(pos.get(1)! < pos.get(3)!);
});

test("cyclic graph returns null", () => {
  const order = topologicalSort(3, [[0,1],[1,2],[2,0]]);
  assert.equal(order, null);
});

test("hasCycle detects cycle", () => {
  assert.equal(hasCycle(3, [[0,1],[1,2],[2,0]]), true);
  assert.equal(hasCycle(3, [[0,1],[1,2]]), false);
});

test("disconnected DAG", () => {
  const order = topologicalSort(4, [[0,1],[2,3]]);
  assert.ok(order !== null);
  const pos = new Map(order!.map((v, i) => [v, i]));
  assert.ok(pos.get(0)! < pos.get(1)!);
  assert.ok(pos.get(2)! < pos.get(3)!);
});
