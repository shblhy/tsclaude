import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BurstBalloons } from "./burst_balloons.js";

describe("BurstBalloons", () => {
  it("classic example [3,1,5,8] = 167", () => {
    const bb = new BurstBalloons();
    assert.equal(bb.maxCoins([3, 1, 5, 8]), 167);
  });

  it("single balloon", () => {
    const bb = new BurstBalloons();
    assert.equal(bb.maxCoins([5]), 5);
  });

  it("two balloons [3,5]", () => {
    const bb = new BurstBalloons();
    // burst 3: 1*3*5=15, then burst 5: 1*5*1=5, total=20
    // burst 5: 3*5*1=15, then burst 3: 1*3*1=3, total=18
    assert.equal(bb.maxCoins([3, 5]), 20);
  });

  it("empty array returns 0", () => {
    const bb = new BurstBalloons();
    assert.equal(bb.maxCoins([]), 0);
  });

  it("all same value [2,2,2]", () => {
    const bb = new BurstBalloons();
    // optimal order for [2,2,2]
    const result = bb.maxCoins([2, 2, 2]);
    assert.ok(result > 0);
  });
});
