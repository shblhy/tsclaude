/**
 * Strand Sort
 * Repeatedly extracts sorted subsequences (strands) and merges them.
 * Time: O(n^2) worst, O(n) best (already sorted), Space: O(n)
 */

function mergeSorted(a: number[], b: number[]): number[] {
  const result: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) result.push(a[i++]);
    else result.push(b[j++]);
  }
  while (i < a.length) result.push(a[i++]);
  while (j < b.length) result.push(b[j++]);
  return result;
}

export function strandSort(arr: number[]): number[] {
  const remaining = [...arr];
  let sorted: number[] = [];

  while (remaining.length > 0) {
    const strand: number[] = [remaining[0]];
    const next: number[] = [];
    for (let i = 1; i < remaining.length; i++) {
      if (remaining[i] >= strand[strand.length - 1]) {
        strand.push(remaining[i]);
      } else {
        next.push(remaining[i]);
      }
    }
    sorted = mergeSorted(sorted, strand);
    remaining.length = 0;
    remaining.push(...next);
  }

  return sorted;
}
