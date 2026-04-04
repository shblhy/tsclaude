import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Fenwick3D } from "./fenwick_3d.js";

describe("Fenwick3D", () => {
  it("point update and prefix query", () => {
    const f = new Fenwick3D(4, 4, 4);
    f.update(1, 1, 1, 1);
    f.update(2, 2, 2, 3);
    f.update(3, 3, 3, 2);
    assert.equal(f.query(1, 1, 1), 1);
    assert.equal(f.query(2, 2, 2), 4);
    assert.equal(f.query(3, 3, 3), 6);
  });

  it("range sum via inclusion-exclusion", () => {
    const f = new Fenwick3D(5, 5, 5);
    f.update(1, 1, 1, 5);
    f.update(3, 3, 3, 7);
    const sum = f.rangeQuery(1, 1, 1, 3, 3, 3);
    assert.equal(sum, 12);
  });

  it("handles multiple updates at same point", () => {
    const f = new Fenwick3D(3, 3, 3);
    f.update(2, 2, 2, 4);
    f.update(2, 2, 2, 6);
    assert.equal(f.query(2, 2, 2), 10);
  });

  it("zero outside updated region", () => {
    const f = new Fenwick3D(5, 5, 5);
    f.update(3, 3, 3, 1);
    assert.equal(f.query(2, 2, 2), 0);
  });
});
