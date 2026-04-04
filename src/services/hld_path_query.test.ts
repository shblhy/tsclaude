import { test } from "node:test";
import assert from "node:assert/strict";
import { HLDTree } from "./hld_path_query.js";

test("path sum on simple tree", () => {
  // Tree: 0-1-2 linear, values [1,2,3]
  const hld = new HLDTree(3, [[0,1],[1,2]], [1,2,3]);
  assert.strictEqual(hld.queryPath(0, 2), 6);
  assert.strictEqual(hld.queryPath(0, 1), 3);
  assert.strictEqual(hld.queryPath(1, 2), 5);
});

test("path sum on star graph", () => {
  // 0 is center, connected to 1,2,3
  const hld = new HLDTree(4, [[0,1],[0,2],[0,3]], [10,1,2,3]);
  assert.strictEqual(hld.queryPath(1, 2), 13); // 1 + 10 + 2
  assert.strictEqual(hld.queryPath(2, 3), 15); // 2 + 10 + 3
  assert.strictEqual(hld.queryPath(0, 1), 11);
});

test("update node value", () => {
  const hld = new HLDTree(3, [[0,1],[1,2]], [1,2,3]);
  hld.update(1, 10);
  assert.strictEqual(hld.queryPath(0, 2), 14); // 1+10+3
});

test("single node path", () => {
  const hld = new HLDTree(3, [[0,1],[1,2]], [5,6,7]);
  assert.strictEqual(hld.queryPath(1, 1), 6);
});
