/**
 * Median of Medians (BFPRT Algorithm)
 *
 * Deterministic O(n) worst-case selection algorithm.
 * Finds the k-th smallest element (0-indexed) without mutation.
 */

function insertionSort(arr: number[]): number[] {
  const a = [...arr];
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = key;
  }
  return a;
}

function partition(arr: number[], lo: number, hi: number, pivotVal: number): number {
  // Move pivot to end
  const pivotIdx = arr.indexOf(pivotVal, lo);
  [arr[pivotIdx], arr[hi]] = [arr[hi], arr[pivotIdx]];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (arr[j] <= pivotVal) {
      [arr[i], arr[j]] = [arr[j], arr[i]];
      i++;
    }
  }
  [arr[i], arr[hi]] = [arr[hi], arr[i]];
  return i;
}

function select(arr: number[], lo: number, hi: number, k: number): number {
  if (lo === hi) return arr[lo];

  const len = hi - lo + 1;

  // Divide into groups of 5, find median of each
  const medians: number[] = [];
  for (let i = lo; i <= hi; i += 5) {
    const groupEnd = Math.min(i + 4, hi);
    const group = arr.slice(i, groupEnd + 1);
    const sorted = insertionSort(group);
    medians.push(sorted[Math.floor((sorted.length - 1) / 2)]);
  }

  // Recursively find median of medians
  const pivot =
    medians.length === 1
      ? medians[0]
      : select([...medians], 0, medians.length - 1, Math.floor((medians.length - 1) / 2));

  const p = partition(arr, lo, hi, pivot);
  const rank = p - lo;

  if (k === rank) return arr[p];
  if (k < rank) return select(arr, lo, p - 1, k);
  return select(arr, p + 1, hi, k - rank - 1);
}

/**
 * Returns k-th smallest element (0-indexed) in O(n) worst-case.
 * Does not modify the original array.
 */
export function medianOfMedians(arr: number[], k: number): number {
  const a = [...arr];
  return select(a, 0, a.length - 1, k);
}

/** Alias with clearer naming */
export function deterministicSelect(arr: number[], k: number): number {
  return medianOfMedians(arr, k);
}
