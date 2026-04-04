/**
 * Parametric Search / Binary Search on Answer
 *
 * A technique to solve optimization problems by binary searching
 * on the answer value and using a decision function to check feasibility.
 *
 * Examples: minimize maximum, maximize minimum, fractional programming
 */

/**
 * Binary search on integer answer in [lo, hi].
 * Returns the smallest value x in [lo, hi] such that feasible(x) is true.
 * Assumes feasible is monotone: false...false...true...true
 * Returns lo-1 if no feasible value found.
 */
export function binarySearchMin(
  lo: number,
  hi: number,
  feasible: (mid: number) => boolean
): number {
  let result = lo - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (feasible(mid)) {
      result = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return result;
}

/**
 * Binary search on integer answer in [lo, hi].
 * Returns the largest value x in [lo, hi] such that feasible(x) is true.
 * Assumes feasible is monotone: true...true...false...false
 * Returns hi+1 if no feasible value found.
 */
export function binarySearchMax(
  lo: number,
  hi: number,
  feasible: (mid: number) => boolean
): number {
  let result = hi + 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (feasible(mid)) {
      result = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return result;
}

/**
 * Binary search on real-valued answer with given precision.
 * Returns the smallest real value x in [lo, hi] such that feasible(x) is true.
 */
export function binarySearchReal(
  lo: number,
  hi: number,
  feasible: (mid: number) => boolean,
  iterations = 100
): number {
  for (let i = 0; i < iterations; i++) {
    const mid = (lo + hi) / 2;
    if (feasible(mid)) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Minimize the maximum element value: assign n tasks to k workers
 * such that the maximum load is minimized.
 * tasks: array of task durations, k: number of workers
 * Returns minimum possible maximum load.
 */
export function minimizeMaxLoad(tasks: number[], k: number): number {
  if (tasks.length === 0) return 0;
  
  const totalSum = tasks.reduce((a, b) => a + b, 0);
  const maxSingle = Math.max(...tasks);
  
  function canDistribute(maxLoad: number): boolean {
    let workers = 1;
    let current = 0;
    for (const t of tasks) {
      if (current + t > maxLoad) {
        workers++;
        current = t;
        if (workers > k) return false;
      } else {
        current += t;
      }
    }
    return true;
  }
  
  return binarySearchMin(maxSingle, totalSum, canDistribute);
}

/**
 * Maximize the minimum distance between k points placed in sorted positions.
 * positions: sorted array of candidate positions, k: number of points
 * Returns the maximum possible minimum distance.
 */
export function maximizeMinDistance(positions: number[], k: number): number {
  if (positions.length < k) return 0;
  const sorted = [...positions].sort((a, b) => a - b);
  
  function canPlace(minDist: number): boolean {
    let count = 1;
    let last = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] - last >= minDist) {
        count++;
        last = sorted[i];
        if (count >= k) return true;
      }
    }
    return false;
  }
  
  return binarySearchMax(1, sorted[sorted.length - 1] - sorted[0], canPlace);
}
