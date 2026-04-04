/**
 * Binary Insertion Sort
 * Uses binary search to find insertion position, reducing comparisons to O(n log n).
 * Still O(n^2) shifts, Space: O(1).
 */
export function binaryInsertionSort(arr: number[]): number[] {
  const a = [...arr];
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    // Binary search for insertion point in sorted portion [0, i)
    let lo = 0;
    let hi = i;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (a[mid] <= key) lo = mid + 1;
      else hi = mid;
    }
    // Shift elements right to make room
    for (let j = i; j > lo; j--) {
      a[j] = a[j - 1];
    }
    a[lo] = key;
  }
  return a;
}
