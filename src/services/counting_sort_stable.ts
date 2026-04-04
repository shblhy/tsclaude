/**
 * countingSortStable - Stable Counting Sort
 * O(n + k) time, O(n + k) space where k is the value range.
 * Stability is achieved by scanning the input right-to-left during placement.
 */
export function countingSortStable(arr: number[]): number[] {
  if (arr.length === 0) return [];
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const range = max - min + 1;
  const count = new Array(range).fill(0);

  for (const v of arr) count[v - min]++;
  // Build prefix sums (cumulative counts)
  for (let i = 1; i < range; i++) count[i] += count[i - 1];

  const output = new Array(arr.length);
  // Scan right-to-left for stability
  for (let i = arr.length - 1; i >= 0; i--) {
    const pos = --count[arr[i] - min];
    output[pos] = arr[i];
  }
  return output;
}

/**
 * countingSortObjects - Stable Counting Sort for objects with integer key extractor.
 */
export function countingSortObjects<T>(
  arr: T[],
  keyFn: (item: T) => number
): T[] {
  if (arr.length === 0) return [];
  const keys = arr.map(keyFn);
  const min = Math.min(...keys);
  const max = Math.max(...keys);
  const range = max - min + 1;
  const count = new Array(range).fill(0);

  for (const k of keys) count[k - min]++;
  for (let i = 1; i < range; i++) count[i] += count[i - 1];

  const output = new Array(arr.length) as T[];
  for (let i = arr.length - 1; i >= 0; i--) {
    const pos = --count[keys[i] - min];
    output[pos] = arr[i];
  }
  return output;
}
