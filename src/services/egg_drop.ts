/**
 * Egg Drop problem: find the minimum number of trials to determine
 * the critical floor with k eggs and n floors.
 * 
 * eggDrop: O(k * n^2) DP.
 * eggDropOptimal: O(k * n * log n) with binary search optimization.
 */

/** Return minimum trials needed with k eggs and n floors. O(k*n^2). */
export function eggDrop(k: number, n: number): number {
  // dp[i][j] = min trials with i eggs and j floors
  const dp: number[][] = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(0));
  // Base cases
  for (let j = 0; j <= n; j++) dp[1][j] = j;
  for (let i = 1; i <= k; i++) { dp[i][0] = 0; dp[i][1] = 1; }

  for (let i = 2; i <= k; i++) {
    for (let j = 2; j <= n; j++) {
      dp[i][j] = Infinity;
      for (let x = 1; x <= j; x++) {
        // Egg breaks: check below (i-1 eggs, x-1 floors)
        // Egg survives: check above (i eggs, j-x floors)
        const worst = 1 + Math.max(dp[i - 1][x - 1], dp[i][j - x]);
        if (worst < dp[i][j]) dp[i][j] = worst;
      }
    }
  }
  return dp[k][n];
}

/** Return minimum trials with binary search optimization. O(k*n*log n). */
export function eggDropOptimal(k: number, n: number): number {
  const dp: number[][] = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(0));
  for (let j = 0; j <= n; j++) dp[1][j] = j;
  for (let i = 1; i <= k; i++) { dp[i][0] = 0; dp[i][1] = 1; }

  for (let i = 2; i <= k; i++) {
    for (let j = 2; j <= n; j++) {
      // Binary search on optimal x
      let lo = 1, hi = j;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (dp[i - 1][mid - 1] < dp[i][j - mid]) lo = mid;
        else hi = mid;
      }
      dp[i][j] = 1 + Math.min(
        Math.max(dp[i - 1][lo - 1], dp[i][j - lo]),
        Math.max(dp[i - 1][hi - 1], dp[i][j - hi])
      );
    }
  }
  return dp[k][n];
}
