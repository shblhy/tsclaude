import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { stirlingFirst, stirlingSecond, bellNumber } from "./stirling_numbers.js";

describe("StirlingNumbers", () => {
  it("computes Stirling numbers of first kind", () => {
    // [n, k] = unsigned Stirling numbers of first kind
    // [1,1]=1, [2,1]=1,[2,2]=1, [3,1]=2,[3,2]=3,[3,3]=1
    assert.equal(stirlingFirst(0, 0), 1);
    assert.equal(stirlingFirst(1, 1), 1);
    assert.equal(stirlingFirst(2, 1), 1);
    assert.equal(stirlingFirst(2, 2), 1);
    assert.equal(stirlingFirst(3, 1), 2);
    assert.equal(stirlingFirst(3, 2), 3);
    assert.equal(stirlingFirst(4, 2), 11);
  });

  it("computes Stirling numbers of second kind", () => {
    // S(n,k) = ways to partition n elements into k non-empty subsets
    assert.equal(stirlingSecond(0, 0), 1);
    assert.equal(stirlingSecond(1, 1), 1);
    assert.equal(stirlingSecond(2, 1), 1);
    assert.equal(stirlingSecond(2, 2), 1);
    assert.equal(stirlingSecond(3, 1), 1);
    assert.equal(stirlingSecond(3, 2), 3);
    assert.equal(stirlingSecond(4, 2), 7);
    assert.equal(stirlingSecond(4, 3), 6);
  });

  it("computes Bell numbers", () => {
    // B(n) = sum of S(n,k) for all k = number of partitions of n-set
    assert.equal(bellNumber(0), 1);
    assert.equal(bellNumber(1), 1);
    assert.equal(bellNumber(2), 2);
    assert.equal(bellNumber(3), 5);
    assert.equal(bellNumber(4), 15);
    assert.equal(bellNumber(5), 52);
  });
});
