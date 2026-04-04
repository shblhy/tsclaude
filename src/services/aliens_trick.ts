/**
 * Aliens Trick / Lambda Optimization (WQS Binary Search on k-segment DP)
 *
 * Problem: Given an array of n elements, partition into exactly k contiguous
 * segments to minimize the total cost. The "aliens trick" (from IOI 2016 problem
 * "Aliens") reduces this to binary searching on a penalty lambda, solving an
 * unconstrained problem for each lambda value.
 *
 * Key insight: If f(k) is the optimal cost for k segments, and f is convex,
 * then for a given lambda, the penalty DP:
 *   dp[i] = min over all j<i of (dp[j] + cost(j+1, i) + lambda)
 * gives the optimal solution for some k. Binary search on lambda to find k.
 *
 * Time: O(n log(C) * T_dp) where C is cost range, T_dp is time per DP.
 * For concave Hull Trick dp: O(n log n log C).
 */

/**
 * Inner DP with penalty lambda: solve unconstrained k-segment problem.
 * Returns [minCost, segmentCount] for the optimal solution under penalty lambda.
 *
 * dp[i] = min_{j < i} (dp[j] + cost(j, i-1) + lambda)
 * dp[0] = 0, count[0] = 0
 */
function penaltyDP(
  n: number,
  cost: (l: number, r: number) => number,
  lambda: number
): [number, number] {
  // dp[i] = optimal cost for first i elements
  // cnt[i] = number of segments used
  const dp = new Array(n + 1).fill(Infinity);
  const cnt = new Array(n + 1).fill(0);
  dp[0] = 0;

  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < i; j++) {
      const val = dp[j] + cost(j, i - 1) + lambda;
      if (val < dp[i] || (val === dp[i] && cnt[j] + 1 > cnt[i])) {
        dp[i] = val;
        cnt[i] = cnt[j] + 1;
      }
    }
  }

  return [dp[n], cnt[n]];
}

/**
 * Aliens trick: binary search on lambda to find k-segment partition.
 *
 * @param n - Number of elements
 * @param k - Required number of segments
 * @param cost - cost(l, r) = cost of segment from index l to r (0-indexed)
 * @returns Optimal total cost for exactly k segments
 */
export function aliensKSegments(
  n: number,
  k: number,
  cost: (l: number, r: number) => number
): number {
  if (k >= n) {
    // Each element is its own segment
    let total = 0;
    for (let i = 0; i < n; i++) total += cost(i, i);
    return total;
  }
  if (k === 1) {
    return cost(0, n - 1);
  }

  // Binary search on lambda
  // When lambda is large, fewer segments used; when lambda is small, more segments
  let lo = -1e15;
  let hi = 1e15;

  for (let iter = 0; iter < 200; iter++) {
    const mid = (lo + hi) / 2;
    const [, segs] = penaltyDP(n, cost, mid);
    if (segs > k) lo = mid;
    else hi = mid;
  }

  const lambda = (lo + hi) / 2;
  const [totalWithPenalty, segs] = penaltyDP(n, cost, lambda);
  void segs;

  // Remove the penalty contribution: actual cost = totalWithPenalty - k * lambda
  return Math.round(totalWithPenalty - k * lambda);
}

/**
 * Alias for clarity: aliensDP = solve k-segment partition with aliens trick.
 */
export const aliensDP = aliensKSegments;
