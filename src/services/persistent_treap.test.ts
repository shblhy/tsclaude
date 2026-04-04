import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PersistentTreap } from "./persistent_treap.js";

describe("PersistentTreap", () => {
  it("inserts and queries values", () => {
    let tree = new PersistentTreap();
    tree = tree.insert(3);
    tree = tree.insert(1);
    tree = tree.insert(4);
    assert.equal(tree.has(1), true);
    assert.equal(tree.has(3), true);
    assert.equal(tree.has(4), true);
    assert.equal(tree.has(2), false);
  });

  it("maintains old versions after insert", () => {
    const v0 = new PersistentTreap();
    const v1 = v0.insert(5);
    const v2 = v1.insert(3);
    assert.equal(v0.has(5), false);
    assert.equal(v1.has(5), true);
    assert.equal(v1.has(3), false);
    assert.equal(v2.has(5), true);
    assert.equal(v2.has(3), true);
  });

  it("deletes from a version without affecting others", () => {
    const v0 = new PersistentTreap();
    const v1 = v0.insert(1).insert(2).insert(3);
    const v2 = v1.delete(2);
    assert.equal(v1.has(2), true);
    assert.equal(v2.has(2), false);
    assert.equal(v2.has(1), true);
    assert.equal(v2.has(3), true);
  });

  it("returns sorted array", () => {
    let tree = new PersistentTreap();
    [5, 2, 8, 1, 4].forEach((v) => (tree = tree.insert(v)));
    assert.deepEqual(tree.toArray(), [1, 2, 4, 5, 8]);
  });

  it("handles empty tree", () => {
    const tree = new PersistentTreap();
    assert.equal(tree.has(1), false);
    assert.deepEqual(tree.toArray(), []);
  });
});
