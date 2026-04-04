import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BITRangeUpdate } from "./binary_indexed_tree_range_update.js";

describe("BITRangeUpdate", () => {
  it("should range update and point query", () => {
    const bit = new BITRangeUpdate(5);
    bit.rangeAdd(1, 3, 5); // add 5 to indices 1-3
    assert.equal(bit.pointQuery(1), 5);
    assert.equal(bit.pointQuery(3), 5);
    assert.equal(bit.pointQuery(4), 0);
  });

  it("should support multiple updates", () => {
    const bit = new BITRangeUpdate(5);
    bit.rangeAdd(1, 5, 2);
    bit.rangeAdd(2, 4, 3);
    assert.equal(bit.pointQuery(1), 2);
    assert.equal(bit.pointQuery(2), 5);
    assert.equal(bit.pointQuery(5), 2);
  });

  it("should handle single element update", () => {
    const bit = new BITRangeUpdate(4);
    bit.rangeAdd(2, 2, 10);
    assert.equal(bit.pointQuery(2), 10);
    assert.equal(bit.pointQuery(1), 0);
    assert.equal(bit.pointQuery(3), 0);
  });

  it("should support range sum query", () => {
    const bit = new BITRangeUpdate(5);
    bit.rangeAdd(1, 5, 1);
    assert.equal(bit.rangeSum(1, 5), 5);
    assert.equal(bit.rangeSum(2, 4), 3);
  });
});
