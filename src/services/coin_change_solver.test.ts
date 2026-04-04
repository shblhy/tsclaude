import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { minCoins, coinWays } from "./coin_change_solver.js";

describe("minCoins", () => {
  it("finds minimum coins", () => {
    assert.equal(minCoins([1, 5, 10, 25], 30), 2);
  });

  it("returns -1 when impossible", () => {
    assert.equal(minCoins([2], 3), -1);
  });

  it("amount zero requires zero coins", () => {
    assert.equal(minCoins([1, 5, 10], 0), 0);
  });

  it("single coin equals amount", () => {
    assert.equal(minCoins([7], 7), 1);
  });

  it("complex case", () => {
    assert.equal(minCoins([1, 2, 5], 11), 3);
  });
});

describe("coinWays", () => {
  it("counts number of ways", () => {
    assert.equal(coinWays([1, 2, 5], 5), 4);
  });

  it("single way for exact coin", () => {
    assert.equal(coinWays([5], 5), 1);
  });

  it("zero ways when impossible", () => {
    assert.equal(coinWays([2], 3), 0);
  });

  it("one way for amount zero", () => {
    assert.equal(coinWays([1, 2, 5], 0), 1);
  });
});
