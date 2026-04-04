import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LeftistTree } from "./leftist_tree.js";

describe("LeftistTree", () => {
  it("inserts and extracts min in order", () => {
    const tree = new LeftistTree<number>();
    tree.insert(5);
    tree.insert(2);
    tree.insert(8);
    tree.insert(1);
    assert.equal(tree.extractMin(), 1);
    assert.equal(tree.extractMin(), 2);
    assert.equal(tree.extractMin(), 5);
    assert.equal(tree.extractMin(), 8);
  });

  it("peeks at min without removing", () => {
    const tree = new LeftistTree<number>();
    tree.insert(3);
    tree.insert(1);
    assert.equal(tree.peekMin(), 1);
    assert.equal(tree.size(), 2);
  });

  it("merges two trees", () => {
    const t1 = new LeftistTree<number>();
    t1.insert(1);
    t1.insert(4);
    const t2 = new LeftistTree<number>();
    t2.insert(2);
    t2.insert(3);
    const merged = LeftistTree.merge(t1, t2);
    assert.equal(merged.extractMin(), 1);
    assert.equal(merged.extractMin(), 2);
    assert.equal(merged.extractMin(), 3);
    assert.equal(merged.extractMin(), 4);
  });

  it("returns undefined for empty tree", () => {
    const tree = new LeftistTree<number>();
    assert.equal(tree.extractMin(), undefined);
    assert.equal(tree.peekMin(), undefined);
  });

  it("tracks size correctly", () => {
    const tree = new LeftistTree<number>();
    assert.equal(tree.size(), 0);
    tree.insert(1);
    tree.insert(2);
    assert.equal(tree.size(), 2);
    tree.extractMin();
    assert.equal(tree.size(), 1);
  });
});
