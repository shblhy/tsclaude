import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { computeZArray, zSearch } from "./z_function.js";

describe("computeZArray", () => {
  it("computes z-array for simple string", () => {
    // "aabxaa": z[0]=6 z[1]=1 z[2]=0 z[3]=0 z[4]=2 z[5]=1
    const z = computeZArray("aabxaa");
    assert.equal(z[4], 2);
    assert.equal(z[5], 1);
    assert.equal(z[2], 0);
  });

  it("z[0] equals string length", () => {
    const z = computeZArray("abcabc");
    assert.equal(z[0], 6);
  });

  it("all same characters", () => {
    const z = computeZArray("aaaa");
    assert.deepEqual(z, [4, 3, 2, 1]);
  });
});

describe("zSearch", () => {
  it("finds all pattern occurrences", () => {
    assert.deepEqual(zSearch("aabaabaab", "aab"), [0, 3, 6]);
  });

  it("returns empty for no match", () => {
    assert.deepEqual(zSearch("hello", "xyz"), []);
  });

  it("finds overlapping matches", () => {
    assert.deepEqual(zSearch("aaaa", "aa"), [0, 1, 2]);
  });
});
