const RUN = 32;

function insertionSort<T>(
  arr: T[],
  left: number,
  right: number,
  cmp: (a: T, b: T) => number
): void {
  for (let i = left + 1; i <= right; i++) {
    const temp = arr[i];
    let j = i - 1;
    while (j >= left && cmp(arr[j], temp) > 0) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = temp;
  }
}

function merge<T>(
  arr: T[],
  left: number,
  mid: number,
  right: number,
  cmp: (a: T, b: T) => number
): void {
  const leftArr = arr.slice(left, mid + 1);
  const rightArr = arr.slice(mid + 1, right + 1);
  let i = 0;
  let j = 0;
  let k = left;

  while (i < leftArr.length && j < rightArr.length) {
    if (cmp(leftArr[i], rightArr[j]) <= 0) {
      arr[k++] = leftArr[i++];
    } else {
      arr[k++] = rightArr[j++];
    }
  }
  while (i < leftArr.length) arr[k++] = leftArr[i++];
  while (j < rightArr.length) arr[k++] = rightArr[j++];
}

export function timSort<T>(
  arr: T[],
  comparator: (a: T, b: T) => number = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const result = [...arr];
  const n = result.length;

  for (let i = 0; i < n; i += RUN) {
    insertionSort(result, i, Math.min(i + RUN - 1, n - 1), comparator);
  }

  for (let size = RUN; size < n; size = 2 * size) {
    for (let left = 0; left < n; left += 2 * size) {
      const mid = Math.min(left + size - 1, n - 1);
      const right = Math.min(left + 2 * size - 1, n - 1);
      if (mid < right) {
        merge(result, left, mid, right, comparator);
      }
    }
  }

  return result;
}
