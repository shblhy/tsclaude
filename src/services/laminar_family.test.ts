import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LaminarFamily } from "./laminar_family.js";

describe("LaminarFamily", () => {
  it("should detect laminar property", () => {
    const lf = new LaminarFamily();
    lf.add([1, 2, 3]);
    lf.add([4, 5]);
    lf.add([1, 2, 3, 4, 5]);
    assert.equal(lf.isLaminar(), true);
  });

  it("should detect non-laminar property", () => {
    const lf = new LaminarFamily();
    lf.add([1, 2, 3]);
    lf.add([2, 3, 4]); // overlaps with first
    assert.equal(lf.isLaminar(), false);
  });

  it("should find parent of a set", () => {
    const lf = new LaminarFamily();
    lf.add([1, 2]);
    lf.add([3, 4]);
    lf.add([1, 2, 3, 4]);
    const parent = lf.findParent([1, 2]);
    assert.deepEqual(parent?.sort(), [1, 2, 3, 4]);
  });

  it("should handle disjoint sets", () => {
    const lf = new LaminarFamily();
    lf.add([1]);
    lf.add([2]);
    lf.add([3]);
    assert.equal(lf.isLaminar(), true);
  });
});
