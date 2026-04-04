import { test } from "node:test";
import assert from "node:assert/strict";
import { zeckendorf, fromZeckendorf } from "./zeckendorf_representation.js";

test("zeckendorf of 11", () => {
  // 11 = 8 + 3
  const fibs = zeckendorf(11);
  assert.deepEqual(fibs, [8, 3]);
  assert.equal(fibs.reduce((a, b) => a + b, 0), 11);
});

test("zeckendorf of 1", () => {
  assert.deepEqual(zeckendorf(1), [1]);
});

test("zeckendorf of fibonacci numbers", () => {
  // fib(7) = 13 => just [13]
  assert.deepEqual(zeckendorf(13), [13]);
});

test("no two consecutive fibonacci indices", () => {
  const fibs = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
  for (let n = 1; n <= 100; n++) {
    const z = zeckendorf(n);
    for (let i = 0; i < z.length - 1; i++) {
      // z[i] and z[i+1] should not be consecutive fibs
      const idx1 = fibs.indexOf(z[i]);
      const idx2 = fibs.indexOf(z[i+1]);
      assert.ok(idx1 - idx2 >= 2, `n=${n}: consecutive fibs ${z[i]},${z[i+1]}`);
    }
  }
});

test("roundtrip fromZeckendorf", () => {
  for (let n = 1; n <= 50; n++) {
    assert.equal(fromZeckendorf(zeckendorf(n)), n);
  }
});
