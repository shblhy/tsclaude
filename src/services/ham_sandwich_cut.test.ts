import { test } from "node:test";
import assert from "node:assert/strict";
import { hamSandwichCut2D, countSide } from "./ham_sandwich_cut.js";

test("bisects two point sets", () => {
  const A = [{x:0,y:0},{x:1,y:0},{x:2,y:0},{x:3,y:0}];
  const B = [{x:0,y:2},{x:1,y:2},{x:2,y:2},{x:3,y:2}];
  const line = hamSandwichCut2D(A, B);
  // Should bisect both sets
  const { above: aA, below: bA } = countSide(A, line);
  const { above: aB, below: bB } = countSide(B, line);
  assert.ok(Math.abs(aA - bA) <= 1);
  assert.ok(Math.abs(aB - bB) <= 1);
});

test("countSide classifies points", () => {
  const line = { a: 0, b: 1, c: -1 }; // y = 1 => 0*x + 1*y - 1 = 0
  const points = [{x:0,y:0},{x:0,y:2},{x:1,y:1}];
  const { above, below, on } = countSide(points, line);
  assert.strictEqual(below, 1); // y=0
  assert.strictEqual(above, 1); // y=2
  assert.strictEqual(on, 1);    // y=1
});

test("handles collinear points", () => {
  const A = [{x:0,y:1},{x:1,y:1},{x:2,y:1}];
  const B = [{x:0,y:3},{x:1,y:3},{x:2,y:3}];
  const line = hamSandwichCut2D(A, B);
  assert.ok(line !== null);
});
