export function mergeSort<T>(arr: T[], compare?: (a: T, b: T) => number): T[] {
  const cmp = compare || ((a, b) => a < b ? -1 : a > b ? 1 : 0);
  if (arr.length <= 1) return arr;
  const mid = arr.length >> 1;
  const left = mergeSort(arr.slice(0, mid), cmp);
  const right = mergeSort(arr.slice(mid), cmp);
  const result: T[] = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    cmp(left[i], right[j]) <= 0 ? result.push(left[i++]) : result.push(right[j++]);
  }
  return result.concat(left.slice(i)).concat(right.slice(j));
}
