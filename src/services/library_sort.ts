/**
 * Library Sort (Gapped Insertion Sort) - O(n log n) expected time.
 * Inserts elements into a gapped array with gaps between elements,
 * reducing the number of shifts needed. Periodically rebalances gaps.
 * Named for the analogy of a librarian leaving gaps when inserting books.
 */
const EMPTY = Symbol("empty");

export function librarySort(arr: number[]): number[] {
  const n = arr.length;
  if (n <= 1) return [...arr];

  // Gap factor: number of gaps between each element
  const GAP = 1;
  let capacity = (GAP + 1) * 2;
  let gapped: (number | symbol)[] = new Array(capacity).fill(EMPTY);
  let size = 0; // number of actual elements

  // Insert first element in middle
  gapped[Math.floor(capacity / 2)] = arr[0];
  size = 1;

  for (let i = 1; i < n; i++) {
    const val = arr[i];

    // Binary search in gapped array for insertion position
    let lo = 0;
    let hi = capacity - 1;

    // Find the rightmost non-empty position <= val using a scan approach
    // First collect actual elements for binary search
    const actual: number[] = [];
    const positions: number[] = [];
    for (let k = 0; k < capacity; k++) {
      if (gapped[k] !== EMPTY) {
        actual.push(gapped[k] as number);
        positions.push(k);
      }
    }

    // Binary search on actual elements
    lo = 0;
    hi = actual.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (actual[mid] <= val) lo = mid + 1;
      else hi = mid;
    }
    // lo is the index in actual[] after which we insert

    // Find a gap near the insertion point
    let insertPos = -1;
    const leftBound = lo === 0 ? -1 : positions[lo - 1];
    const rightBound = lo === actual.length ? capacity : positions[lo];

    // Look for empty slot between leftBound and rightBound
    for (let k = leftBound + 1; k < rightBound; k++) {
      if (gapped[k] === EMPTY) {
        insertPos = k;
        break;
      }
    }

    if (insertPos !== -1) {
      gapped[insertPos] = val;
      size++;
    } else {
      // No gap found: shift elements and insert, or rebalance
      // Simple approach: insert at rightBound by shifting right
      // Or just rebalance entire array
      size++;
      const newCapacity = (size * (GAP + 1) + 2) * 2;
      const newGapped: (number | symbol)[] = new Array(newCapacity).fill(EMPTY);
      // Re-insert all elements including the new one
      const sorted = [...actual];
      sorted.splice(lo, 0, val);
      // Spread evenly
      const spacing = Math.floor(newCapacity / (sorted.length + 1));
      for (let k = 0; k < sorted.length; k++) {
        newGapped[(k + 1) * spacing] = sorted[k];
      }
      gapped = newGapped;
      capacity = newCapacity;
    }

    // Rebalance if capacity is exceeded
    if (size * (GAP + 1) * 2 > capacity) {
      const newCapacity = capacity * 2;
      const newGapped: (number | symbol)[] = new Array(newCapacity).fill(EMPTY);
      const sorted: number[] = gapped.filter(x => x !== EMPTY) as number[];
      const spacing = Math.floor(newCapacity / (sorted.length + 1));
      for (let k = 0; k < sorted.length; k++) {
        newGapped[(k + 1) * spacing] = sorted[k];
      }
      gapped = newGapped;
      capacity = newCapacity;
    }
  }

  return gapped.filter(x => x !== EMPTY) as number[];
}
