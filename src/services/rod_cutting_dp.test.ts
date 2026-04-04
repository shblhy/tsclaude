import { strict as assert } from "assert";
import { test } from "node:test";
import { RodCuttingDP } from "./rod_cutting_dp";

test("RodCuttingDP basic", () => {
  // Prices: length 1=1, 2=5, 3=8, 4=9
  const rc = new RodCuttingDP([0, 1, 5, 8, 9]);
  // Rod of length 4: best = cut into 2+2 => 5+5=10
  assert.equal(rc.maxRevenue(4), 10);
});

test("RodCuttingDP no cutting", () => {
  const rc = new RodCuttingDP([0, 1, 5, 8, 9, 10, 17, 17, 20]);
  // Length 6: 17 (no cut), or 2*8.5? => 17 wins
  assert.equal(rc.maxRevenue(6), 17);
});

test("RodCuttingDP all cuts equal 1", () => {
  const rc = new RodCuttingDP([0, 3, 5, 8, 9, 10, 17, 17, 20]);
  assert.equal(rc.maxRevenue(8), 24); // 8 pieces of length 1 = 8*3=24
});

test("RodCuttingDP length 0", () => {
  const rc = new RodCuttingDP([0, 1, 5, 8]);
  assert.equal(rc.maxRevenue(0), 0);
});

test("RodCuttingDP length 1", () => {
  const rc = new RodCuttingDP([0, 7]);
  assert.equal(rc.maxRevenue(1), 7);
});

test("RodCuttingDP getCuts returns decomposition", () => {
  const rc = new RodCuttingDP([0, 1, 5, 8, 9]);
  const cuts = rc.getCuts(4);
  // Should use cuts that sum to 10 (two pieces of 2)
  const totalRevenue = cuts.reduce((sum, len) => {
    return sum + [0, 1, 5, 8, 9][len];
  }, 0);
  assert.equal(totalRevenue, 10);
});
