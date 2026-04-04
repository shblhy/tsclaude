import { strict as assert } from "assert";
import { test } from "node:test";
import { CountInversions } from "./count_inversions";

test("CountInversions no inversions", () => {
  const ci = new CountInversions();
  assert.equal(ci.count([1, 2, 3, 4, 5]), 0);
});

test("CountInversions all inversions", () => {
  const ci = new CountInversions();
  // [5,4,3,2,1]: n*(n-1)/2 = 10
  assert.equal(ci.count([5, 4, 3, 2, 1]), 10);
});

test("CountInversions single element", () => {
  const ci = new CountInversions();
  assert.equal(ci.count([1]), 0);
});

test("CountInversions empty", () => {
  const ci = new CountInversions();
  assert.equal(ci.count([]), 0);
});

test("CountInversions example", () => {
  const ci = new CountInversions();
  // [2, 4, 1, 3, 5]: inversions are (2,1),(4,1),(4,3) = 3
  assert.equal(ci.count([2, 4, 1, 3, 5]), 3);
});

test("CountInversions two elements", () => {
  const ci = new CountInversions();
  assert.equal(ci.count([2, 1]), 1);
  assert.equal(ci.count([1, 2]), 0);
});

test("CountInversions duplicates", () => {
  const ci = new CountInversions();
  // [3, 1, 2, 1]: inversions (3,1),(3,2),(3,1),(2,1) = 4? Let's verify
  // indices: (0,1),(0,2),(0,3),(2,3) = 4
  assert.equal(ci.count([3, 1, 2, 1]), 4);
});
