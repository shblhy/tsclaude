/**
 * bucketSortFloat - Bucket Sort for floats in [0, 1)
 * Average O(n + k) time where k is number of buckets.
 * Best for uniformly distributed floating point numbers.
 */
export function bucketSortFloat(arr: number[], bucketCount?: number): number[] {
  if (arr.length <= 1) return [...arr];
  const n = arr.length;
  const k = bucketCount ?? n;
  const buckets: number[][] = Array.from({ length: k }, () => []);

  for (const v of arr) {
    const idx = Math.min(Math.floor(v * k), k - 1);
    buckets[idx].push(v);
  }

  return buckets.flatMap(b => b.sort((a, c) => a - c));
}

/**
 * bucketSort - Bucket Sort for general numbers (any range).
 * Normalizes values to [0, 1) before distributing to buckets.
 */
export function bucketSort(arr: number[], bucketCount?: number): number[] {
  if (arr.length <= 1) return [...arr];
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  if (min === max) return [...arr];

  const n = arr.length;
  const k = bucketCount ?? n;
  const buckets: number[][] = Array.from({ length: k }, () => []);
  const range = max - min;

  for (const v of arr) {
    const normalized = (v - min) / range;
    const idx = Math.min(Math.floor(normalized * k), k - 1);
    buckets[idx].push(v);
  }

  return buckets.flatMap(b => b.sort((a, c) => a - c));
}
