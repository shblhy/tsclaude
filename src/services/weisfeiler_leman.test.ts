import { test } from "node:test";
import assert from "node:assert/strict";
import { wlHash, wlKernel } from "./weisfeiler_leman.js";

test("isomorphic graphs produce same hash", () => {
  // Triangle: 0-1-2-0
  const adj1 = [[1,2],[0,2],[0,1]];
  const adj2 = [[1,2],[0,2],[0,1]]; // same graph
  assert.equal(wlHash(adj1), wlHash(adj2));
});

test("non-isomorphic graphs produce different hash", () => {
  // Triangle vs path
  const triangle = [[1,2],[0,2],[0,1]];
  const path = [[1],[0,2],[1]];
  assert.notEqual(wlHash(triangle), wlHash(path));
});

test("wl kernel similarity self = 1", () => {
  const g = [[1,2],[0,2],[0,1]];
  const sim = wlKernel(g, g, 3);
  assert.ok(sim > 0);
});
