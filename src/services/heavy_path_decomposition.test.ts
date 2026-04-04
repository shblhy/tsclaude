import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HeavyPathDecomposition } from "./heavy_path_decomposition.js";

describe("HeavyPathDecomposition", () => {
  it("decomposes a simple tree", () => {
    //     1
    //    / \
    //   2   3
    //  / \
    // 4   5
    const hpd = new HeavyPathDecomposition(5, 0);
    hpd.addEdge(0, 1);
    hpd.addEdge(0, 2);
    hpd.addEdge(1, 3);
    hpd.addEdge(1, 4);
    hpd.build([1, 2, 3, 4, 5]);
    assert.ok(hpd.pos[0] >= 0);
  });

  it("computes LCA (Lowest Common Ancestor)", () => {
    const hpd = new HeavyPathDecomposition(5, 0);
    hpd.addEdge(0, 1);
    hpd.addEdge(0, 2);
    hpd.addEdge(1, 3);
    hpd.addEdge(1, 4);
    hpd.build([1, 1, 1, 1, 1]);
    assert.equal(hpd.lca(3, 4), 1);
    assert.equal(hpd.lca(3, 2), 0);
    assert.equal(hpd.lca(0, 4), 0);
  });

  it("queries path sum", () => {
    const hpd = new HeavyPathDecomposition(5, 0);
    hpd.addEdge(0, 1);
    hpd.addEdge(0, 2);
    hpd.addEdge(1, 3);
    hpd.addEdge(1, 4);
    hpd.build([10, 20, 30, 40, 50]);
    // Path 3->4: 40+20+50 = 110? actually node values: 3->1->4 = 40+20+50=110
    const sum = hpd.queryPath(3, 4);
    assert.equal(sum, 110);
  });

  it("queries path including root", () => {
    const hpd = new HeavyPathDecomposition(3, 0);
    hpd.addEdge(0, 1);
    hpd.addEdge(0, 2);
    hpd.build([5, 3, 7]);
    // Path 1->2: 3+5+7=15
    const sum = hpd.queryPath(1, 2);
    assert.equal(sum, 15);
  });

  it("queries single node path", () => {
    const hpd = new HeavyPathDecomposition(3, 0);
    hpd.addEdge(0, 1);
    hpd.addEdge(0, 2);
    hpd.build([5, 3, 7]);
    assert.equal(hpd.queryPath(1, 1), 3);
  });

  it("handles linear chain", () => {
    // 0 - 1 - 2 - 3 - 4
    const hpd = new HeavyPathDecomposition(5, 0);
    hpd.addEdge(0, 1);
    hpd.addEdge(1, 2);
    hpd.addEdge(2, 3);
    hpd.addEdge(3, 4);
    hpd.build([1, 2, 3, 4, 5]);
    // Path 0->4: 1+2+3+4+5=15
    assert.equal(hpd.queryPath(0, 4), 15);
  });

  it("computes depth correctly", () => {
    const hpd = new HeavyPathDecomposition(4, 0);
    hpd.addEdge(0, 1);
    hpd.addEdge(1, 2);
    hpd.addEdge(1, 3);
    hpd.build([1, 1, 1, 1]);
    assert.equal(hpd.depth[0], 0);
    assert.equal(hpd.depth[1], 1);
    assert.equal(hpd.depth[2], 2);
  });
});
