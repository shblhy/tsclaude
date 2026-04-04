import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { approxVertexCover } from "./approximation_vertex_cover.js";

describe("ApproximationVertexCover", () => {
  it("returns a valid vertex cover", () => {
    const edges: [number, number][] = [[0,1],[1,2],[2,3],[3,4]];
    const cover = approxVertexCover(5, edges);
    // Every edge must have at least one endpoint in cover
    for (const [u, v] of edges) {
      assert.ok(cover.has(u) || cover.has(v), `Edge (${u},${v}) not covered`);
    }
  });

  it("cover size is at most 2x optimal", () => {
    // Path graph 0-1-2-3-4 optimal cover size = 2 (nodes 1,3)
    const edges: [number, number][] = [[0,1],[1,2],[2,3],[3,4]];
    const cover = approxVertexCover(5, edges);
    assert.ok(cover.size <= 4); // 2x optimal = 4
  });

  it("complete bipartite K2,3", () => {
    const edges: [number, number][] = [
      [0,2],[0,3],[0,4],[1,2],[1,3],[1,4]
    ];
    const cover = approxVertexCover(5, edges);
    for (const [u, v] of edges) {
      assert.ok(cover.has(u) || cover.has(v));
    }
  });

  it("empty graph returns empty cover", () => {
    const cover = approxVertexCover(5, []);
    assert.equal(cover.size, 0);
  });

  it("single edge returns both endpoints", () => {
    const cover = approxVertexCover(2, [[0, 1]]);
    assert.ok(cover.has(0) || cover.has(1));
    // 2-approx picks both
    assert.equal(cover.size, 2);
  });
});
