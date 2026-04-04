import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isBipartite, maxIndependentSetBipartite, maxIndependentSetBruteForce } from "./max_independent_set.js";

describe("MaxIndependentSet", () => {
  it("detects bipartite graph (even cycle)", () => {
    // 4-cycle: 0-1-2-3-0
    assert.equal(isBipartite(4, [[0,1],[1,2],[2,3],[3,0]]), true);
  });

  it("detects non-bipartite graph (odd cycle K3)", () => {
    assert.equal(isBipartite(3, [[0,1],[1,2],[0,2]]), false);
  });

  it("path graph is bipartite", () => {
    assert.equal(isBipartite(5, [[0,1],[1,2],[2,3],[3,4]]), true);
  });

  it("maxIndependentSetBipartite via König's theorem on path P4", () => {
    // Path 0-1-2-3: max independent set = {0,2} or {1,3}, size=2
    const mis = maxIndependentSetBipartite(4, [[0,1],[1,2],[2,3]]);
    assert.equal(mis.size, 2);
    // Verify independence
    const edges = [[0,1],[1,2],[2,3]];
    for (const [u,v] of edges) {
      assert.ok(!(mis.has(u) && mis.has(v)));
    }
  });

  it("brute force MIS on K3 has size 1", () => {
    const mis = maxIndependentSetBruteForce(3, [[0,1],[1,2],[0,2]]);
    assert.equal(mis.size, 1);
  });

  it("brute force MIS on path P5 has size 3", () => {
    const edges = [[0,1],[1,2],[2,3],[3,4]];
    const mis = maxIndependentSetBruteForce(5, edges);
    assert.equal(mis.size, 3);
    // Verify
    for (const [u,v] of edges) assert.ok(!(mis.has(u) && mis.has(v)));
  });

  it("empty graph: all nodes are independent", () => {
    const mis = maxIndependentSetBruteForce(4, []);
    assert.equal(mis.size, 4);
  });

  it("star K1,4: MIS = the 4 leaves", () => {
    const edges = [[0,1],[0,2],[0,3],[0,4]];
    const mis = maxIndependentSetBruteForce(5, edges);
    assert.equal(mis.size, 4);
    assert.equal(mis.has(0), false); // center is excluded
  });
});
