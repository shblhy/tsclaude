import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { VirtualTree } from "./virtual_tree.js";

describe("VirtualTree", () => {
  it("should build virtual tree from key nodes", () => {
    // Tree: 1-2-4, 1-2-5, 1-3-6, 1-3-7
    //         1
    //        / \
    //       2   3
    //      / \ / \
    //     4  5 6  7
    const edges = [
      [1, 2],
      [1, 3],
      [2, 4],
      [2, 5],
      [3, 6],
      [3, 7],
    ];
    const vt = new VirtualTree(7, edges, 1);
    const { nodes, edges: vtEdges } = vt.build([4, 5, 6]);
    // Virtual tree should include nodes 4,5,6 and their LCAs: 2, 1, 3
    assert.ok(nodes.includes(4));
    assert.ok(nodes.includes(5));
    assert.ok(nodes.includes(6));
    assert.ok(nodes.includes(2)); // LCA(4,5)
  });

  it("should include root when key nodes span entire tree", () => {
    const edges = [
      [1, 2],
      [1, 3],
    ];
    const vt = new VirtualTree(3, edges, 1);
    const { nodes } = vt.build([2, 3]);
    assert.ok(nodes.includes(1)); // root as LCA
    assert.ok(nodes.includes(2));
    assert.ok(nodes.includes(3));
  });

  it("should handle single key node", () => {
    const edges = [
      [1, 2],
      [2, 3],
    ];
    const vt = new VirtualTree(3, edges, 1);
    const { nodes } = vt.build([3]);
    assert.ok(nodes.includes(3));
  });

  it("should correctly compute LCA for key nodes", () => {
    // Line tree: 1-2-3-4-5
    const edges = [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ];
    const vt = new VirtualTree(5, edges, 1);
    assert.equal(vt.lca(3, 5), 3);
    assert.equal(vt.lca(2, 4), 2);
    assert.equal(vt.lca(1, 5), 1);
  });

  it("should return correct edge count in virtual tree", () => {
    const edges = [
      [1, 2],
      [1, 3],
      [2, 4],
      [2, 5],
    ];
    const vt = new VirtualTree(5, edges, 1);
    const { edges: vtEdges } = vt.build([4, 5]);
    // Virtual tree for {4,5}: nodes 4,5,2 -> 2 edges
    assert.equal(vtEdges.length, 2);
  });
});
