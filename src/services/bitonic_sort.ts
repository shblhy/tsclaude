/**
 * Bitonic Sort - parallel sorting network algorithm
 * Works on arrays of power-of-two length.
 * Time: O(log^2 n), Space: O(n log^2 n) comparisons
 */

function bitonicCompareSwap(arr: number[], i: number, j: number, ascending: boolean): void {
  if (ascending ? arr[i] > arr[j] : arr[i] < arr[j]) {
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function bitonicMerge(arr: number[], low: number, cnt: number, ascending: boolean): void {
  if (cnt > 1) {
    const k = cnt >> 1;
    for (let i = low; i < low + k; i++) {
      bitonicCompareSwap(arr, i, i + k, ascending);
    }
    bitonicMerge(arr, low, k, ascending);
    bitonicMerge(arr, low + k, k, ascending);
  }
}

function bitonicSortRecursive(arr: number[], low: number, cnt: number, ascending: boolean): void {
  if (cnt > 1) {
    const k = cnt >> 1;
    bitonicSortRecursive(arr, low, k, true);
    bitonicSortRecursive(arr, low + k, k, false);
    bitonicMerge(arr, low, cnt, ascending);
  }
}

/**
 * Sort an array whose length must be a power of two.
 */
export function bitonicSort(arr: number[], ascending: boolean): number[] {
  const result = [...arr];
  if (result.length <= 1) return result;
  bitonicSortRecursive(result, 0, result.length, ascending);
  return result;
}

/**
 * Sort an array of arbitrary length ascending by padding to next power of two.
 */
export function bitonicSortAscending(arr: number[]): number[] {
  if (arr.length === 0) return [];
  if (arr.length === 1) return [...arr];
  let n = 1;
  while (n < arr.length) n <<= 1;
  const padded = [...arr];
  while (padded.length < n) padded.push(Infinity);
  bitonicSortRecursive(padded, 0, n, true);
  return padded.slice(0, arr.length);
}
