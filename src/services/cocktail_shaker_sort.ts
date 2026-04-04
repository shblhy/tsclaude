/**
 * Cocktail Shaker Sort (Bidirectional Bubble Sort)
 * Extends bubble sort by sorting in both directions each pass.
 * Time: O(n^2) worst, O(n) best, Space: O(1)
 */
export function cocktailShakerSort(arr: number[]): number[] {
  const a = [...arr];
  let left = 0;
  let right = a.length - 1;
  while (left < right) {
    let newRight = left;
    for (let i = left; i < right; i++) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        newRight = i;
      }
    }
    right = newRight;
    let newLeft = right;
    for (let i = right; i > left; i--) {
      if (a[i - 1] > a[i]) {
        [a[i - 1], a[i]] = [a[i], a[i - 1]];
        newLeft = i;
      }
    }
    left = newLeft;
  }
  return a;
}
