import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LinkCutTree } from "./link_cut_tree_simple.js";

describe("LinkCutTree", () => {
  it("should link nodes and find root", () => {
    const lct = new LinkCutTree(5);
    lct.link(0, 1);
    lct.link(1, 2);
    assert.equal(lct.findRoot(2), 0);
  });

  it("should check connectivity", () => {
    const lct = new LinkCutTree(4);
    lct.link(0, 1);
    lct.link(2, 3);
    assert.equal(lct.connected(0, 1), true);
    assert.equal(lct.connected(0, 2), false);
  });

  it("should cut edges", () => {
    const lct = new LinkCutTree(3);
    lct.link(0, 1);
    lct.link(1, 2);
    lct.cut(0, 1);
    assert.equal(lct.connected(0, 2), false);
    assert.equal(lct.connected(1, 2), true);
  });

  it("should handle single node", () => {
    const lct = new LinkCutTree(1);
    assert.equal(lct.findRoot(0), 0);
    assert.equal(lct.connected(0, 0), true);
  });
});
