import { strict as assert } from "assert";
import { test } from "node:test";
import { LongestBitonicSubsequence } from "./longest_bitonic_subsequence";

test("LongestBitonicSubsequence basic", () => {
  // [1, 11, 2, 10, 4, 5, 2, 1]: bitonic = 1,2,10,4,2,1 length 6? or 1,2,4,5,2,1=6
  const lbs = new LongestBitonicSubsequence([1, 11, 2, 10, 4, 5, 2, 1]);
  assert.equal(lbs.length(), 6); // e.g., 1, 2, 4, 5, 2, 1
});

test("LongestBitonicSubsequence strictly increasing", () => {
  const lbs = new LongestBitonicSubsequence([1, 2, 3, 4, 5]);
  // Bitonic includes purely increasing (with peak at end)
  assert.equal(lbs.length(), 5);
});

test("LongestBitonicSubsequence strictly decreasing", () => {
  const lbs = new LongestBitonicSubsequence([5, 4, 3, 2, 1]);
  assert.equal(lbs.length(), 5);
});

test("LongestBitonicSubsequence single element", () => {
  const lbs = new LongestBitonicSubsequence([3]);
  assert.equal(lbs.length(), 1);
});

test("LongestBitonicSubsequence all same", () => {
  const lbs = new LongestBitonicSubsequence([2, 2, 2, 2]);
  assert.equal(lbs.length(), 1);
});

test("LongestBitonicSubsequence two elements", () => {
  const lbs = new LongestBitonicSubsequence([1, 3]);
  assert.equal(lbs.length(), 2);
});
