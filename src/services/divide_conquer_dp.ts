/** Divide-and-conquer DP optimisation.
 *  Applicable when cost function satisfies the quadrangle inequality (opt is monotone).
 *  Reduces O(kn^2) DP to O(kn log n).
 *
 *  divideConquerDP(n, k, w): solve dp[k][n] where
 *    dp[t][j] = min over 0<=m<j of (dp[t-1][m] + w(m, j))
 */
export function divideConquerDP(
  n: number,
  k: number,
  w: (i: number, j: number) => number
): number {
  // dp[j] = min cost for current layer
  let dp = new Array(n + 1).fill(Infinity);
  dp[0] = 0;

  for (let t = 1; t <= k; t++) {
    const ndp = new Array(n + 1).fill(Infinity);
    solve(0, n, 0, n - 1, dp, ndp, w);
    dp = ndp;
  }

  return dp[n];
}

function solve(
  lo: number,
  hi: number,
  optLo: number,
  optHi: number,
  prev: number[],
  curr: number[],
  w: (i: number, j: number) => number
): void {
  if (lo > hi) return;
  const mid = (lo + hi) >> 1;
  let best = Infinity;
  let optMid = optLo;

  for (let m = optLo; m <= Math.min(mid - 1, optHi); m++) {
    const cost = prev[m] + w(m, mid);
    if (cost < best) {
      best = cost;
      optMid = m;
    }
  }
  curr[mid] = best;

  solve(lo, mid - 1, optLo, optMid, prev, curr, w);
  solve(mid + 1, hi, optMid, optHi, prev, curr, w);
}

/** Example: partition arr into k groups, cost = sum of (group sum)^2. */
export function costPartition1D(arr: number[], k: number): number {
  const n = arr.length;
  const prefix = [0, ...arr];
  for (let i = 1; i <= n; i++) prefix[i] += prefix[i - 1];

  const w = (i: number, j: number) => {
    const s = prefix[j] - prefix[i];
    return s * s;
  };

  return divideConquerDP(n, k, w);
}
