import { strict as assert } from "node:assert";
import { test } from "node:test";
import { deferredAcceptance, isStableMatching } from "./deferred_acceptance.js";

test("deferredAcceptance: simple 3x3 matching", () => {
  // Proposer preferences (row = proposer, col = preference rank)
  const proposerPrefs = [
    [0, 1, 2],
    [1, 0, 2],
    [0, 1, 2],
  ];
  // Acceptor preferences
  const acceptorPrefs = [
    [1, 0, 2],
    [0, 1, 2],
    [0, 1, 2],
  ];
  const matching = deferredAcceptance(proposerPrefs, acceptorPrefs);
  assert.equal(matching.length, 3);
  // All proposers matched
  assert.ok(matching.every((m) => m >= 0));
});

test("deferredAcceptance: produces stable matching", () => {
  const proposerPrefs = [
    [0, 1, 2],
    [1, 0, 2],
    [0, 2, 1],
  ];
  const acceptorPrefs = [
    [1, 2, 0],
    [2, 0, 1],
    [0, 1, 2],
  ];
  const matching = deferredAcceptance(proposerPrefs, acceptorPrefs);
  assert.ok(isStableMatching(matching, proposerPrefs, acceptorPrefs));
});

test("deferredAcceptance: 1x1 trivial", () => {
  const matching = deferredAcceptance([[0]], [[0]]);
  assert.deepEqual(matching, [0]);
});

test("isStableMatching: detects unstable matching", () => {
  const proposerPrefs = [[0, 1], [0, 1]];
  const acceptorPrefs = [[0, 1], [0, 1]];
  // Unstable: proposer 0 matched to acceptor 1, proposer 1 matched to acceptor 0
  // But both prefer 0 -> blocking pair exists
  const unstable = [1, 0];
  assert.equal(isStableMatching(unstable, proposerPrefs, acceptorPrefs), false);
});
