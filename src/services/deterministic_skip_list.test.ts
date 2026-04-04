import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DeterministicSkipList } from "./deterministic_skip_list.js";

describe("DeterministicSkipList", () => {
  it("inserts and finds elements", () => {
    const sl = new DeterministicSkipList<number>();
    sl.insert(5);
    sl.insert(2);
    sl.insert(8);
    assert.equal(sl.contains(5), true);
    assert.equal(sl.contains(2), true);
    assert.equal(sl.contains(8), true);
    assert.equal(sl.contains(4), false);
  });

  it("deletes elements", () => {
    const sl = new DeterministicSkipList<number>();
    sl.insert(5);
    sl.insert(2);
    sl.insert(8);
    sl.delete(2);
    assert.equal(sl.contains(2), false);
    assert.equal(sl.contains(5), true);
  });

  it("finds min and max", () => {
    const sl = new DeterministicSkipList<number>();
    [4, 7, 1, 9, 3].forEach(v => sl.insert(v));
    assert.equal(sl.min(), 1);
    assert.equal(sl.max(), 9);
  });

  it("finds successor and predecessor", () => {
    const sl = new DeterministicSkipList<number>();
    [10, 20, 30, 40].forEach(v => sl.insert(v));
    assert.equal(sl.successor(25), 30);
    assert.equal(sl.predecessor(25), 20);
    assert.equal(sl.successor(40), null);
    assert.equal(sl.predecessor(10), null);
  });

  it("returns elements in order", () => {
    const sl = new DeterministicSkipList<number>();
    [5, 1, 4, 2, 3].forEach(v => sl.insert(v));
    assert.deepEqual(sl.toArray(), [1, 2, 3, 4, 5]);
  });

  it("handles many elements", () => {
    const sl = new DeterministicSkipList<number>();
    for (let i = 100; i >= 1; i--) sl.insert(i);
    assert.equal(sl.contains(50), true);
    assert.equal(sl.min(), 1);
    assert.equal(sl.max(), 100);
    assert.equal(sl.successor(50), 51);
    assert.equal(sl.predecessor(50), 49);
  });
});
