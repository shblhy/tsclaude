import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BinaryIndexedTree2D } from "./binary_indexed_tree_2d.js";

describe("BinaryIndexedTree2D", () => {
  it("should support point updates and 2D prefix sum queries", () => {
    const bit = new BinaryIndexedTree2D(5, 5);
    bit.update(1, 1, 3);
    bit.update(2, 2, 5);
    bit.update(3, 3, 2);
    assert.equal(bit.query(1, 1), 3);
    assert.equal(bit.query(2, 2), 8);
    assert.equal(bit.query(3, 3), 10);
  });

  it("should support range sum queries", () => {
    const bit = new BinaryIndexedTree2D(5, 5);
    bit.update(1, 1, 1);
    bit.update(1, 2, 2);
    bit.update(2, 1, 3);
    bit.update(2, 2, 4);
    // Sum of [1..2][1..2] = 1+2+3+4 = 10
    assert.equal(bit.rangeQuery(1, 1, 2, 2), 10);
  });

  it("should handle single row range queries", () => {
    const bit = new BinaryIndexedTree2D(4, 4);
    bit.update(2, 1, 5);
    bit.update(2, 3, 7);
    // Row 2 between cols 1..3
    assert.equal(bit.rangeQuery(2, 1, 2, 3), 12);
  });

  it("should handle single column range queries", () => {
    const bit = new BinaryIndexedTree2D(4, 4);
    bit.update(1, 2, 3);
    bit.update(3, 2, 6);
    // Col 2 between rows 1..3
    assert.equal(bit.rangeQuery(1, 2, 3, 2), 9);
  });

  it("should handle updates to same cell (accumulates)", () => {
    const bit = new BinaryIndexedTree2D(3, 3);
    bit.update(2, 2, 10);
    bit.update(2, 2, 5);
    assert.equal(bit.rangeQuery(2, 2, 2, 2), 15);
  });

  it("should return 0 for empty queries", () => {
    const bit = new BinaryIndexedTree2D(5, 5);
    assert.equal(bit.query(3, 3), 0);
    assert.equal(bit.rangeQuery(1, 1, 4, 4), 0);
  });

  it("should handle full matrix queries", () => {
    const bit = new BinaryIndexedTree2D(3, 3);
    for (let i = 1; i <= 3; i++) {
      for (let j = 1; j <= 3; j++) {
        bit.update(i, j, 1);
      }
    }
    assert.equal(bit.rangeQuery(1, 1, 3, 3), 9);
  });
});
