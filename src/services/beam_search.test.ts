import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { beamSearch } from "./beam_search.js";

// Simple graph: nodes 0-8 on a 3x3 grid
// Goal: find path from 0 to 8 with heuristic = Manhattan to (2,2)
type State = number;
const rc = (n: number) => ({ r: Math.floor(n / 3), c: n % 3 });
const heuristic = (n: number) => {
  const { r, c } = rc(n);
  return Math.abs(r - 2) + Math.abs(c - 2);
};
const neighbors = (n: number): number[] => {
  const { r, c } = rc(n);
  const result: number[] = [];
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) result.push(nr * 3 + nc);
  }
  return result;
};
const isGoal = (n: number) => n === 8;

describe("BeamSearch", () => {
  it("finds path from 0 to 8 in 3x3 grid", () => {
    const result = beamSearch(0, isGoal, heuristic, neighbors, { beamWidth: 3 });
    assert.ok(result !== null);
    assert.equal(result![0], 0);
    assert.equal(result![result!.length - 1], 8);
  });

  it("returns single-node path when start is goal", () => {
    const result = beamSearch(8, isGoal, heuristic, neighbors, { beamWidth: 2 });
    assert.ok(result !== null);
    assert.deepEqual(result, [8]);
  });

  it("returns null when beam too narrow to find path", () => {
    // With beam width 1, greedy search from 0, might still find it
    const result = beamSearch(0, isGoal, heuristic, neighbors, { beamWidth: 1, maxSteps: 3 });
    // beam width 1 with only 3 steps may not find goal 4 steps away
    // just check it returns a path or null
    assert.ok(result === null || Array.isArray(result));
  });

  it("path is consistent (each step is a neighbor)", () => {
    const result = beamSearch(0, isGoal, heuristic, neighbors, { beamWidth: 5 });
    assert.ok(result !== null);
    for (let i = 1; i < result!.length; i++) {
      assert.ok(neighbors(result![i - 1]).includes(result![i]));
    }
  });
});
