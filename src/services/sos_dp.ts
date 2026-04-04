/**
 * SosDP - Sum over Subsets Dynamic Programming.
 * For each mask, computes aggregate (sum/max/count) over all submasks.
 * Build: O(n * 2^n), Query: O(1) after build.
 * Used in competitive programming for bitmask DP problems.
 */

/** Compute sum over all submasks for each mask in {0..2^n-1} */
export function sosSum(f: number[], n: number): number[] {
  const dp = [...f];
  for (let i = 0; i < n; i++) {
    for (let mask = 0; mask < (1 << n); mask++) {
      if (mask & (1 << i)) {
        dp[mask] += dp[mask ^ (1 << i)];
      }
    }
  }
  return dp;
}

/** Compute max over all submasks for each mask in {0..2^n-1} */
export function sosMax(f: number[], n: number): number[] {
  const dp = [...f];
  for (let i = 0; i < n; i++) {
    for (let mask = 0; mask < (1 << n); mask++) {
      if (mask & (1 << i)) {
        dp[mask] = Math.max(dp[mask], dp[mask ^ (1 << i)]);
      }
    }
  }
  return dp;
}

/** Count submasks with non-zero values for each mask in {0..2^n-1} */
export function countSubsets(f: number[], n: number): number[] {
  const dp = f.map(v => (v !== 0 ? 1 : 0));
  for (let i = 0; i < n; i++) {
    for (let mask = 0; mask < (1 << n); mask++) {
      if (mask & (1 << i)) {
        dp[mask] += dp[mask ^ (1 << i)];
      }
    }
  }
  return dp;
}
