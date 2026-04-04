/**
 * Stooge Sort - O(n^(log3/log1.5)) ≈ O(n^2.709) recursive sorting algorithm.
 * Recursively sorts first 2/3, last 2/3, first 2/3 again.
 */
function stoogeSortInPlace(arr: number[], i: number, j: number): void {
  if (i >= j) return;
  if (arr[i] > arr[j]) {
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  if (j - i + 1 > 2) {
    const t = Math.floor((j - i + 1) / 3);
    stoogeSortInPlace(arr, i, j - t);
    stoogeSortInPlace(arr, i + t, j);
    stoogeSortInPlace(arr, i, j - t);
  }
}

export function stoogeSort(arr: number[]): number[] {
  const copy = [...arr];
  if (copy.length > 1) {
    stoogeSortInPlace(copy, 0, copy.length - 1);
  }
  return copy;
}
