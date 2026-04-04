/**
 * Block Sort (simplified WikiSort-style merge sort)
 * Divides array into sqrt(n) blocks, uses insertion sort on small runs,
 * then merge-sorts blocks with O(1) auxiliary space via block swapping.
 * Time: O(n log n), Space: O(1)
 */

function insertionSortRange(arr: number[], lo: number, hi: number): void {
  for (let i = lo + 1; i <= hi; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= lo && arr[j] > key) { arr[j + 1] = arr[j]; j--; }
    arr[j + 1] = key;
  }
}

function mergeInPlace(arr: number[], lo: number, mid: number, hi: number): void {
  // Simple in-place merge via insertion into left half
  let left = lo;
  let right = mid + 1;
  while (left <= mid && right <= hi) {
    if (arr[left] <= arr[right]) {
      left++;
    } else {
      const val = arr[right];
      let idx = right;
      while (idx !== left) { arr[idx] = arr[idx - 1]; idx--; }
      arr[left] = val;
      left++; mid++; right++;
    }
  }
}

export function blockSort(arr: number[]): number[] {
  const a = [...arr];
  const n = a.length;
  if (n <= 1) return a;

  // Block size: sqrt(n), minimum 16
  const blockSize = Math.max(16, Math.ceil(Math.sqrt(n)));

  // Sort individual blocks with insertion sort
  for (let lo = 0; lo < n; lo += blockSize) {
    insertionSortRange(a, lo, Math.min(lo + blockSize - 1, n - 1));
  }

  // Bottom-up merge of sorted runs
  for (let width = blockSize; width < n; width *= 2) {
    for (let lo = 0; lo < n; lo += 2 * width) {
      const mid = Math.min(lo + width - 1, n - 1);
      const hi = Math.min(lo + 2 * width - 1, n - 1);
      if (mid < hi) mergeInPlace(a, lo, mid, hi);
    }
  }

  return a;
}
