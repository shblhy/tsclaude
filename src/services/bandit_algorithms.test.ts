import { strict as assert } from "assert";
import { test } from "node:test";
import { UCB1Bandit, ThompsonSamplingBandit, EpsilonGreedyBandit } from "./bandit_algorithms.js";

test("UCB1Bandit: selects each arm at least once", () => {
  const bandit = new UCB1Bandit(3);
  const selected = new Set<number>();
  for (let t = 0; t < 10; t++) {
    const arm = bandit.select();
    selected.add(arm);
    bandit.update(arm, Math.random());
  }
  assert.equal(selected.size, 3);
});

test("UCB1Bandit: converges to best arm", () => {
  const bandit = new UCB1Bandit(3);
  const means = [0.1, 0.9, 0.3];
  const counts = [0, 0, 0];
  for (let t = 0; t < 300; t++) {
    const arm = bandit.select();
    counts[arm]++;
    bandit.update(arm, Math.random() < means[arm] ? 1 : 0);
  }
  // Arm 1 should be selected most often
  assert.ok(counts[1] > counts[0]);
  assert.ok(counts[1] > counts[2]);
});

test("ThompsonSamplingBandit: selects arms and updates beliefs", () => {
  const bandit = new ThompsonSamplingBandit(3);
  for (let t = 0; t < 20; t++) {
    const arm = bandit.select();
    assert.ok(arm >= 0 && arm < 3);
    bandit.update(arm, Math.random() < 0.7 ? 1 : 0);
  }
  const stats = bandit.getStats();
  assert.equal(stats.length, 3);
  assert.ok(stats.every((s) => s.alpha + s.beta > 1));
});

test("EpsilonGreedyBandit: explores and exploits", () => {
  const bandit = new EpsilonGreedyBandit(3, 0.1);
  for (let t = 0; t < 100; t++) {
    const arm = bandit.select();
    bandit.update(arm, arm === 1 ? 1 : 0);
  }
  // Should have selected arm 1 most often
  const counts = bandit.getCounts();
  assert.ok(counts[1] > counts[0]);
});
