import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EulerTour } from "./euler_tour.js";

describe("EulerTour", () => {
  it("computes in/out times", () => {
    // Tree: 0->1, 0->2, 1->3, 1->4
    const tree = new EulerTour(5);
    tree.addEdge(0, 1);
    tree.addEdge(0, 2);
    tree.addEdge(1, 3);
    tree.addEdge(1, 4);
    tree.build(0);
    const { inTime, outTime } = tree;
    // Root 0 should have earliest in-time
    assert.equal(inTime[0], 0);
    // Subtree of 1 should contain 3 and 4
    assert.ok(inTime[1] > inTime[0]);
    assert.ok(inTime[3] > inTime[1] && outTime[3] < outTime[1]);
    assert.ok(inTime[4] > inTime[1] && outTime[4] < outTime[1]);
    // Subtree of 1 should not contain 2
    assert.ok(inTime[2] > outTime[1] || outTime[2] < inTime[1]);
  });

  it("isAncestor check", () => {
    const tree = new EulerTour(4);
    tree.addEdge(0, 1);
    tree.addEdge(0, 2);
    tree.addEdge(1, 3);
    tree.build(0);
    assert.ok(tree.isAncestor(0, 3));
    assert.ok(tree.isAncestor(1, 3));
    assert.ok(!tree.isAncestor(2, 3));
    assert.ok(!tree.isAncestor(3, 1));
  });

  it("euler tour array length equals 2n", () => {
    const tree = new EulerTour(3);
    tree.addEdge(0, 1);
    tree.addEdge(0, 2);
    tree.build(0);
    assert.equal(tree.tour.length, 2 * 3);
  });
});
