/**
 * Cycle Sort
 *
 * An in-place, unstable sorting algorithm that minimizes the number of
 * memory writes. It achieves O(n^2) comparisons but the theoretical
 * minimum number of writes for any comparison sort.
 */

export interface CycleSortResult {
  sorted: number[];
  writes: number;
}

/**
 * Sort array using cycle sort. Returns new sorted array.
 */
export function cycleSort(arr: number[]): number[] {
  const { sorted } = cycleSortWithWriteCount(arr);
  return sorted;
}

/**
 * Sort and count the number of write operations performed.
 */
export function cycleSortWithWriteCount(arr: number[]): CycleSortResult {
  const a = [...arr];
  let writes = 0;
  const n = a.length;

  for (let cycleStart = 0; cycleStart < n - 1; cycleStart++) {
    let item = a[cycleStart];

    // Find position to put the item
    let pos = cycleStart;
    for (let i = cycleStart + 1; i < n; i++) {
      if (a[i] < item) pos++;
    }

    // Item is already in correct position
    if (pos === cycleStart) continue;

    // Skip duplicates
    while (item === a[pos]) pos++;

    // Put the item to its right position
    [a[pos], item] = [item, a[pos]];
    writes++;

    // Rotate the rest of the cycle
    while (pos !== cycleStart) {
      pos = cycleStart;
      for (let i = cycleStart + 1; i < n; i++) {
        if (a[i] < item) pos++;
      }
      while (item === a[pos]) pos++;
      [a[pos], item] = [item, a[pos]];
      writes++;
    }
  }

  return { sorted: a, writes };
}
