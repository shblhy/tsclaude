import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ImplicitTreap } from "./treap_implicit.js";

describe("ImplicitTreap", () => {
  it("should support insert and access by index", () => {
    const treap = new ImplicitTreap<number>();
    treap.insert(0, 10);
    treap.insert(1, 20);
    treap.insert(2, 30);
    assert.equal(treap.get(0), 10);
    assert.equal(treap.get(1), 20);
    assert.equal(treap.get(2), 30);
  });

  it("should support insert at arbitrary position", () => {
    const treap = new ImplicitTreap<number>();
    treap.insert(0, 1);
    treap.insert(1, 3);
    treap.insert(1, 2); // insert 2 at position 1
    assert.equal(treap.get(0), 1);
    assert.equal(treap.get(1), 2);
    assert.equal(treap.get(2), 3);
  });

  it("should support remove by index", () => {
    const treap = new ImplicitTreap<number>();
    treap.insert(0, 10);
    treap.insert(1, 20);
    treap.insert(2, 30);
    treap.remove(1);
    assert.equal(treap.size(), 2);
    assert.equal(treap.get(0), 10);
    assert.equal(treap.get(1), 30);
  });

  it("should return correct size", () => {
    const treap = new ImplicitTreap<number>();
    assert.equal(treap.size(), 0);
    treap.insert(0, 1);
    treap.insert(1, 2);
    assert.equal(treap.size(), 2);
  });

  it("should convert to array", () => {
    const treap = new ImplicitTreap<number>();
    treap.insert(0, 5);
    treap.insert(1, 3);
    treap.insert(2, 8);
    assert.deepEqual(treap.toArray(), [5, 3, 8]);
  });
});
