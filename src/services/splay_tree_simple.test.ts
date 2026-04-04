import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SplayTree } from "./splay_tree_simple.js";

describe("SplayTree", () => {
  it("should insert and search", () => {
    const t = new SplayTree();
    t.insert(3); t.insert(1); t.insert(4); t.insert(2);
    assert.equal(t.search(3), true);
    assert.equal(t.search(5), false);
  });

  it("should delete elements", () => {
    const t = new SplayTree();
    t.insert(5); t.insert(3); t.insert(7);
    t.delete(3);
    assert.equal(t.search(3), false);
    assert.equal(t.search(5), true);
  });

  it("should maintain sorted order", () => {
    const t = new SplayTree();
    [4,2,6,1,3,5,7].forEach(x => t.insert(x));
    assert.deepEqual(t.toArray(), [1,2,3,4,5,6,7]);
  });

  it("should handle min and max", () => {
    const t = new SplayTree();
    [10,5,15,3,8].forEach(x => t.insert(x));
    assert.equal(t.min(), 3);
    assert.equal(t.max(), 15);
  });
});
