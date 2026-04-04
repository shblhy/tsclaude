// Comb Sort: improvement over bubble sort that eliminates "turtles" 
// (small values near the end) by using a shrinking gap sequence.
// Shrink factor ~1.3 is empirically optimal.
// Time: O(n^2) worst, O(n log n) average; Space: O(1)

export function combSort<T>(
  arr: T[],
  compare: (a: T, b: T) => number = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const a = arr.slice();
  const n = a.length;
  const SHRINK = 1.3;
  let gap = n;
  let sorted = false;

  while (!sorted) {
    // Update gap
    gap = Math.floor(gap / SHRINK);
    if (gap <= 1) {
      gap = 1;
      sorted = true;
    }

    // Compare and swap elements gap apart
    for (let i = 0; i + gap < n; i++) {
      if (compare(a[i], a[i + gap]) > 0) {
        [a[i], a[i + gap]] = [a[i + gap], a[i]];
        sorted = false;
      }
    }
  }

  return a;
}
