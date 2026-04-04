/**
 * WQS Binary Search (also known as the Aliens Trick / Lambda Optimization).
 * Used to solve problems of the form: "Optimal DP with exactly k operations"
 * when the DP satisfies the concave/convex envelope condition.
 *
 * Key idea: Add a penalty lambda to each operation. Binary search on lambda
 * to find the value that results in exactly k operations.
 *
 * Time: O(f(n) * log(maxVal)) where f(n) is the cost of computing dp(lambda).
 */

export interface WqsResult {
  /** Optimal value when exactly k operations are forced. */
  value: number;
  /** The lambda that achieves this count. */
  lambda: number;
}

/**
 * WQS binary search to find optimal value with exactly k operations.
 * @param loLambda Lower bound for lambda search
 * @param hiLambda Upper bound for lambda search
 * @param k Target number of operations
 * @param dp Function: given penalty lambda, returns {value, count} where
 *           value = optimal dp value with lambda penalty per operation,
 *           count = number of operations used at optimal
 * @returns Optimal value when exactly k operations are used
 */
export function wqsBinarySearch(
  loLambda: number,
  hiLambda: number,
  k: number,
  dp: (lambda: number) => { value: number; count: number }
): number {
  let lo = loLambda;
  let hi = hiLambda;
  const EPS = 1e-9;

  let bestValue = 0;

  // Binary search: find lambda such that dp(lambda).count == k
  for (let iter = 0; iter < 200 && hi - lo > EPS; iter++) {
    const mid = (lo + hi) / 2;
    const { value, count } = dp(mid);

    if (count >= k) {
      bestValue = value;
      lo = mid;
    } else {
      hi = mid;
    }
  }

  // Final evaluation
  const { value } = dp((lo + hi) / 2);
  return Math.round(value * 1e6) / 1e6; // round to avoid floating-point artifacts
}

/**
 * Integer version of WQS binary search for problems with integer penalties.
 */
export function wqsBinarySearchInt(
  loLambda: number,
  hiLambda: number,
  k: number,
  dp: (lambda: number) => { value: number; count: number }
): number {
  let lo = loLambda;
  let hi = hiLambda;
  let bestValue = 0;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const { value, count } = dp(mid);

    if (count >= k) {
      bestValue = value;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  return bestValue;
}
