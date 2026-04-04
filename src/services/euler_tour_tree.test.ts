import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EulerTourTree } from "./euler_tour_tree.js";

describe("EulerTourTree", () => {
  it("computes subtree range for DFS ordering", () => {
    // Tree: 0->1,2; 1->3,4; root=0
    const ett = new EulerTourTree(5);
    ett.addEdge(0, 1);
    ett.addEdge(0, 2);
    ett.addEdge(1, 3);
    ett.addEdge(1, 4);
    ett.build(0);

    const [in0, out0] = ett.getRange(0);
    const [in1, out1] = ett.getRange(1);
    const [in2, out2] = ett.getRange(2);
    // Root covers entire range
    assert.equal(out0 - in0 + 1, 5);
    // Node 1 subtree has 3 nodes (1, 3, 4)
    assert.equal(out1 - in1 + 1, 3);
    // Node 2 is a leaf
    assert.equal(out2 - in2 + 1, 1);
  });

  it("computes DFS entry times", () => {
    const ett = new EulerTourTree(3);
    ett.addEdge(0, 1);
    ett.addEdge(0, 2);
    ett.build(0);

    const [in0] = ett.getRange(0);
    const [in1] = ett.getRange(1);
    const [in2] = ett.getRange(2);
    // Root has earliest entry
    assert.equal(in0, 0);
    // Children come after root
    assert.ok(in1 > in0);
    assert.ok(in2 > in0);
  });

  it("checks ancestor relationship", () => {
    const ett = new EulerTourTree(4);
    ett.addEdge(0, 1);
    ett.addEdge(1, 2);
    ett.addEdge(1, 3);
    ett.build(0);

    assert.equal(ett.isAncestor(0, 2), true);  // 0 is ancestor of 2
    assert.equal(ett.isAncestor(1, 3), true);  // 1 is ancestor of 3
    assert.equal(ett.isAncestor(2, 3), false); // 2 is not ancestor of 3
    assert.equal(ett.isAncestor(2, 0), false); // child is not ancestor of parent
  });
});
