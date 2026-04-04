/**
 * Wilson's Algorithm for uniform spanning tree maze generation.
 * Uses loop-erased random walks to generate a perfectly uniform random spanning tree.
 * Every possible spanning tree of the grid graph is equally likely.
 * Time: O(n^2) expected for n cells  Space: O(n)
 */

export type Direction = "N" | "S" | "E" | "W";

export interface Cell {
  row: number;
  col: number;
  passages: Set<Direction>;
}

const OPPOSITE: Record<Direction, Direction> = { N: "S", S: "N", E: "W", W: "E" };
const DELTA: Record<Direction, [number, number]> = {
  N: [-1, 0], S: [1, 0], E: [0, 1], W: [0, -1],
};
const DIRS: Direction[] = ["N", "S", "E", "W"];

export class WilsonMaze {
  private rows: number;
  private cols: number;
  private rng: () => number;

  constructor(rows: number, cols: number, seed = 0) {
    this.rows = rows;
    this.cols = cols;
    // Simple seeded LCG random
    let s = seed;
    this.rng = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 0x100000000;
    };
  }

  generate(): Cell[][] {
    const grid: Cell[][] = Array.from({ length: this.rows }, (_, r) =>
      Array.from({ length: this.cols }, (_, c) => ({
        row: r, col: c, passages: new Set<Direction>(),
      }))
    );

    if (this.rows === 1 && this.cols === 1) return grid;

    const inTree = Array.from({ length: this.rows }, () =>
      new Array(this.cols).fill(false)
    );

    // Start with a random cell in the tree
    const startR = Math.floor(this.rng() * this.rows);
    const startC = Math.floor(this.rng() * this.cols);
    inTree[startR][startC] = true;
    let treeSize = 1;
    const total = this.rows * this.cols;

    // Find cells not in tree
    const remaining = new Set<number>();
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!(r === startR && c === startC)) {
          remaining.add(r * this.cols + c);
        }
      }
    }

    while (treeSize < total) {
      // Pick a random cell not in tree to start walk
      const remArr = [...remaining];
      const startIdx = remArr[Math.floor(this.rng() * remArr.length)];
      let wr = Math.floor(startIdx / this.cols);
      let wc = startIdx % this.cols;

      // Loop-erased random walk
      const path: Array<[number, number]> = [];
      const pathMap = new Map<number, number>(); // cell -> index in path
      path.push([wr, wc]);
      pathMap.set(wr * this.cols + wc, 0);

      while (!inTree[wr][wc]) {
        const dir = DIRS[Math.floor(this.rng() * 4)];
        const [dr, dc] = DELTA[dir];
        const nr = wr + dr;
        const nc = wc + dc;

        if (nr < 0 || nr >= this.rows || nc < 0 || nc >= this.cols) continue;

        const nKey = nr * this.cols + nc;
        if (pathMap.has(nKey)) {
          // Erase loop
          const loopStart = pathMap.get(nKey)!;
          for (let i = loopStart + 1; i < path.length; i++) {
            pathMap.delete(path[i][0] * this.cols + path[i][1]);
          }
          path.length = loopStart + 1;
        } else {
          path.push([nr, nc]);
          pathMap.set(nKey, path.length - 1);
        }
        wr = nr;
        wc = nc;
      }

      // Carve path into tree
      for (let i = 0; i < path.length - 1; i++) {
        const [r1, c1] = path[i];
        const [r2, c2] = path[i + 1];
        const dir = getDir(r1, c1, r2, c2);
        grid[r1][c1].passages.add(dir);
        grid[r2][c2].passages.add(OPPOSITE[dir]);
        inTree[r1][c1] = true;
        remaining.delete(r1 * this.cols + c1);
        treeSize++;
      }
      inTree[wr][wc] = true;
      remaining.delete(wr * this.cols + wc);
    }

    return grid;
  }
}

function getDir(r1: number, c1: number, r2: number, c2: number): Direction {
  if (r2 < r1) return "N";
  if (r2 > r1) return "S";
  if (c2 > c1) return "E";
  return "W";
}
