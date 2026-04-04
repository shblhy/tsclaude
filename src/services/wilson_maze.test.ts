import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WilsonMaze } from "./wilson_maze.js";

describe("WilsonMaze", () => {
  it("generates a maze of correct size", () => {
    const maze = new WilsonMaze(4, 4, 42);
    const grid = maze.generate();
    assert.equal(grid.length, 4);
    assert.equal(grid[0].length, 4);
  });

  it("all cells are reachable (spanning tree)", () => {
    const maze = new WilsonMaze(5, 5, 99);
    const grid = maze.generate();
    // BFS from (0,0) should visit all cells
    const visited = Array.from({ length: 5 }, () => new Array(5).fill(false));
    const queue: [number, number][] = [[0, 0]];
    visited[0][0] = true;
    let count = 1;
    const dirs: [number, number, "N" | "S" | "E" | "W"][] = [
      [-1, 0, "N"], [1, 0, "S"], [0, 1, "E"], [0, -1, "W"]
    ];
    while (queue.length > 0) {
      const [r, c] = queue.shift()!;
      for (const [dr, dc, dir] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5 && !visited[nr][nc]) {
          if (grid[r][c].passages.has(dir)) {
            visited[nr][nc] = true;
            count++;
            queue.push([nr, nc]);
          }
        }
      }
    }
    assert.equal(count, 25);
  });

  it("edges count equals cells - 1 (spanning tree property)", () => {
    const maze = new WilsonMaze(4, 4, 7);
    const grid = maze.generate();
    let edges = 0;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (grid[r][c].passages.has("S")) edges++;
        if (grid[r][c].passages.has("E")) edges++;
      }
    }
    assert.equal(edges, 15); // 4*4 - 1 = 15
  });

  it("generates different mazes with different seeds", () => {
    const m1 = new WilsonMaze(4, 4, 1).generate();
    const m2 = new WilsonMaze(4, 4, 2).generate();
    let same = true;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (m1[r][c].passages.size !== m2[r][c].passages.size) { same = false; break; }
      }
    }
    assert.equal(same, false);
  });

  it("1x1 maze has no passages", () => {
    const maze = new WilsonMaze(1, 1, 0);
    const grid = maze.generate();
    assert.equal(grid[0][0].passages.size, 0);
  });

  it("1x3 maze is a simple corridor", () => {
    const maze = new WilsonMaze(1, 3, 0);
    const grid = maze.generate();
    // Should have 2 passages total
    let edges = 0;
    for (let c = 0; c < 3; c++) {
      edges += grid[0][c].passages.size;
    }
    assert.equal(edges, 4); // each passage counted twice (E and W)
  });
});
