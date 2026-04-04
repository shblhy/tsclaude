import { strict as assert } from "node:assert";
import { test } from "node:test";
import { RegretMinimizer, ExternalRegretMinimizer } from "./regret_minimization.js";

test("RegretMinimizer: uniform strategy after no regrets", () => {
  const rm = new RegretMinimizer(3);
  const strategy = rm.getStrategy();
  assert.equal(strategy.length, 3);
  for (const p of strategy) {
    assert.ok(Math.abs(p - 1 / 3) < 1e-9);
  }
});

test("RegretMinimizer: updates and converges toward best action", () => {
  const rm = new RegretMinimizer(3);
  // Action 1 always gets +1 utility, others 0
  for (let t = 0; t < 100; t++) {
    const strategy = rm.getStrategy();
    const utilities = [0, 1, 0];
    rm.update(utilities);
  }
  const strategy = rm.getAverageStrategy();
  // Action 1 should have highest weight
  assert.ok(strategy[1] > strategy[0]);
  assert.ok(strategy[1] > strategy[2]);
});

test("ExternalRegretMinimizer: no-regret property", () => {
  const erm = new ExternalRegretMinimizer(2);
  // Simulate 200 iterations
  for (let t = 0; t < 200; t++) {
    const s = erm.getStrategy();
    // Loss vector
    const losses = [Math.random(), Math.random()];
    erm.observeLoss(losses);
  }
  // Average regret should be low
  const avgRegret = erm.getAverageRegret();
  assert.ok(avgRegret < 0.5);
});
