import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cantorSetIntervals, cantorSetDepth, isCantorPoint, cantorFunction } from "./cantor_set.js";

describe("Cantor Set", () => {
  it("depth 0 is the full interval [0, 1]", () => {
    const intervals = cantorSetIntervals(0);
    assert.equal(intervals.length, 1);
    assert.deepEqual(intervals[0], [0, 1]);
  });

  it("depth 1 removes middle third", () => {
    const intervals = cantorSetIntervals(1);
    assert.equal(intervals.length, 2);
    assert.deepEqual(intervals[0], [0, 1/3]);
    assert.deepEqual(intervals[1], [2/3, 1]);
  });

  it("depth 2 has 4 intervals", () => {
    const intervals = cantorSetIntervals(2);
    assert.equal(intervals.length, 4);
  });

  it("interval count is 2^n at depth n", () => {
    for (let n = 0; n <= 5; n++) {
      assert.equal(cantorSetIntervals(n).length, 1 << n);
    }
  });

  it("fractal dimension is log(2)/log(3)", () => {
    const dim = cantorSetDepth();
    assert.ok(Math.abs(dim - Math.log(2) / Math.log(3)) < 1e-10);
  });

  it("0 and 1 are always in the Cantor set", () => {
    assert.equal(isCantorPoint(0), true);
    assert.equal(isCantorPoint(1), true);
  });

  it("2/3 is in the Cantor set (endpoint of right interval)", () => {
    // 2/3 in base 3 = 0.2 (only digit 2, so in Cantor set)
    assert.equal(isCantorPoint(2/3), true);
  });

  it("1/2 is not in the Cantor set", () => {
    assert.equal(isCantorPoint(0.5), false);
  });

  it("Cantor function (devil staircase) is monotone", () => {
    let prev = cantorFunction(0);
    for (let i = 1; i <= 10; i++) {
      const cur = cantorFunction(i / 10);
      assert.ok(cur >= prev);
      prev = cur;
    }
  });
});
