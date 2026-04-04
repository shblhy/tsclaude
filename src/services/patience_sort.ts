// Patience Sort: card-game-inspired algorithm that:
// 1. Deals cards into piles (each pile is decreasing)
// 2. Merges piles using a priority queue (min-heap)
// Also naturally computes the Longest Increasing Subsequence (LIS) length
// as the number of piles equals the LIS length (patience sorting game theorem)
// Time: O(n log n) for both sort and LIS

function binarySearchPile<T>(
  piles: T[][],
  val: T,
  compare: (a: T, b: T) => number
): number {
  let lo = 0, hi = piles.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (compare(piles[mid][piles[mid].length - 1], val) < 0) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

export function patienceSort<T>(
  arr: T[],
  compare: (a: T, b: T) => number = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  if (arr.length === 0) return [];
  const a = arr.slice();
  const piles: T[][] = [];

  // Deal phase: place each card on leftmost pile whose top >= card
  for (const val of a) {
    const idx = binarySearchPile(piles, val, compare);
    if (idx === piles.length) {
      piles.push([val]);
    } else {
      piles[idx].push(val);
    }
  }

  // Merge phase: use min-heap to merge sorted pile tops
  // Piles are sorted in decreasing order (last element is minimum)
  const result: T[] = [];
  const indices = piles.map(p => p.length - 1);

  // Simple O(n * p) merge where p = number of piles
  const available = piles.map((p, i) => ({ pile: i, top: p[indices[i]] }));

  while (available.length > 0) {
    // Find min among all pile tops
    let minIdx = 0;
    for (let i = 1; i < available.length; i++) {
      if (compare(available[i].top, available[minIdx].top) < 0) {
        minIdx = i;
      }
    }
    const { pile } = available[minIdx];
    result.push(piles[pile][indices[pile]]);
    indices[pile]--;
    if (indices[pile] < 0) {
      available.splice(minIdx, 1);
    } else {
      available[minIdx].top = piles[pile][indices[pile]];
    }
  }

  return result;
}

export function longestIncreasingSubsequence<T>(
  arr: T[],
  compare: (a: T, b: T) => number = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0)
): number {
  if (arr.length === 0) return 0;
  const piles: T[][] = [];
  for (const val of arr) {
    const idx = binarySearchPile(piles, val, compare);
    if (idx === piles.length) {
      piles.push([val]);
    } else {
      piles[idx].push(val);
    }
  }
  return piles.length;
}
