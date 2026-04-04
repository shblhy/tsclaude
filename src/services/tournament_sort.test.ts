import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { tournamentSort } from "./tournament_sort.js";

describe("tournamentSort", () => {
  it("sorts numbers ascending", () => {
    assert.deepEqual(tournamentSort([3, 1, 4, 1, 5, 9, 2, 6]), [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it("sorts already sorted array", () => {
    assert.deepEqual(tournamentSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it("sorts reverse sorted array", () => {
    assert.deepEqual(tournamentSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it("handles single element", () => {
    assert.deepEqual(tournamentSort([42]), [42]);
  });

  it("handles empty array", () => {
    assert.deepEqual(tournamentSort([]), []);
  });

  it("sorts with custom comparator descending", () => {
    assert.deepEqual(tournamentSort([3, 1, 4, 1, 5], (a, b) => b - a), [5, 4, 3, 1, 1]);
  });

  it("sorts strings", () => {
    assert.deepEqual(tournamentSort(["banana", "apple", "cherry"]), ["apple", "banana", "cherry"]);
  });
});
