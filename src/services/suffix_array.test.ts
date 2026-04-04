import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSuffixArray, lcpArray, suffixSearch } from "./suffix_array.js";

describe("buildSuffixArray", () => {
  it("builds correct suffix array for 'banana'", () => {
    // suffixes sorted: "a","ana","anana","banana","na","nana"
    // indices:          5   3    1       0        4   2
    assert.deepEqual(buildSuffixArray("banana"), [5, 3, 1, 0, 4, 2]);
  });

  it("handles single character", () => {
    assert.deepEqual(buildSuffixArray("a"), [0]);
  });

  it("handles repeated chars", () => {
    const sa = buildSuffixArray("aaa");
    assert.equal(sa.length, 3);
  });
});

describe("lcpArray", () => {
  it("computes lcp for banana", () => {
    const sa = buildSuffixArray("banana");
    const lcp = lcpArray("banana", sa);
    // lcp[0]=0, lcp[1]=1("a","ana"), lcp[2]=3("ana","anana"), lcp[3]=0, lcp[4]=0, lcp[5]=2("na","nana")
    assert.equal(lcp[2], 3);
    assert.equal(lcp[5], 2);
  });
});

describe("suffixSearch", () => {
  it("finds pattern in text", () => {
    const idxs = suffixSearch("banana", "an");
    assert.ok(idxs.includes(1));
    assert.ok(idxs.includes(3));
  });

  it("returns empty for missing pattern", () => {
    assert.deepEqual(suffixSearch("banana", "xyz"), []);
  });
});
