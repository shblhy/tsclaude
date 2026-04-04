export function countingSort(arr: number[]): number[] {
  if (arr.length === 0) return [];
  const max = Math.max(...arr);
  const count = new Array(max + 1).fill(0);
  for (const n of arr) count[n]++;
  const result: number[] = [];
  for (let i = 0; i <= max; i++) for (let j = 0; j < count[i]; j++) result.push(i);
  return result;
}
