import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lis, lisSequence } from "./longest_increasing_subsequence.js";

describe("lis (length)", () => {
  it("basic sequence", () => {
    assert.equal(lis([10, 9, 2, 5, 3, 7, 101, 18]), 4);
  });

  it("all same elements", () => {
    assert.equal(lis([7, 7, 7, 7]), 1);
  });

  it("already sorted", () => {
    assert.equal(lis([1, 2, 3, 4, 5]), 5);
  });

  it("reverse sorted", () => {
    assert.equal(lis([5, 4, 3, 2, 1]), 1);
  });

  it("empty array", () => {
    assert.equal(lis([]), 0);
  });
});

describe("lisSequence", () => {
  it("returns one valid LIS", () => {
    const seq = lisSequence([10, 9, 2, 5, 3, 7, 101, 18]);
    assert.equal(seq.length, 4);
    // verify it is increasing
    for (let i = 1; i < seq.length; i++) {
      assert.ok(seq[i] > seq[i - 1]);
    }
  });
});
