import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CoinChangeDP } from "./coin_change_dp.js";

describe("CoinChangeDP", () => {
  it("minimum coins for 11 with [1,5,6,9]", () => {
    const cc = new CoinChangeDP([1, 5, 6, 9]);
    assert.equal(cc.minCoins(11), 2); // 5+6
  });

  it("minimum coins for 0 is 0", () => {
    const cc = new CoinChangeDP([1, 2, 5]);
    assert.equal(cc.minCoins(0), 0);
  });

  it("returns -1 when impossible", () => {
    const cc = new CoinChangeDP([2]);
    assert.equal(cc.minCoins(3), -1);
  });

  it("count ways to make change", () => {
    const cc = new CoinChangeDP([1, 2, 5]);
    assert.equal(cc.countWays(5), 4); // {5},{2+2+1},{2+1+1+1},{1+1+1+1+1}
  });

  it("finds the actual coins used", () => {
    const cc = new CoinChangeDP([1, 5, 6, 9]);
    const coins = cc.findCoins(11);
    assert.ok(coins !== null);
    assert.equal(coins!.reduce((a, b) => a + b, 0), 11);
    assert.equal(coins!.length, 2);
  });
});
