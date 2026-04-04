/**
 * Pancake Sorting
 *
 * Sort an array using only prefix reversals (flips).
 * Each flip reverses arr[0..k-1].
 * Uses at most 2*(n-1) flips.
 */

/** Reverse the first k elements of arr (returns new array) */
export function pancakeFlip(arr: number[], k: number): number[] {
  const a = [...arr];
  let lo = 0;
  let hi = k - 1;
  while (lo < hi) {
    [a[lo], a[hi]] = [a[hi], a[lo]];
    lo++;
    hi--;
  }
  return a;
}

/** In-place flip helper */
function flipInPlace(arr: number[], k: number): void {
  let lo = 0;
  let hi = k - 1;
  while (lo < hi) {
    [arr[lo], arr[hi]] = [arr[hi], arr[lo]];
    lo++;
    hi--;
  }
}

/**
 * Sort array using pancake sort.
 * Returns sorted array (does not mutate input).
 */
export function pancakeSort(arr: number[]): number[] {
  const a = [...arr];
  for (let size = a.length; size > 1; size--) {
    // Find max in a[0..size-1]
    let maxIdx = 0;
    for (let i = 1; i < size; i++) {
      if (a[i] > a[maxIdx]) maxIdx = i;
    }
    if (maxIdx === size - 1) continue; // already in place
    // Bring max to front
    if (maxIdx !== 0) flipInPlace(a, maxIdx + 1);
    // Move max to its final position
    flipInPlace(a, size);
  }
  return a;
}

export interface PancakeSortResult {
  sorted: number[];
  flips: number[]; // sequence of flip sizes
}

/**
 * Sort and record each flip performed.
 */
export function pancakeSortSteps(arr: number[]): PancakeSortResult {
  const a = [...arr];
  const flips: number[] = [];

  for (let size = a.length; size > 1; size--) {
    let maxIdx = 0;
    for (let i = 1; i < size; i++) {
      if (a[i] > a[maxIdx]) maxIdx = i;
    }
    if (maxIdx === size - 1) continue;
    if (maxIdx !== 0) {
      flipInPlace(a, maxIdx + 1);
      flips.push(maxIdx + 1);
    }
    flipInPlace(a, size);
    flips.push(size);
  }

  return { sorted: a, flips };
}
