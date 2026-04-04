/**
 * radixSortMSD - Most Significant Digit (MSD) Radix Sort
 * Sorts integers from the most significant digit, recursively sorting buckets.
 * Average O(n * k) where k is number of digits.
 */
export function radixSortMSD(arr: number[], base = 10): number[] {
  if (arr.length <= 1) return [...arr];
  const max = Math.max(...arr);
  const maxExp = max === 0 ? 1 : Math.floor(Math.log(max) / Math.log(base)) + 1;
  const result = [...arr];
  msdSort(result, 0, result.length - 1, base, maxExp - 1);
  return result;
}

function msdSort(arr: number[], lo: number, hi: number, base: number, exp: number): void {
  if (lo >= hi || exp < 0) return;
  const buckets: number[][] = Array.from({ length: base }, () => []);
  for (let i = lo; i <= hi; i++) {
    const digit = Math.floor(arr[i] / Math.pow(base, exp)) % base;
    buckets[digit].push(arr[i]);
  }
  let pos = lo;
  for (let d = 0; d < base; d++) {
    const start = pos;
    for (const v of buckets[d]) arr[pos++] = v;
    msdSort(arr, start, pos - 1, base, exp - 1);
  }
}

/**
 * radixSortMSDStrings - MSD Radix Sort for strings (lexicographic order).
 */
export function radixSortMSDStrings(arr: string[]): string[] {
  const result = [...arr];
  msdSortStrings(result, 0, result.length - 1, 0);
  return result;
}

function msdSortStrings(arr: string[], lo: number, hi: number, charPos: number): void {
  if (lo >= hi) return;
  // Use 256 ASCII buckets + 1 for end-of-string
  const R = 257;
  const buckets: string[][] = Array.from({ length: R }, () => []);
  for (let i = lo; i <= hi; i++) {
    const c = charPos < arr[i].length ? arr[i].charCodeAt(charPos) + 1 : 0;
    buckets[c].push(arr[i]);
  }
  let pos = lo;
  for (let b = 0; b < R; b++) {
    const start = pos;
    for (const s of buckets[b]) arr[pos++] = s;
    if (b > 0 && pos - start > 1) {
      msdSortStrings(arr, start, pos - 1, charPos + 1);
    }
  }
}
