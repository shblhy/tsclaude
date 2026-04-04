import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ConcurrentSkipList } from "./skip_list_concurrent.js";

describe("ConcurrentSkipList", () => {
  it("inserts and searches elements", () => {
    const sl = new ConcurrentSkipList<number>();
    sl.insert(3);
    sl.insert(7);
    sl.insert(1);
    assert.equal(sl.search(3), true);
    assert.equal(sl.search(7), true);
    assert.equal(sl.search(5), false);
  });

  it("maintains sorted order via toArray", () => {
    const sl = new ConcurrentSkipList<number>();
    [5, 2, 8, 1, 9, 3].forEach(x => sl.insert(x));
    assert.deepEqual(sl.toArray(), [1, 2, 3, 5, 8, 9]);
  });

  it("deletes elements", () => {
    const sl = new ConcurrentSkipList<number>();
    sl.insert(4);
    sl.insert(8);
    sl.insert(2);
    sl.delete(4);
    assert.equal(sl.search(4), false);
    assert.deepEqual(sl.toArray(), [2, 8]);
  });

  it("handles duplicate inserts gracefully", () => {
    const sl = new ConcurrentSkipList<number>();
    sl.insert(5);
    sl.insert(5);
    assert.deepEqual(sl.toArray(), [5]);
  });

  it("delete non-existent is no-op", () => {
    const sl = new ConcurrentSkipList<number>();
    sl.insert(3);
    sl.delete(99);
    assert.deepEqual(sl.toArray(), [3]);
  });

  it("range query returns elements in [lo, hi]", () => {
    const sl = new ConcurrentSkipList<number>();
    [1, 3, 5, 7, 9].forEach(x => sl.insert(x));
    assert.deepEqual(sl.range(3, 7), [3, 5, 7]);
  });
});
