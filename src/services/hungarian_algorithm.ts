/**
 * HungarianAlgorithm - 匈牙利算法
 * - 解决最小代价二分图匹配问题
 * - O(n^3) 时间复杂度
 */

interface AssignmentResult {
  totalCost: number;
  assignment: number[]; // assignment[i] = job assigned to worker i
}

export class HungarianAlgorithm {
  private cost: number[][];
  private n: number;

  constructor(cost: number[][]) {
    this.n = cost.length;
    // Pad to square matrix
    const size = Math.max(...cost.map(r => r.length), this.n);
    this.n = size;
    this.cost = Array.from({ length: size }, (_, i) =>
      Array.from({ length: size }, (_, j) => cost[i]?.[j] ?? 0)
    );
  }

  solve(): AssignmentResult {
    const n = this.n;
    const u = new Array(n + 1).fill(0);
    const v = new Array(n + 1).fill(0);
    const p = new Array(n + 1).fill(0);  // p[j] = row matched to col j
    const way = new Array(n + 1).fill(0);

    for (let i = 1; i <= n; i++) {
      p[0] = i;
      let j0 = 0;
      const minVal = new Array(n + 1).fill(Infinity);
      const used = new Array(n + 1).fill(false);

      do {
        used[j0] = true;
        const i0 = p[j0];
        let delta = Infinity;
        let j1 = -1;

        for (let j = 1; j <= n; j++) {
          if (!used[j]) {
            const cur = this.cost[i0 - 1][j - 1] - u[i0] - v[j];
            if (cur < minVal[j]) {
              minVal[j] = cur;
              way[j] = j0;
            }
            if (minVal[j] < delta) {
              delta = minVal[j];
              j1 = j;
            }
          }
        }

        for (let j = 0; j <= n; j++) {
          if (used[j]) {
            u[p[j]] += delta;
            v[j] -= delta;
          } else {
            minVal[j] -= delta;
          }
        }

        j0 = j1;
      } while (p[j0] !== 0);

      do {
        const j1 = way[j0];
        p[j0] = p[j1];
        j0 = j1;
      } while (j0);
    }

    // Build assignment: for each row, find its column
    const assignment = new Array(n).fill(-1);
    for (let j = 1; j <= n; j++) {
      if (p[j] !== 0) assignment[p[j] - 1] = j - 1;
    }

    let totalCost = 0;
    for (let i = 0; i < n; i++) {
      totalCost += this.cost[i][assignment[i]];
    }

    return { totalCost, assignment };
  }
}
