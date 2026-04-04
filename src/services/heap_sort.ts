/**
 * heapSort - 堆排序算法
 *
 * 使用最大堆/最小堆对数组进行排序：
 * - 时间复杂度 O(n log n)
 * - 空间复杂度 O(1)（原地排序）
 * - 支持自定义比较函数
 */

function heapify<T>(arr: T[], n: number, i: number, compare: (a: T, b: T) => number): void {
  let largest = i;
  const left = 2 * i + 1;
  const right = 2 * i + 2;

  if (left < n && compare(arr[left], arr[largest]) > 0) largest = left;
  if (right < n && compare(arr[right], arr[largest]) > 0) largest = right;

  if (largest !== i) {
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    heapify(arr, n, largest, compare);
  }
}

export function heapSort<T>(input: T[], compare: (a: T, b: T) => number = (a: any, b: any) => a - b): T[] {
  const arr = [...input];
  const n = arr.length;

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(arr, n, i, compare);
  }

  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    heapify(arr, i, 0, compare);
  }

  return arr;
}
