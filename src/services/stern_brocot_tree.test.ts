import { strict as assert } from "assert";
import { test } from "node:test";
import {
  sternBrocotSearch,
  sternBrocotRank,
  farey,
  rationalApprox,
} from "./stern_brocot_tree.js";

test("sternBrocotSearch finds exact fraction", () => {
  const result = sternBrocotSearch(3, 5);
  assert.deepStrictEqual(result, { p: 3, q: 5 });
});

test("sternBrocotSearch finds 1/2", () => {
  const result = sternBrocotSearch(1, 2);
  assert.deepStrictEqual(result, { p: 1, q: 2 });
});

test("sternBrocotSearch finds 1/1", () => {
  const result = sternBrocotSearch(1, 1);
  assert.deepStrictEqual(result, { p: 1, q: 1 });
});

test("sternBrocotRank gives path to 1/2", () => {
  const rank = sternBrocotRank(1, 2);
  assert.ok(rank.length > 0);
});

test("sternBrocotRank gives path to 3/5", () => {
  const rank = sternBrocotRank(3, 5);
  assert.ok(rank.length > 0);
  // reconstruct should give back 3/5
  const result = sternBrocotSearch(3, 5);
  assert.deepStrictEqual(result, { p: 3, q: 5 });
});

test("farey sequence F3 is correct", () => {
  const f3 = farey(3);
  // F3 = [0/1, 1/3, 1/2, 2/3, 1/1]
  assert.deepStrictEqual(f3[0], { p: 0, q: 1 });
  assert.deepStrictEqual(f3[f3.length - 1], { p: 1, q: 1 });
  assert.strictEqual(f3.length, 5);
});

test("farey sequence F4 has correct length", () => {
  const f4 = farey(4);
  // F4 = [0/1, 1/4, 1/3, 1/2, 2/3, 3/4, 1/1] => 7 elements
  assert.strictEqual(f4.length, 7);
});

test("rationalApprox approximates pi", () => {
  // pi ~ 3.14159...
  const r = rationalApprox(Math.PI, 100);
  const approx = r.p / r.q;
  assert.ok(Math.abs(approx - Math.PI) < 0.01);
  assert.ok(r.q <= 100);
});

test("rationalApprox approximates 1/3", () => {
  const r = rationalApprox(1 / 3, 50);
  assert.strictEqual(r.p, 1);
  assert.strictEqual(r.q, 3);
});
