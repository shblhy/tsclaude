import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LazySegTree } from "./lazy_segment_tree.js";

describe("LazySegmentTree", () => {
  it("builds sum tree and queries full range", () => {
    const st = new LazySegTree([1, 2, 3, 4, 5]);
    assert.equal(st.query(0, 4), 15);
  });

  it("queries sub-range", () => {
    const st = new LazySegTree([1, 2, 3, 4, 5]);
    assert.equal(st.query(1, 3), 9);
  });

  it("point update", () => {
    const st = new LazySegTree([1, 2, 3, 4, 5]);
    st.update(2, 2, 10); // set index 2 to 10
    assert.equal(st.query(0, 4), 22);
  });

  it("range add update", () => {
    const st = new LazySegTree([1, 2, 3, 4, 5]);
    st.rangeAdd(1, 3, 5); // add 5 to indices 1..3
    assert.equal(st.query(1, 3), 24);
    assert.equal(st.query(0, 4), 30);
  });

  it("multiple range updates", () => {
    const st = new LazySegTree([0, 0, 0, 0, 0]);
    st.rangeAdd(0, 4, 1);
    st.rangeAdd(0, 2, 1);
    assert.equal(st.query(0, 2), 6);
    assert.equal(st.query(3, 4), 2);
  });

  it("handles single element", () => {
    const st = new LazySegTree([42]);
    assert.equal(st.query(0, 0), 42);
    st.rangeAdd(0, 0, 8);
    assert.equal(st.query(0, 0), 50);
  });

  it("range set overwrites", () => {
    const st = new LazySegTree([1, 2, 3, 4, 5]);
    st.update(1, 3, 7); // set indices 1..3 to 7
    assert.equal(st.query(1, 3), 21);
    assert.equal(st.query(0, 0), 1);
    assert.equal(st.query(4, 4), 5);
  });
});
