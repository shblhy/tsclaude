import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MCTS } from "./mcts.js";

// Simple deterministic game: state is a number 0-7 (3-bit binary tree)
// Terminal states are 4-7, values: 4->0, 5->1, 6->1, 7->0
// Children of s: 2*s and 2*s+1
const isTerminal = (s: number) => s >= 4;
const getChildren = (s: number): number[] => isTerminal(s) ? [] : [2 * s, 2 * s + 1];
const simulate = (s: number): number => {
  let cur = s;
  while (!isTerminal(cur)) {
    const kids = getChildren(cur);
    cur = kids[Math.floor(Math.random() * kids.length)];
  }
  return cur === 5 || cur === 6 ? 1 : 0;
};

describe("MCTS", () => {
  it("returns one of the valid children", () => {
    const mcts = new MCTS({ isTerminal, getChildren, simulate, iterations: 200 });
    const best = mcts.search(1);
    assert.ok(best === 2 || best === 3, `Expected 2 or 3, got ${best}`);
  });

  it("prefers better child with enough iterations", () => {
    // From state 2: children are 4 (value 0) and 5 (value 1) -> should pick 5
    const mcts = new MCTS({ isTerminal, getChildren, simulate, iterations: 500 });
    const best = mcts.search(2);
    assert.equal(best, 5);
  });

  it("returns null for terminal node", () => {
    const mcts = new MCTS({ isTerminal, getChildren, simulate, iterations: 100 });
    assert.equal(mcts.search(5), null);
  });
});
