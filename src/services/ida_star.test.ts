import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { idaStar } from "./ida_star.js";

// Grid graph: 4x4, find shortest path from (0,0) to (3,3)
// State: [row, col], heuristic: Manhattan distance
type State = [number, number];
const key = (s: State) => `${s[0]},${s[1]}`;
const goal: State = [3, 3];
const heuristic = (s: State) => Math.abs(s[0] - goal[0]) + Math.abs(s[1] - goal[1]);
const neighbors = (s: State): Array<{ state: State; cost: number }> => {
  const [r, c] = s;
  const result: Array<{ state: State; cost: number }> = [];
  for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4)
      result.push({ state: [nr, nc], cost: 1 });
  }
  return result;
};
const isGoal = (s: State) => s[0] === goal[0] && s[1] === goal[1];

describe("IDA*", () => {
  it("finds shortest path in 4x4 grid", () => {
    const result = idaStar<State>([0, 0], isGoal, heuristic, neighbors, key);
    assert.ok(result !== null);
    assert.equal(result!.cost, 6); // Manhattan distance (0,0)->(3,3)
  });

  it("returns null when no path exists", () => {
    const blocked = (s: State) => false; // no neighbors
    const result = idaStar<State>([0, 0], isGoal, heuristic, () => [], key);
    assert.equal(result, null);
  });

  it("returns zero cost for start = goal", () => {
    const result = idaStar<State>([3, 3], isGoal, heuristic, neighbors, key);
    assert.ok(result !== null);
    assert.equal(result!.cost, 0);
    assert.deepEqual(result!.path, [[3, 3]]);
  });

  it("finds path of correct length", () => {
    const result = idaStar<State>([0, 0], isGoal, heuristic, neighbors, key);
    assert.ok(result !== null);
    assert.equal(result!.path.length, 7); // 7 nodes including start and end
  });
});
