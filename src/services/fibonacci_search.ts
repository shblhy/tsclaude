/**
 * Fibonacci Search: divide-and-conquer search using Fibonacci numbers
 * to split the array. Avoids division and works well when random access
 * is expensive (e.g., memory-mapped files).
 * Time: O(log n)  Space: O(1)
 */

/** Returns index of target in sorted array, or -1 if not found */
export function fibonacciSearch(arr: number[], target: number): number {
  const n = arr.length;
  if (n === 0) return -1;

  // Generate Fibonacci numbers up to >= n
  let fibM2 = 0; // F(k-2)
  let fibM1 = 1; // F(k-1)
  let fibM = 1;  // F(k)

  while (fibM < n) {
    fibM2 = fibM1;
    fibM1 = fibM;
    fibM = fibM1 + fibM2;
  }

  let offset = -1;

  while (fibM > 1) {
    const i = Math.min(offset + fibM2, n - 1);
    if (arr[i] < target) {
      fibM = fibM1;
      fibM1 = fibM2;
      fibM2 = fibM - fibM1;
      offset = i;
    } else if (arr[i] > target) {
      fibM = fibM2;
      fibM1 = fibM1 - fibM2;
      fibM2 = fibM - fibM1;
    } else {
      return i;
    }
  }

  if (fibM1 && offset + 1 < n && arr[offset + 1] === target) {
    return offset + 1;
  }

  return -1;
}

/**
 * Returns all indices where target appears in sorted array
 * using Fibonacci search to find one occurrence then expanding
 */
export function fibonacciSearchAll(arr: number[], target: number): number[] {
  const idx = fibonacciSearch(arr, target);
  if (idx === -1) return [];

  let lo = idx;
  let hi = idx;

  while (lo > 0 && arr[lo - 1] === target) lo--;
  while (hi < arr.length - 1 && arr[hi + 1] === target) hi++;

  const result: number[] = [];
  for (let i = lo; i <= hi; i++) result.push(i);
  return result;
}
