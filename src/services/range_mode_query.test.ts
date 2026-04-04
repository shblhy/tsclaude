import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RangeModeQuery } from "./range_mode_query.js";

describe("RangeModeQuery", () => {
  it("should find mode in range", () => {
    const rmq = new RangeModeQuery([1, 2, 2, 3, 2, 1, 1]);
    const result = rmq.query(0, 6);
    assert.ok(result.frequency >= 3);
  });

  it("should find mode in subrange", () => {
    const rmq = new RangeModeQuery([1, 2, 2, 3, 3, 3, 1]);
    const result = rmq.query(2, 5); // [2,3,3,3] -> mode=3, freq=3
    assert.equal(result.mode, 3);
    assert.equal(result.frequency, 3);
  });

  it("should handle single element", () => {
    const rmq = new RangeModeQuery([5]);
    const result = rmq.query(0, 0);
    assert.equal(result.mode, 5);
    assert.equal(result.frequency, 1);
  });

  it("should handle all same elements", () => {
    const rmq = new RangeModeQuery([7, 7, 7, 7]);
    const result = rmq.query(0, 3);
    assert.equal(result.mode, 7);
    assert.equal(result.frequency, 4);
  });
});
