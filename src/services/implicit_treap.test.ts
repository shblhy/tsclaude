import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ImplicitTreap } from "./implicit_treap.js";

describe("ImplicitTreap", () => {
  it("inserts and retrieves elements", () => {
    const t = new ImplicitTreap<number>();
    t.insert(0, 1);
    t.insert(1, 2);
    t.insert(2, 3);
    assert.deepEqual(t.toArray(), [1, 2, 3]);
  });

  it("inserts at specific positions", () => {
    const t = new ImplicitTreap<number>();
    t.insert(0, 10);
    t.insert(0, 20);  // [20, 10]
    t.insert(1, 30);  // [20, 30, 10]
    assert.deepEqual(t.toArray(), [20, 30, 10]);
  });

  it("erases elements", () => {
    const t = new ImplicitTreap<number>();
    [1, 2, 3, 4, 5].forEach((v, i) => t.insert(i, v));
    t.erase(2);  // remove index 2 (value 3)
    assert.deepEqual(t.toArray(), [1, 2, 4, 5]);
  });

  it("gets element by index", () => {
    const t = new ImplicitTreap<number>();
    [10, 20, 30].forEach((v, i) => t.insert(i, v));
    assert.equal(t.get(0), 10);
    assert.equal(t.get(1), 20);
    assert.equal(t.get(2), 30);
  });

  it("reverses subarray", () => {
    const t = new ImplicitTreap<number>();
    [1, 2, 3, 4, 5].forEach((v, i) => t.insert(i, v));
    t.reverse(1, 3);  // reverse indices [1, 3] => [1, 4, 3, 2, 5]
    assert.deepEqual(t.toArray(), [1, 4, 3, 2, 5]);
  });

  it("reports correct size", () => {
    const t = new ImplicitTreap<number>();
    assert.equal(t.size(), 0);
    t.insert(0, 1);
    t.insert(1, 2);
    assert.equal(t.size(), 2);
    t.erase(0);
    assert.equal(t.size(), 1);
  });
});
