import { strict as assert } from "assert";
import { test } from "node:test";
import { fictitiousPlay } from "./fictitious_play.js";

test("fictitiousPlay: converges on RPS", () => {
  const A = [
    [0, -1, 1],
    [1, 0, -1],
    [-1, 1, 0],
  ];
  const result = fictitiousPlay(A, 1000);
  // Should converge near uniform [1/3, 1/3, 1/3]
  for (const p of result.rowMix) {
    assert.ok(Math.abs(p - 1 / 3) < 0.05, `Expected ~1/3 got ${p}`);
  }
});

test("fictitiousPlay: converges on dominant strategy game", () => {
  // Row 1 strictly dominates row 0
  const A = [
    [1, 1],
    [3, 3],
  ];
  const result = fictitiousPlay(A, 200);
  assert.ok(result.rowMix[1] > 0.9, `Expected row 1 to dominate`);
});

test("fictitiousPlay: returns iteration count", () => {
  const A = [[1, 0], [0, 1]];
  const result = fictitiousPlay(A, 100);
  assert.ok(result.iterations <= 100);
  assert.equal(result.rowMix.length, 2);
  assert.equal(result.colMix.length, 2);
});
