import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fisherYatesShuffle, fisherYatesPartial, seededShuffle } from "./shuffle_fisher_yates.js";

describe("fisherYatesShuffle", () => {
  it("returns array with same elements", () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const shuffled = fisherYatesShuffle([...arr]);
    assert.deepEqual([...shuffled].sort((a, b) => a - b), arr);
  });

  it("does not mutate original", () => {
    const arr = [1, 2, 3];
    const copy = [...arr];
    fisherYatesShuffle(arr);
    assert.deepEqual(arr, copy);
  });

  it("handles empty array", () => {
    assert.deepEqual(fisherYatesShuffle([]), []);
  });

  it("handles single element", () => {
    assert.deepEqual(fisherYatesShuffle([42]), [42]);
  });

  it("partial shuffle returns k elements", () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8];
    const sample = fisherYatesPartial(arr, 3);
    assert.equal(sample.length, 3);
    // All sampled values come from original
    for (const v of sample) assert.ok(arr.includes(v));
    // No duplicates
    assert.equal(new Set(sample).size, 3);
  });

  it("seeded shuffle is deterministic", () => {
    const arr = [1, 2, 3, 4, 5];
    const s1 = seededShuffle([...arr], 42);
    const s2 = seededShuffle([...arr], 42);
    assert.deepEqual(s1, s2);
  });
});
