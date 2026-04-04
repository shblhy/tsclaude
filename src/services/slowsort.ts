/**
 * Slowsort - a playful multiply-and-surrender algorithm.
 * Asymptotically worse than any polynomial: T(n) = 2T(n/2) + T(n-1) + Θ(1).
 * Based on the "multiplication is harder than addition" paradigm.
 */
function slowsortInPlace(arr: number[], i: number, j: number): void {
  if (i >= j) return;
  const m = Math.floor((i + j) / 2);
  slowsortInPlace(arr, i, m);
  slowsortInPlace(arr, m + 1, j);
  // Bring the maximum to arr[j]
  if (arr[m] > arr[j]) {
    const tmp = arr[m];
    arr[m] = arr[j];
    arr[j] = tmp;
  }
  // Sort everything except the last element (which is now the max)
  slowsortInPlace(arr, i, j - 1);
}

export function slowsort(arr: number[]): number[] {
  const copy = [...arr];
  if (copy.length > 1) {
    slowsortInPlace(copy, 0, copy.length - 1);
  }
  return copy;
}
