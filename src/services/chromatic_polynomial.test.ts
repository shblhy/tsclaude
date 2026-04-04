import { test } from "node:test";
import assert from "node:assert/strict";
import { chromaticPolynomial } from "./chromatic_polynomial.js";

test("single node: k colorings", () => {
  const poly = chromaticPolynomial(1, []);
  // P(k) = k
  assert.equal(poly(3), 3);
  assert.equal(poly(1), 1);
});

test("single edge: k*(k-1)", () => {
  const poly = chromaticPolynomial(2, [[0,1]]);
  assert.equal(poly(2), 2); // 2*1
  assert.equal(poly(3), 6); // 3*2
});

test("triangle: k*(k-1)*(k-2)", () => {
  const poly = chromaticPolynomial(3, [[0,1],[1,2],[2,0]]);
  assert.equal(poly(3), 6);  // 3!
  assert.equal(poly(4), 24); // 4*3*2
});

test("path of 3: k*(k-1)^2", () => {
  const poly = chromaticPolynomial(3, [[0,1],[1,2]]);
  assert.equal(poly(2), 2); // 2*1*1
  assert.equal(poly(3), 12); // 3*2*2
});
