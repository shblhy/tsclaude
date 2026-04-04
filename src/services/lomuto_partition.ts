/**
 * Partition Schemes - Lomuto, Hoare, Three-Way, Dutch National Flag
 * Fundamental building blocks for quicksort and quickselect algorithms.
 */

function swap(arr: number[], i: number, j: number): void {
  const tmp = arr[i];
  arr[i] = arr[j];
  arr[j] = tmp;
}

/**
 * lomutoPartition - Lomuto partition scheme.
 * Uses the last element as pivot. Returns final pivot position.
 * Simpler but slightly less efficient than Hoare's scheme.
 */
export function lomutoPartition(arr: number[], lo: number, hi: number): number {
  const pivot = arr[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (arr[j] <= pivot) swap(arr, ++i, j);
  }
  swap(arr, i + 1, hi);
  return i + 1;
}

/**
 * hoarePartition - Hoare partition scheme.
 * Uses first element as pivot. More efficient in practice.
 * Returns index p such that arr[lo..p] <= arr[p+1..hi] (not exact pivot position).
 */
export function hoarePartition(arr: number[], lo: number, hi: number): number {
  const pivot = arr[lo];
  let i = lo - 1;
  let j = hi + 1;
  while (true) {
    do { i++; } while (arr[i] < pivot);
    do { j--; } while (arr[j] > pivot);
    if (i >= j) return j;
    swap(arr, i, j);
  }
}

/**
 * threeWayPartition - Dutch National Flag 3-way partition (Bentley-McIlroy).
 * Handles duplicate pivots efficiently. Returns [lt, gt] such that:
 * arr[lo..lt-1] < pivot, arr[lt..gt] == pivot, arr[gt+1..hi] > pivot.
 */
export function threeWayPartition(arr: number[], lo: number, hi: number): [number, number] {
  const pivot = arr[lo];
  let lt = lo, gt = hi, i = lo + 1;
  while (i <= gt) {
    if (arr[i] < pivot) swap(arr, lt++, i++);
    else if (arr[i] > pivot) swap(arr, i, gt--);
    else i++;
  }
  return [lt, gt];
}

/**
 * dutchFlagPartition - Dutch National Flag algorithm for 0/1/2 values.
 * Sorts array containing only 0, 1, 2 in a single pass O(n).
 */
export function dutchFlagPartition(arr: number[]): void {
  let lo = 0, mid = 0, hi = arr.length - 1;
  while (mid <= hi) {
    if (arr[mid] === 0) swap(arr, lo++, mid++);
    else if (arr[mid] === 2) swap(arr, mid, hi--);
    else mid++;
  }
}
