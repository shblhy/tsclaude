/**
 * Stair Climbing - count ways to climb n stairs using allowed step sizes.
 * DP approach O(n * |steps|), memoization version also provided.
 */

export function climbStairsDP(n: number, steps: number[]): number {
  const dp = new Array(n + 1).fill(0);
  dp[0] = 1;
  for (let i = 1; i <= n; i++) {
    for (const s of steps) {
      if (i >= s) dp[i] += dp[i - s];
    }
  }
  return dp[n];
}

export function climbStairsMemo(n: number, steps: number[]): number {
  const cache = new Map<number, number>();
  function helper(remaining: number): number {
    if (remaining === 0) return 1;
    if (remaining < 0) return 0;
    if (cache.has(remaining)) return cache.get(remaining)!;
    let total = 0;
    for (const s of steps) total += helper(remaining - s);
    cache.set(remaining, total);
    return total;
  }
  return helper(n);
}

// Alias matching test import
export const countWaysToClimbStairs = climbStairsDP;
