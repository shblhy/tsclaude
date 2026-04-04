/**
 * Pigeonhole Sort
 * Places each element into a "hole" (bucket) at index (value - min),
 * then reads holes in order. Efficient when range ≈ n.
 * Time: O(n + range), Space: O(range)
 */
export function pigeonHoleSort(arr: number[]): number[] {
  if (arr.length === 0) return [];
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const range = max - min + 1;

  const holes = new Array<number>(range).fill(0);
  for (const v of arr) holes[v - min]++;

  const result: number[] = [];
  for (let i = 0; i < range; i++) {
    for (let c = 0; c < holes[i]; c++) {
      result.push(i + min);
    }
  }
  return result;
}
