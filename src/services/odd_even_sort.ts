// Odd-Even Sort (Brick Sort)
// Parallel-friendly comparison sort: alternate between comparing odd-indexed
// and even-indexed adjacent pairs until the array is sorted.
// Time: O(n^2) worst case, O(n) if nearly sorted
// Parallelizable: each phase is O(n/2) independent comparisons

export function oddEvenSort<T>(
  arr: T[],
  compare: (a: T, b: T) => number = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const a = arr.slice();
  const n = a.length;
  let sorted = false;

  while (!sorted) {
    sorted = true;

    // Even phase: compare pairs (0,1), (2,3), (4,5)...
    for (let i = 0; i < n - 1; i += 2) {
      if (compare(a[i], a[i + 1]) > 0) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        sorted = false;
      }
    }

    // Odd phase: compare pairs (1,2), (3,4), (5,6)...
    for (let i = 1; i < n - 1; i += 2) {
      if (compare(a[i], a[i + 1]) > 0) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        sorted = false;
      }
    }
  }

  return a;
}
