import { test } from "node:test";
import assert from "node:assert/strict";
import { minVertexCoverBipartite, isVertexCover } from "./minimum_vertex_cover.js";

test("minimum vertex cover of path", () => {
  // 0-1-2-3: min cover = {1,3} or {1,2}
  const cover = minVertexCoverBipartite(4, [[0,1],[1,2],[2,3]], [0,2], [1,3]);
  assert.equal(isVertexCover(4, [[0,1],[1,2],[2,3]], cover), true);
  assert.equal(cover.length, 2);
});

test("star graph: center covers all", () => {
  const cover = minVertexCoverBipartite(4, [[0,1],[0,2],[0,3]], [0], [1,2,3]);
  assert.equal(isVertexCover(4, [[0,1],[0,2],[0,3]], cover), true);
  assert.equal(cover.length, 1);
});

test("isVertexCover validates correctly", () => {
  assert.equal(isVertexCover(3, [[0,1],[1,2]], [1]), true);
  assert.equal(isVertexCover(3, [[0,1],[1,2]], [0]), false); // edge 1-2 not covered
});
