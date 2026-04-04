/**
 * Jonker-Volgenant Algorithm for the Linear Assignment Problem
 * Solves: min sum_i cost[i][assignment[i]] s.t. assignment is a permutation
 * Time complexity: O(n^3) in worst case, but with SSSP it's O(n^2) practically.
 *
 * This is an augmenting path-based algorithm with Dijkstra-like shortest path
 * augmentation, equivalent to the Jonker-Volgenant-Castanon (JVC) algorithm.
 */

interface AssignmentResult {
  assignment: number[]; // assignment[i] = column assigned to row i
  totalCost: number;
}

export function jonkerVolgenant(cost: number[][]): AssignmentResult {
  const n = cost.length;
  const INF = 1e18;

  // u[i] = dual variable for row i, v[j] = dual variable for col j
  const u = new Array(n + 1).fill(0);
  const v = new Array(n + 1).fill(0);

  // p[j] = row assigned to column j (0 = unassigned, 1-indexed rows)
  const p = new Array(n + 1).fill(0);
  // way[j] = which column j was reached from in shortest path tree
  const way = new Array(n + 1).fill(0);

  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minDist = new Array(n + 1).fill(INF);
    const used = new Array(n + 1).fill(false);

    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = INF;
      let j1 = -1;

      for (let j = 1; j <= n; j++) {
        if (!used[j]) {
          const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
          if (cur < minDist[j]) {
            minDist[j] = cur;
            way[j] = j0;
          }
          if (minDist[j] < delta) {
            delta = minDist[j];
            j1 = j;
          }
        }
      }

      // Update dual variables
      for (let j = 0; j <= n; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else {
          minDist[j] -= delta;
        }
      }

      j0 = j1!;
    } while (p[j0] !== 0);

    // Augment along the path
    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0 !== 0);
  }

  // Extract assignment (1-indexed to 0-indexed)
  const assignment = new Array(n).fill(0);
  for (let j = 1; j <= n; j++) {
    if (p[j] !== 0) {
      assignment[p[j] - 1] = j - 1;
    }
  }

  let totalCost = 0;
  for (let i = 0; i < n; i++) {
    totalCost += cost[i][assignment[i]];
  }

  return { assignment, totalCost };
}
