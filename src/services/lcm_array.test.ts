import { test } from "node:test";
import assert from "node:assert/strict";
import { lcm, gcd, lcmArray, lcmRange } from "./lcm_array.js";

test("gcd basics", () => {
  assert.equal(gcd(12, 8), 4);
  assert.equal(gcd(7, 5), 1);
  assert.equal(gcd(0, 5), 5);
});

test("lcm basics", () => {
  assert.equal(lcm(4, 6), 12);
  assert.equal(lcm(3, 7), 21);
});

test("lcmArray of [2,3,4]", () => {
  assert.equal(lcmArray([2, 3, 4]), 12);
});

test("lcmArray of [1..6]", () => {
  assert.equal(lcmArray([1, 2, 3, 4, 5, 6]), 60);
});

test("lcmRange 1..5", () => {
  assert.equal(lcmRange(1, 5), 60);
});
