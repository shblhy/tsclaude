export function bucketSort(arr: number[], bucketCount?: number): number[] {
  if (arr.length <= 1) return [...arr];

  const n = arr.length;
  const count = bucketCount ?? n;
  const buckets: number[][] = Array.from({ length: count }, () => []);

  for (const val of arr) {
    const idx = Math.min(Math.floor(val * count), count - 1);
    buckets[idx].push(val);
  }

  const result: number[] = [];
  for (const bucket of buckets) {
    bucket.sort((a, b) => a - b);
    result.push(...bucket);
  }

  return result;
}
