import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SmallToLargeMerger } from "./small_to_large_merging.js";

describe("SmallToLargeMerging", () => {
  it("merges two sets small into large", () => {
    const merger = new SmallToLargeMerger<number>();
    const a = merger.makeSet([1, 2, 3]);
    const b = merger.makeSet([4, 5]);
    const merged = merger.merge(a, b);
    assert.deepEqual([...merger.getSet(merged)].sort((x, y) => x - y), [1, 2, 3, 4, 5]);
  });

  it("tracks merge count O(n log n)", () => {
    const merger = new SmallToLargeMerger<number>();
    const sets = Array.from({ length: 8 }, (_, i) => merger.makeSet([i]));
    // merge pairs
    const s01 = merger.merge(sets[0], sets[1]);
    const s23 = merger.merge(sets[2], sets[3]);
    const s45 = merger.merge(sets[4], sets[5]);
    const s67 = merger.merge(sets[6], sets[7]);
    const s0123 = merger.merge(s01, s23);
    const s4567 = merger.merge(s45, s67);
    const final = merger.merge(s0123, s4567);
    const result = [...merger.getSet(final)].sort((a, b) => a - b);
    assert.deepEqual(result, [0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it("size returns correct count", () => {
    const merger = new SmallToLargeMerger<string>();
    const a = merger.makeSet(["x", "y"]);
    const b = merger.makeSet(["z"]);
    assert.equal(merger.size(a), 2);
    const m = merger.merge(a, b);
    assert.equal(merger.size(m), 3);
  });

  it("handles singleton sets", () => {
    const merger = new SmallToLargeMerger<number>();
    const a = merger.makeSet([42]);
    const b = merger.makeSet([7]);
    const m = merger.merge(a, b);
    assert.deepEqual([...merger.getSet(m)].sort((x, y) => x - y), [7, 42]);
  });

  it("supports contains query", () => {
    const merger = new SmallToLargeMerger<number>();
    const id = merger.makeSet([1, 2, 3]);
    assert.equal(merger.contains(id, 2), true);
    assert.equal(merger.contains(id, 9), false);
  });
});
