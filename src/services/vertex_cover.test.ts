import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { approximateVertexCover, exactVertexCoverDP, isVertexCover } from "./vertex_cover.js";

describe("VertexCover", () => {
  it("isVertexCover validates correct cover", () => {
    const edges = [[0,1],[1,2],[2,3]];
    assert.equal(isVertexCover(edges, new Set([1, 2]), 4), true);
  });

  it("isVertexCover rejects invalid cover", () => {
    const edges = [[0,1],[1,2],[2,3]];
    // {0,3}: edge [1,2] has neither 1 nor 2 in cover
    assert.equal(isVertexCover(edges, new Set([0, 3]), 4), false);
  });

  it("2-approx produces a valid vertex cover", () => {
    const edges = [[0,1],[0,2],[1,2],[2,3],[3,4]];
    const cover = approximateVertexCover(5, edges);
    assert.equal(isVertexCover(edges, cover, 5), true);
  });

  it("2-approx on triangle graph", () => {
    const edges = [[0,1],[1,2],[0,2]];
    const cover = approximateVertexCover(3, edges);
    assert.equal(isVertexCover(edges, cover, 3), true);
    assert.ok(cover.size >= 2); // optimal is 2
  });

  it("exact DP on path graph P5 gives optimal cover of size 2", () => {
    // Path 0-1-2-3-4, minimum vertex cover = {1,3}
    const edges = [[0,1],[1,2],[2,3],[3,4]];
    const cover = exactVertexCoverDP(5, edges);
    assert.equal(cover.size, 2);
    assert.equal(isVertexCover(edges, cover, 5), true);
  });

  it("exact DP on K3 (triangle) gives cover of size 2", () => {
    const edges = [[0,1],[1,2],[0,2]];
    const cover = exactVertexCoverDP(3, edges);
    assert.equal(cover.size, 2);
    assert.equal(isVertexCover(edges, cover, 3), true);
  });

  it("empty graph has empty cover", () => {
    const cover = approximateVertexCover(5, []);
    assert.equal(cover.size, 0);
  });

  it("star graph K1,4: cover = {center}", () => {
    const edges = [[0,1],[0,2],[0,3],[0,4]];
    const cover = exactVertexCoverDP(5, edges);
    assert.equal(cover.size, 1);
    assert.equal(cover.has(0), true);
  });
});
