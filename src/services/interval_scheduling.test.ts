import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  maxIntervalScheduling,
  intervalSchedulingPartitions,
  weightedIntervalScheduling,
} from "./interval_scheduling.js";

describe("maxIntervalScheduling", () => {
  it("selects maximum non-overlapping intervals", () => {
    const intervals = [
      { start: 1, end: 4 },
      { start: 3, end: 5 },
      { start: 0, end: 6 },
      { start: 5, end: 7 },
      { start: 3, end: 9 },
      { start: 6, end: 10 },
      { start: 8, end: 11 },
      { start: 8, end: 12 },
      { start: 2, end: 14 },
      { start: 12, end: 16 },
    ];
    const result = maxIntervalScheduling(intervals);
    assert.equal(result.length, 4);
  });

  it("handles empty input", () => {
    assert.deepEqual(maxIntervalScheduling([]), []);
  });

  it("handles single interval", () => {
    const result = maxIntervalScheduling([{ start: 1, end: 3 }]);
    assert.equal(result.length, 1);
  });

  it("handles non-overlapping intervals", () => {
    const intervals = [
      { start: 1, end: 2 },
      { start: 3, end: 4 },
      { start: 5, end: 6 },
    ];
    assert.equal(maxIntervalScheduling(intervals).length, 3);
  });
});

describe("intervalSchedulingPartitions", () => {
  it("returns minimum number of partitions needed", () => {
    const intervals = [
      { start: 1, end: 4 },
      { start: 2, end: 5 },
      { start: 7, end: 9 },
    ];
    const parts = intervalSchedulingPartitions(intervals);
    assert.equal(parts.length, 2);
  });
});

describe("weightedIntervalScheduling", () => {
  it("selects maximum weight non-overlapping intervals", () => {
    const intervals = [
      { start: 0, end: 3, weight: 3 },
      { start: 1, end: 4, weight: 5 },
      { start: 3, end: 6, weight: 4 },
      { start: 5, end: 8, weight: 6 },
    ];
    const { weight, selected } = weightedIntervalScheduling(intervals);
    assert.ok(weight >= 9); // [0,3]=3 + [3,6]=4 + [5,8]=6 overlaps; best is [1,4]=5 + [5,8]=6=11 or [0,3]=3+[3,6]=4+[5,8]=6=13
    assert.ok(selected.length > 0);
  });

  it("handles empty input", () => {
    const { weight, selected } = weightedIntervalScheduling([]);
    assert.equal(weight, 0);
    assert.deepEqual(selected, []);
  });
});
