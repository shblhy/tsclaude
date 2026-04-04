import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { idaStar } from "./ida_star_search.js";

describe("IDAStarSearch", () => {
  it("finds path in simple grid", () => {
    // 3x3 grid, find path from (0,0) to (2,2)
    const goal: [number, number] = [2, 2];
    const heuristic = (s: [number, number]) =>
      Math.abs(s[0] - goal[0]) + Math.abs(s[1] - goal[1]);
    const successors = (s: [number, number]) => {
      const moves: [[number, number], number][] = [];
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nr = s[0] + dr, nc = s[1] + dc;
        if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
          moves.push([[nr, nc], 1]);
        }
      }
      return moves;
    };
    const isGoal = (s: [number, number]) => s[0] === goal[0] && s[1] === goal[1];
    const result = idaStar<[number, number]>([0, 0], isGoal, heuristic, successors);
    assert.notEqual(result, null);
    assert.equal(result!.cost, 4); // Manhattan distance
  });

  it("returns null when no solution", () => {
    // Blocked grid - goal unreachable
    const isGoal = (s: number) => s === 5;
    const heuristic = (s: number) => Math.abs(s - 5);
    const successors = (s: number): [number, number][] => {
      // Only allow moves to lower numbers (stuck)
      if (s > 0) return [[s - 1, 1]];
      return [];
    };
    const result = idaStar<number>(3, isGoal, heuristic, successors, 100);
    assert.equal(result, null);
  });

  it("finds optimal path length", () => {
    // Linear graph 0-1-2-3-4-5, find 0->5
    const isGoal = (s: number) => s === 5;
    const heuristic = (s: number) => 5 - s;
    const successors = (s: number): [number, number][] => {
      const moves: [number, number][] = [];
      if (s < 5) moves.push([s + 1, 1]);
      if (s > 0) moves.push([s - 1, 1]);
      return moves;
    };
    const result = idaStar<number>(0, isGoal, heuristic, successors);
    assert.notEqual(result, null);
    assert.equal(result!.cost, 5);
    assert.equal(result!.path.length, 6);
  });

  it("already at goal", () => {
    const isGoal = (s: number) => s === 0;
    const heuristic = (_: number) => 0;
    const successors = (_: number): [number, number][] => [];
    const result = idaStar<number>(0, isGoal, heuristic, successors);
    assert.notEqual(result, null);
    assert.equal(result!.cost, 0);
  });
});
