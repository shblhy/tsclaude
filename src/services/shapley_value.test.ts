import { strict as assert } from "assert";
import { test } from "node:test";
import { computeShapley, computeShapleyMC } from "./shapley_value.js";

test("computeShapley: 3-player majority game", () => {
  // Majority game: coalition wins if has >= 2 players
  const v = (S: number[]) => S.length >= 2 ? 1 : 0;
  const shapley = computeShapley(3, v);
  // By symmetry, each player gets 1/3
  for (const val of shapley) {
    assert.ok(Math.abs(val - 1 / 3) < 1e-9);
  }
});

test("computeShapley: unanimity game", () => {
  // Only full coalition {0,1,2} wins
  const v = (S: number[]) => S.length === 3 ? 1 : 0;
  const shapley = computeShapley(3, v);
  // Each player gets 1/3
  for (const val of shapley) {
    assert.ok(Math.abs(val - 1 / 3) < 1e-9);
  }
});

test("computeShapley: dummy player gets 0", () => {
  // Player 2 is dummy: v(S+2) = v(S) for all S
  const v = (S: number[]) => S.includes(0) ? 1 : 0;
  const shapley = computeShapley(3, v);
  assert.ok(Math.abs(shapley[2]) < 1e-9); // dummy
  assert.ok(Math.abs(shapley[0] - 1) < 1e-9); // sole contributor
});

test("computeShapleyMC: approximates exact shapley", () => {
  const v = (S: number[]) => S.length >= 2 ? 1 : 0;
  const approx = computeShapleyMC(3, v, 5000);
  for (const val of approx) {
    assert.ok(Math.abs(val - 1 / 3) < 0.05);
  }
});
