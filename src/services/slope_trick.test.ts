import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SlopeTrick } from "./slope_trick.js";

describe("SlopeTrick", () => {
  it("initializes with minimum value 0", () => {
    const st = new SlopeTrick();
    assert.equal(st.getMin(), 0);
  });

  it("adds abs(x - a) correctly", () => {
    const st = new SlopeTrick();
    st.addAbsVal(3); // f(x) = |x - 3|
    assert.equal(st.getMin(), 0);
    // minimum is at x=3
  });

  it("adds two abs values", () => {
    const st = new SlopeTrick();
    st.addAbsVal(2); // f(x) = |x-2|
    st.addAbsVal(6); // f(x) = |x-2| + |x-6|
    // minimum in [2,6] is 4
    assert.equal(st.getMin(), 4);
  });

  it("adds multiple abs values finding median minimizer", () => {
    const st = new SlopeTrick();
    [1, 3, 5, 7, 9].forEach(v => st.addAbsVal(v));
    // sum |x-1|+|x-3|+|x-5|+|x-7|+|x-9|, min at x=5
    // = 4+2+0+2+4 = 12
    assert.equal(st.getMin(), 12);
  });

  it("supports shift left (translate function)", () => {
    const st = new SlopeTrick();
    st.addAbsVal(5);
    st.shiftLeft(2); // equivalent to adding 2 to all x: f(x) = |x+2-5| = |x-3|
    assert.equal(st.getMin(), 0);
  });

  it("supports prefix min sliding (cummin)", () => {
    const st = new SlopeTrick();
    [1, 5, 3].forEach(v => st.addAbsVal(v));
    const minBefore = st.getMin();
    st.prefixMin(); // f becomes monotone non-increasing from right
    assert.ok(st.getMin() <= minBefore);
  });
});
