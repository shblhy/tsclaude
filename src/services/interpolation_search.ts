/**
 * Interpolation Search - improved binary search for uniformly distributed sorted arrays.
 * Uses probe position: pos = lo + ((target - arr[lo]) / (arr[hi] - arr[lo])) * (hi - lo)
 * Average time: O(log log n) for uniform distributions, O(n) worst case.
 * Space: O(1)
 */

/**
 * Search for target in sorted array using interpolation.
 * @param arr - sorted array of numbers
 * @param target - value to search for
 * @returns index of target or -1 if not found
 */
export function interpolationSearch(arr: number[], target: number): number {
  let lo = 0;
  let hi = arr.length - 1;

  while (lo <= hi && target >= arr[lo] && target <= arr[hi]) {
    // If lo === hi, we have a single element left
    if (lo === hi) {
      return arr[lo] === target ? lo : -1;
    }

    // Interpolation formula
    const pos =
      lo +
      Math.floor(((target - arr[lo]) / (arr[hi] - arr[lo])) * (hi - lo));

    if (arr[pos] === target) return pos;
    if (arr[pos] < target) lo = pos + 1;
    else hi = pos - 1;
  }

  return -1;
}
