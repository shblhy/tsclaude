/**
 * Quickselect Algorithm
 *
 * Finds the k-th smallest element in an unsorted array in expected O(n) time.
 * Uses Hoare's partition scheme with random pivot selection.
 */

function swap(arr: number[], i: number, j: number): void {
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

function partition(arr: number[], lo: number, hi: number): number {
  // Random pivot to avoid worst-case
  const pivotIdx = lo + Math.floor(Math.random() * (hi - lo + 1));
  swap(arr, pivotIdx, hi);
  const pivot = arr[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (arr[j] <= pivot) {
      i++;
      swap(arr, i, j);
    }
  }
  swap(arr, i + 1, hi);
  return i + 1;
}

/**
 * Returns the k-th smallest element (0-indexed) in arr.
 * Mutates arr in place.
 */
export function quickselect(arr: number[], k: number): number {
  const a = [...arr];
  let lo = 0;
  let hi = a.length - 1;
  while (lo < hi) {
    const p = partition(a, lo, hi);
    if (p === k) return a[p];
    if (p < k) lo = p + 1;
    else hi = p - 1;
  }
  return a[lo];
}

/** k-th smallest element, 1-indexed */
export function kthSmallest(arr: number[], k: number): number {
  return quickselect(arr, k - 1);
}

/** k-th largest element, 1-indexed */
export function kthLargest(arr: number[], k: number): number {
  return quickselect(arr, arr.length - k);
}

/** Lower median of arr */
export function median(arr: number[]): number {
  return quickselect(arr, Math.floor((arr.length - 1) / 2));
}

/** Non-mutating version that returns result without changing original */
export function nthOrder(arr: number[], k: number): number {
  return quickselect([...arr], k);
}
