// Introsort: hybrid sorting algorithm combining quicksort, heapsort, and insertion sort
// - Starts with quicksort for average O(n log n) performance
// - Switches to heapsort when recursion depth exceeds 2*log(n) to avoid O(n^2) worst case
// - Uses insertion sort for small subarrays (< 16 elements) for low overhead
// Used in C++ std::sort and many production sort implementations

const INSERTION_SORT_THRESHOLD = 16;

function insertionSort<T>(a: T[], lo: number, hi: number, compare: (a: T, b: T) => number): void {
  for (let i = lo + 1; i <= hi; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= lo && compare(a[j], key) > 0) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = key;
  }
}

function heapify<T>(a: T[], n: number, i: number, lo: number, compare: (a: T, b: T) => number): void {
  let largest = i;
  const left = 2 * (i - lo) + 1 + lo;
  const right = 2 * (i - lo) + 2 + lo;
  if (left < lo + n && compare(a[left], a[largest]) > 0) largest = left;
  if (right < lo + n && compare(a[right], a[largest]) > 0) largest = right;
  if (largest !== i) {
    [a[i], a[largest]] = [a[largest], a[i]];
    heapify(a, n, largest, lo, compare);
  }
}

function heapSort<T>(a: T[], lo: number, hi: number, compare: (a: T, b: T) => number): void {
  const n = hi - lo + 1;
  for (let i = lo + Math.floor(n / 2) - 1; i >= lo; i--) {
    heapify(a, n, i, lo, compare);
  }
  for (let i = hi; i > lo; i--) {
    [a[lo], a[i]] = [a[i], a[lo]];
    heapify(a, i - lo, lo, lo, compare);
  }
}

function medianOfThree<T>(a: T[], lo: number, hi: number, compare: (a: T, b: T) => number): T {
  const mid = lo + ((hi - lo) >> 1);
  if (compare(a[lo], a[mid]) > 0) [a[lo], a[mid]] = [a[mid], a[lo]];
  if (compare(a[lo], a[hi]) > 0) [a[lo], a[hi]] = [a[hi], a[lo]];
  if (compare(a[mid], a[hi]) > 0) [a[mid], a[hi]] = [a[hi], a[mid]];
  return a[mid];
}

function partition<T>(a: T[], lo: number, hi: number, compare: (a: T, b: T) => number): number {
  const pivot = medianOfThree(a, lo, hi, compare);
  const mid = lo + ((hi - lo) >> 1);
  [a[mid], a[hi - 1]] = [a[hi - 1], a[mid]]; // move pivot to hi-1
  
  let i = lo;
  let j = hi - 1;
  while (true) {
    while (compare(a[++i], pivot) < 0) {}
    while (compare(a[--j], pivot) > 0) {}
    if (i >= j) break;
    [a[i], a[j]] = [a[j], a[i]];
  }
  [a[i], a[hi - 1]] = [a[hi - 1], a[i]];
  return i;
}

function introsortHelper<T>(
  a: T[],
  lo: number,
  hi: number,
  depthLimit: number,
  compare: (a: T, b: T) => number
): void {
  while (hi - lo > INSERTION_SORT_THRESHOLD) {
    if (depthLimit === 0) {
      heapSort(a, lo, hi, compare);
      return;
    }
    depthLimit--;
    const p = partition(a, lo, hi, compare);
    introsortHelper(a, p + 1, hi, depthLimit, compare);
    hi = p - 1;
  }
  insertionSort(a, lo, hi, compare);
}

export function introSort<T>(
  arr: T[],
  compare: (a: T, b: T) => number = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const a = arr.slice();
  const n = a.length;
  if (n <= 1) return a;
  const depthLimit = 2 * Math.floor(Math.log2(n));
  introsortHelper(a, 0, n - 1, depthLimit, compare);
  return a;
}
