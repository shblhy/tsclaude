import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mergeIntervals, insertInterval, subtractIntervals, intersectIntervals } from "./interval_operations.js";

describe("IntervalOperations", () => {
  it("merges overlapping intervals", () => {
    const intervals: [number, number][] = [[1, 3], [2, 6], [8, 10], [15, 18]];
    assert.deepEqual(mergeIntervals(intervals), [[1, 6], [8, 10], [15, 18]]);
  });

  it("merges adjacent intervals", () => {
    const intervals: [number, number][] = [[1, 4], [4, 5]];
    assert.deepEqual(mergeIntervals(intervals), [[1, 5]]);
  });

  it("returns empty for empty input", () => {
    assert.deepEqual(mergeIntervals([]), []);
  });

  it("inserts new interval with merging", () => {
    const intervals: [number, number][] = [[1, 3], [6, 9]];
    assert.deepEqual(insertInterval(intervals, [2, 5]), [[1, 5], [6, 9]]);
  });

  it("inserts non-overlapping interval", () => {
    const intervals: [number, number][] = [[1, 2], [7, 9]];
    assert.deepEqual(insertInterval(intervals, [3, 5]), [[1, 2], [3, 5], [7, 9]]);
  });

  it("computes intersection of two interval lists", () => {
    const A: [number, number][] = [[0, 2], [5, 10], [13, 23], [24, 25]];
    const B: [number, number][] = [[1, 5], [8, 12], [15, 24], [25, 26]];
    assert.deepEqual(intersectIntervals(A, B), [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]]);
  });

  it("computes subtraction of intervals", () => {
    const A: [number, number][] = [[0, 5]];
    const B: [number, number][] = [[1, 3]];
    assert.deepEqual(subtractIntervals(A, B), [[0, 0], [4, 5]]);
  });
});
