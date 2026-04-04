import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { kruskal } from "./kruskal.ts";

describe("kruskal", () => {
  it("should find minimum spanning tree", () => {
    const edges: [number,number,number][] = [[0,1,4],[0,2,4],[1,2,2],[1,3,6],[2,4,5],[3,4,5]];
    const { totalWeight, edges: mst } = kruskal(5, edges);
    assert.strictEqual(totalWeight, 16);
    assert.strictEqual(mst.length, 4);
  });

  it("should handle single node", () => {
    const { totalWeight, edges } = kruskal(1, []);
    assert.strictEqual(totalWeight, 0);
    assert.strictEqual(edges.length, 0);
  });
});
