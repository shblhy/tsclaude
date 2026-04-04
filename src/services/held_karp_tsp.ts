/**
 * Held-Karp algorithm for exact TSP using bitmask DP.
 * O(n^2 * 2^n) time, O(n * 2^n) space. Practical for n <= 20.
 * Returns minimum tour cost and the tour starting and ending at city 0.
 */
export interface TSPResult {
  cost: number;
  tour: number[];
}

export function heldKarpTSP(dist: number[][]): TSPResult {
  const n = dist.length;
  if (n === 1) return { cost: 0, tour: [0, 0] };
  if (n === 2) return { cost: dist[0][1] + dist[1][0], tour: [0, 1, 0] };

  const FULL = (1 << n) - 1;
  const INF = 1e15;

  // dp[mask][i] = min cost to visit all cities in mask ending at city i
  const dp: number[][] = Array.from({ length: 1 << n }, () => new Array(n).fill(INF));
  const parent: number[][] = Array.from({ length: 1 << n }, () => new Array(n).fill(-1));

  dp[1][0] = 0; // start at city 0

  for (let mask = 1; mask < (1 << n); mask++) {
    if (!(mask & 1)) continue; // must include city 0
    for (let u = 0; u < n; u++) {
      if (!(mask & (1 << u))) continue;
      if (dp[mask][u] === INF) continue;
      for (let v = 0; v < n; v++) {
        if (mask & (1 << v)) continue;
        const newMask = mask | (1 << v);
        const newCost = dp[mask][u] + dist[u][v];
        if (newCost < dp[newMask][v]) {
          dp[newMask][v] = newCost;
          parent[newMask][v] = u;
        }
      }
    }
  }

  // Find best last city before returning to 0
  let bestCost = INF, lastCity = -1;
  for (let u = 1; u < n; u++) {
    const cost = dp[FULL][u] + dist[u][0];
    if (cost < bestCost) { bestCost = cost; lastCity = u; }
  }

  // Reconstruct tour
  const tour: number[] = [0];
  let mask = FULL, cur = lastCity;
  const inner: number[] = [];
  while (cur !== 0) {
    inner.push(cur);
    const prev = parent[mask][cur];
    mask ^= (1 << cur);
    cur = prev;
  }
  inner.reverse();
  tour.push(...inner, 0);

  return { cost: bestCost, tour };
}
