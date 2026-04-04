import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LinkCutForest } from "./link_cut_forest.js";

describe("LinkCutForest", () => {
  it("connects two trees and checks connectivity", () => {
    const forest = new LinkCutForest(5);
    assert.equal(forest.connected(0, 1), false);
    forest.link(0, 1);
    assert.equal(forest.connected(0, 1), true);
  });

  it("transitive connectivity after multiple links", () => {
    const forest = new LinkCutForest(5);
    forest.link(0, 1);
    forest.link(1, 2);
    assert.equal(forest.connected(0, 2), true);
    assert.equal(forest.connected(0, 3), false);
  });

  it("cuts an edge and checks disconnection", () => {
    const forest = new LinkCutForest(4);
    forest.link(0, 1);
    forest.link(1, 2);
    assert.equal(forest.connected(0, 2), true);
    forest.cut(0, 1);
    assert.equal(forest.connected(0, 2), false);
    assert.equal(forest.connected(1, 2), true);
  });

  it("finds root of tree", () => {
    const forest = new LinkCutForest(4);
    forest.link(1, 0);
    forest.link(2, 0);
    assert.equal(forest.findRoot(1), forest.findRoot(2));
    assert.equal(forest.findRoot(3), 3);
  });

  it("node is connected to itself", () => {
    const forest = new LinkCutForest(3);
    assert.equal(forest.connected(1, 1), true);
  });
});
