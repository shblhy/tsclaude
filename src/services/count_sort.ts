/**
 * CountSort - 计数排序和桶排序
 *
 * 非比较排序算法，适用于已知范围内的整数。
 * 包含计数排序（O(n+k)）和基数排序（O(d*(n+k))）。
 */

/**
 * 计数排序（适合范围小的非负整数）
 */
export function countSort(arr: number[]): number[] {
  if (arr.length === 0) return [];
  const max = Math.max(...arr);
  const min = Math.min(...arr);
  const offset = min;
  const range = max - min + 1;
  const count = new Array(range).fill(0);

  for (const n of arr) count[n - offset]++;

  const result: number[] = [];
  for (let i = 0; i < count.length; i++) {
    for (let j = 0; j < count[i]; j++) {
      result.push(i + offset);
    }
  }
  return result;
}

/**
 * 基数排序（LSD，适合非负整数）
 */
export function radixSort(arr: number[]): number[] {
  if (arr.length === 0) return [];
  let max = Math.max(...arr);
  let exp = 1;
  let result = [...arr];

  while (Math.floor(max / exp) > 0) {
    result = countingByDigit(result, exp);
    exp *= 10;
  }
  return result;
}

function countingByDigit(arr: number[], exp: number): number[] {
  const output = new Array(arr.length);
  const count = new Array(10).fill(0);

  for (const n of arr) {
    count[Math.floor(n / exp) % 10]++;
  }
  for (let i = 1; i < 10; i++) count[i] += count[i - 1];
  for (let i = arr.length - 1; i >= 0; i--) {
    const digit = Math.floor(arr[i] / exp) % 10;
    output[--count[digit]] = arr[i];
  }
  return output;
}

/**
 * 桶排序（适合均匀分布的浮点数，0 <= x < 1）
 */
export function bucketSort(arr: number[], bucketCount?: number): number[] {
  if (arr.length === 0) return [];
  const n = bucketCount ?? arr.length;
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const range = max - min || 1;

  const buckets: number[][] = Array.from({ length: n }, () => []);

  for (const val of arr) {
    const idx = Math.min(Math.floor(((val - min) / range) * n), n - 1);
    buckets[idx].push(val);
  }

  return buckets.flatMap(b => b.sort((a, c) => a - c));
}
