/**
 * mergeSortBottomUp - Bottom-Up (Iterative) Merge Sort
 * O(n log n) time, O(n) space. Avoids recursion overhead.
 * Stable sort: equal elements preserve their original order.
 */
export function mergeSortBottomUp<T>(arr: T[]): T[] {
  return mergeSortBottomUpBy(arr, (a, b) => {
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  });
}

export function mergeSortBottomUpBy<T>(arr: T[], cmp: (a: T, b: T) => number): T[] {
  const n = arr.length;
  if (n <= 1) return [...arr];

  let src = [...arr];
  let dst = new Array<T>(n);

  for (let width = 1; width < n; width *= 2) {
    for (let lo = 0; lo < n; lo += 2 * width) {
      const mid = Math.min(lo + width, n);
      const hi = Math.min(lo + 2 * width, n);
      merge(src, dst, lo, mid, hi, cmp);
    }
    [src, dst] = [dst, src];
  }
  return src;
}

function merge<T>(
  src: T[], dst: T[],
  lo: number, mid: number, hi: number,
  cmp: (a: T, b: T) => number
): void {
  let i = lo, j = mid, k = lo;
  while (i < mid && j < hi) {
    // <= for stability: prefer left when equal
    if (cmp(src[i], src[j]) <= 0) {
      dst[k++] = src[i++];
    } else {
      dst[k++] = src[j++];
    }
  }
  while (i < mid) dst[k++] = src[i++];
  while (j < hi) dst[k++] = src[j++];
}
