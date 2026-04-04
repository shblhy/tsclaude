import { strict as assert } from "assert";
import { test } from "node:test";
import { countDominoTilings, countTilingsGeneral } from "./broken_profile_dp.js";

test("countDominoTilings: 2x1 grid", () => {
  assert.strictEqual(countDominoTilings(2, 1), 1);
});

test("countDominoTilings: 2x2 grid", () => {
  assert.strictEqual(countDominoTilings(2, 2), 2);
});

test("countDominoTilings: 2x3 grid", () => {
  assert.strictEqual(countDominoTilings(2, 3), 3);
});

test("countDominoTilings: 2x4 grid", () => {
  assert.strictEqual(countDominoTilings(2, 4), 5); // Fibonacci: 1,1,2,3,5
});

test("countDominoTilings: 2x10 grid", () => {
  assert.strictEqual(countDominoTilings(2, 10), 89); // Fibonacci
});

test("countDominoTilings: 4x4 grid", () => {
  // 4x4 grid with 1x2 dominoes: 36 ways
  assert.strictEqual(countDominoTilings(4, 4), 36);
});

test("countDominoTilings: 3x2 grid", () => {
  assert.strictEqual(countDominoTilings(3, 2), 3);
});

test("countDominoTilings: odd area", () => {
  // 3x3 = 9 cells, cannot tile with dominoes
  assert.strictEqual(countDominoTilings(3, 3), 0);
});

test("countTilingsGeneral: 2x4 with trominos L", () => {
  // Just test it runs without error
  const result = countTilingsGeneral(2, 4);
  assert.ok(result >= 0);
});
