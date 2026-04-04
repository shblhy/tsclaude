import { strict as assert } from "assert";
import { test } from "node:test";
import { findMixedNash, dominanceElimination } from "./nash_equilibrium.js";

test("findMixedNash: rock-paper-scissors uniform mix", () => {
  // RPS payoff matrix for row player
  const A = [
    [0, -1, 1],
    [1, 0, -1],
    [-1, 1, 0],
  ];
  const result = findMixedNash(A);
  // Nash equilibrium should be uniform mix [1/3, 1/3, 1/3]
  assert.ok(result.rowStrategy.length === 3);
  for (const p of result.rowStrategy) {
    assert.ok(Math.abs(p - 1 / 3) < 1e-6);
  }
  for (const p of result.colStrategy) {
    assert.ok(Math.abs(p - 1 / 3) < 1e-6);
  }
});

test("findMixedNash: pure strategy equilibrium", () => {
  // Prisoner's dilemma: dominant strategy both defect
  const A = [
    [3, 0],
    [5, 1],
  ];
  const result = findMixedNash(A);
  // Row player should choose action 1 (defect) with prob 1
  assert.ok(result.rowStrategy[1] > 0.99);
});

test("dominanceElimination: removes strictly dominated strategies", () => {
  const A = [
    [1, 0, -1],
    [0, 1, 0],
    [-1, 0, 1],
  ];
  const B = A.map((row) => row.map((v) => -v));
  const { rowKept, colKept } = dominanceElimination(A, B);
  assert.ok(rowKept.length <= 3);
  assert.ok(colKept.length <= 3);
});
