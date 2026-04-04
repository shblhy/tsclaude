/**
 * quickselect - Hoare's selection algorithm
 * Finds the kth smallest element (0-indexed) in O(n) average time, O(n^2) worst.
 * Modifies the array in place.
 */
export function quickselect(arr: number[], k: number): number {
  let lo = 0;
  let hi = arr.length - 1;
  while (lo < hi) {
    const pivot = partition(arr, lo, hi);
    if (pivot === k) return arr[pivot];
    if (pivot < k) lo = pivot + 1;
    else hi = pivot - 1;
  }
  return arr[lo];
}

function partition(arr: number[], lo: number, hi: number): number {
  // Median-of-three pivot selection to avoid worst case
  const mid = (lo + hi) >> 1;
  if (arr[mid] < arr[lo]) swap(arr, lo, mid);
  if (arr[hi] < arr[lo]) swap(arr, lo, hi);
  if (arr[mid] < arr[hi]) swap(arr, mid, hi);
  // arr[hi] is now the median of three; use as pivot
  const pivot = arr[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (arr[j] <= pivot) swap(arr, ++i, j);
  }
  swap(arr, i + 1, hi);
  return i + 1;
}

function swap(arr: number[], i: number, j: number): void {
  const tmp = arr[i];
  arr[i] = arr[j];
  arr[j] = tmp;
}

/**
 * median - Returns the lower median (for even-length arrays).
 */
export function median(arr: number[]): number {
  const copy = [...arr];
  const mid = Math.floor((copy.length - 1) / 2);
  return quickselect(copy, mid);
}

/**
 * kthSmallest - Returns the kth smallest (1-indexed).
 */
export function kthSmallest(arr: number[], k: number): number {
  return quickselect([...arr], k - 1);
}
