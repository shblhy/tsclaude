import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DsuOnTree } from "./dsu_on_tree.js";

describe("DsuOnTree (Small-to-Large Merging)", () => {
  it("counts distinct colors in each subtree", () => {
    // Tree: root=1, children 2,3; 2 has children 4,5
    // Colors: 1->red, 2->blue, 3->red, 4->green, 5->blue
    const colors = new Map([[1,"red"],[2,"blue"],[3,"red"],[4,"green"],[5,"blue"]]);
    const tree = new DsuOnTree(5);
    tree.addEdge(1, 2); tree.addEdge(1, 3);
    tree.addEdge(2, 4); tree.addEdge(2, 5);

    const distinctCount = tree.countDistinctInSubtrees(1, colors);
    // subtree(1)={red,blue,green}=3, subtree(2)={blue,green}=2, subtree(3)={red}=1
    // subtree(4)={green}=1, subtree(5)={blue}=1
    assert.equal(distinctCount.get(1), 3);
    assert.equal(distinctCount.get(2), 2);
    assert.equal(distinctCount.get(3), 1);
    assert.equal(distinctCount.get(4), 1);
    assert.equal(distinctCount.get(5), 1);
  });

  it("single node has 1 distinct color", () => {
    const colors = new Map([[1, "a"]]);
    const tree = new DsuOnTree(1);
    const result = tree.countDistinctInSubtrees(1, colors);
    assert.equal(result.get(1), 1);
  });

  it("path graph: each subtree has unique colors", () => {
    // 1-2-3-4 with colors a,b,c,d
    const colors = new Map([[1,"a"],[2,"b"],[3,"c"],[4,"d"]]);
    const tree = new DsuOnTree(4);
    tree.addEdge(1, 2); tree.addEdge(2, 3); tree.addEdge(3, 4);
    const result = tree.countDistinctInSubtrees(1, colors);
    assert.equal(result.get(1), 4); // entire path
    assert.equal(result.get(2), 3);
    assert.equal(result.get(3), 2);
    assert.equal(result.get(4), 1);
  });

  it("all same color: each subtree has 1 distinct", () => {
    const colors = new Map([[1,"x"],[2,"x"],[3,"x"],[4,"x"],[5,"x"]]);
    const tree = new DsuOnTree(5);
    tree.addEdge(1,2); tree.addEdge(1,3); tree.addEdge(2,4); tree.addEdge(2,5);
    const result = tree.countDistinctInSubtrees(1, colors);
    for (const v of [1,2,3,4,5]) {
      assert.equal(result.get(v), 1);
    }
  });

  it("subtree sizes are computed correctly", () => {
    const tree = new DsuOnTree(5);
    tree.addEdge(1,2); tree.addEdge(1,3); tree.addEdge(2,4); tree.addEdge(2,5);
    const sizes = tree.computeSubtreeSizes(1);
    assert.equal(sizes.get(1), 5);
    assert.equal(sizes.get(2), 3);
    assert.equal(sizes.get(3), 1);
    assert.equal(sizes.get(4), 1);
    assert.equal(sizes.get(5), 1);
  });
});
