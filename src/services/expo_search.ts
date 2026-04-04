/**
 * Exponential Search (Doubling Search) - searches for an element in a sorted
 * unbounded or very large array by first finding a range via doubling,
 * then applying binary search within that range.
 *
 * Time: O(log i) where i is the index of the target element.
 * Particularly useful for unbounded/infinite sorted sequences.
 * Space: O(1)
 */

/**
 * Binary search in arr within [lo, hi] inclusive.
 */
function binarySearch(arr: number[], target: number, lo: number, hi: number): number {
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

/**
 * Search for target in sorted array using exponential search.
 * @param arr - sorted array
 * @param target - value to search for
 * @returns index of target or -1 if not found
 */
export function exponentialSearch(arr: number[], target: number): number {
  const n = arr.length;
  if (n === 0) return -1;
  if (arr[0] === target) return 0;

  // Find range by doubling
  let i = 1;
  while (i < n && arr[i] <= target) {
    i <<= 1; // i *= 2
  }

  // Binary search in [i/2, min(i, n-1)]
  return binarySearch(arr, target, i >> 1, Math.min(i, n - 1));
}
