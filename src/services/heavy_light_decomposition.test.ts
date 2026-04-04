import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HeavyLightDecomposition } from "./heavy_light_decomposition.js";

describe("HeavyLightDecomposition", () => {
  it("computes path sum between nodes", () => {
    // Tree: 0-1-2-3, root=0, values=[1,2,3,4]
    const hld = new HeavyLightDecomposition(4, 0, [1, 2, 3, 4]);
    hld.addEdge(0, 1);
    hld.addEdge(1, 2);
    hld.addEdge(2, 3);
    hld.build();

    assert.equal(hld.queryPath(0, 3), 10); // 1+2+3+4
    assert.equal(hld.queryPath(1, 3), 9);  // 2+3+4
    assert.equal(hld.queryPath(0, 0), 1);
  });

  it("handles star topology", () => {
    // Star: center=0, leaves=1,2,3
    const hld = new HeavyLightDecomposition(4, 0, [10, 1, 2, 3]);
    hld.addEdge(0, 1);
    hld.addEdge(0, 2);
    hld.addEdge(0, 3);
    hld.build();

    assert.equal(hld.queryPath(1, 2), 13); // 1+10+2
    assert.equal(hld.queryPath(1, 3), 14); // 1+10+3
    assert.equal(hld.queryPath(0, 1), 11); // 10+1
  });

  it("finds LCA correctly", () => {
    // Tree: 0 -> 1,2; 1 -> 3,4
    const hld = new HeavyLightDecomposition(5, 0, [0,0,0,0,0]);
    hld.addEdge(0, 1);
    hld.addEdge(0, 2);
    hld.addEdge(1, 3);
    hld.addEdge(1, 4);
    hld.build();

    assert.equal(hld.lca(3, 4), 1);
    assert.equal(hld.lca(3, 2), 0);
    assert.equal(hld.lca(2, 4), 0);
  });
});
