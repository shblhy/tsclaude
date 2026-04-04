import { strict as assert } from "assert";
import { test } from "node:test";
import { StableMarriage } from "./stable_marriage";

test("StableMarriage basic 2x2", () => {
  // Two proposers, two receivers
  // Proposer 0: prefers receiver 0, then 1
  // Proposer 1: prefers receiver 0, then 1
  // Receiver 0: prefers proposer 1, then 0
  // Receiver 1: prefers proposer 0, then 1
  const sm = new StableMarriage(
    [[0, 1], [0, 1]],
    [[1, 0], [0, 1]]
  );
  const matching = sm.solve();
  // Proposer 0 gets receiver 1, proposer 1 gets receiver 0
  assert.equal(matching[0], 1);
  assert.equal(matching[1], 0);
});

test("StableMarriage 3x3", () => {
  const proposerPrefs = [
    [0, 1, 2],
    [1, 0, 2],
    [0, 1, 2],
  ];
  const receiverPrefs = [
    [1, 0, 2],
    [0, 1, 2],
    [0, 1, 2],
  ];
  const sm = new StableMarriage(proposerPrefs, receiverPrefs);
  const matching = sm.solve();
  // Verify it's a valid matching (bijection)
  const usedReceivers = new Set(matching);
  assert.equal(usedReceivers.size, 3);
});

test("StableMarriage is stable", () => {
  const proposerPrefs = [
    [0, 1, 2],
    [1, 0, 2],
    [0, 2, 1],
  ];
  const receiverPrefs = [
    [2, 0, 1],
    [0, 2, 1],
    [1, 0, 2],
  ];
  const sm = new StableMarriage(proposerPrefs, receiverPrefs);
  const matching = sm.solve();
  assert.equal(sm.isStable(matching), true);
});

test("StableMarriage unstable matching detected", () => {
  const proposerPrefs = [[0, 1], [0, 1]];
  const receiverPrefs = [[1, 0], [0, 1]];
  const sm = new StableMarriage(proposerPrefs, receiverPrefs);
  // Provide an unstable matching
  assert.equal(sm.isStable([0, 1]), false);
});

test("StableMarriage 1x1", () => {
  const sm = new StableMarriage([[0]], [[0]]);
  const matching = sm.solve();
  assert.equal(matching[0], 0);
});
