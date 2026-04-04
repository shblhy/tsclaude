import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LinkCutTreeWeighted } from "./link_cut_tree_weighted.js";

describe("LinkCutTreeWeighted", () => {
  it("should link nodes and query path sum", () => {
    const lct = new LinkCutTreeWeighted(5);
    lct.link(0, 1, 3); // edge weight 3
    lct.link(1, 2, 5); // edge weight 5
    lct.link(2, 3, 2); // edge weight 2
    assert.equal(lct.pathSum(0, 3), 10); // 3+5+2 = 10
  });

  it("should update edge weight and recompute path sum", () => {
    const lct = new LinkCutTreeWeighted(3);
    lct.link(0, 1, 4);
    lct.link(1, 2, 6);
    assert.equal(lct.pathSum(0, 2), 10);
    lct.updateEdge(0, 1, 2); // change weight of edge (0,1) to 2
    assert.equal(lct.pathSum(0, 2), 8);
  });

  it("should support path max query", () => {
    const lct = new LinkCutTreeWeighted(4);
    lct.link(0, 1, 5);
    lct.link(1, 2, 3);
    lct.link(2, 3, 8);
    assert.equal(lct.pathMax(0, 3), 8);
    assert.equal(lct.pathMax(0, 2), 5);
  });

  it("should handle cut and reconnect", () => {
    const lct = new LinkCutTreeWeighted(4);
    lct.link(0, 1, 2);
    lct.link(1, 2, 3);
    lct.link(2, 3, 4);
    assert.equal(lct.pathSum(0, 3), 9);
    lct.cut(1, 2); // remove edge between 1 and 2
    lct.link(1, 2, 10); // add new edge with weight 10
    assert.equal(lct.pathSum(0, 3), 16);
  });

  it("should correctly report connectivity", () => {
    const lct = new LinkCutTreeWeighted(4);
    lct.link(0, 1, 1);
    lct.link(1, 2, 1);
    assert.equal(lct.connected(0, 2), true);
    assert.equal(lct.connected(0, 3), false);
    lct.link(2, 3, 1);
    assert.equal(lct.connected(0, 3), true);
  });

  it("should handle single edge path", () => {
    const lct = new LinkCutTreeWeighted(2);
    lct.link(0, 1, 7);
    assert.equal(lct.pathSum(0, 1), 7);
    assert.equal(lct.pathMax(0, 1), 7);
  });
});
