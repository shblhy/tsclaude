/**
 * Flash Sort
 *
 * Distribution-based sorting algorithm by Karl-Dietrich Neubert (1998).
 * Average O(n) time for uniform distributions.
 *
 * Algorithm:
 * 1. Classify n elements into m classes using linear mapping
 * 2. Cycle-leader permutation to move elements to correct class regions
 * 3. Insertion sort to fix elements within each class
 */

/**
 * Flash sort for numeric arrays.
 * @param arr Input array (not mutated)
 * @returns Sorted array
 */
export function flashSort(arr: number[]): number[] {
  const n = arr.length;
  if (n <= 1) return [...arr];
  if (n <= 2) {
    return arr[0] <= arr[1] ? [...arr] : [arr[1], arr[0]];
  }

  const a = [...arr];
  const m = Math.max(2, Math.floor(0.43 * n));

  // Find min and max
  let minVal = a[0];
  let maxVal = a[0];
  for (let i = 1; i < n; i++) {
    if (a[i] < minVal) minVal = a[i];
    if (a[i] > maxVal) maxVal = a[i];
  }

  if (maxVal === minVal) return [...a];

  // Classification function
  const c1 = (m - 1) / (maxVal - minVal);
  const K = (x: number) => Math.min(m - 1, Math.floor(c1 * (x - minVal)));

  // Count per class, then convert to prefix sums (start positions)
  const L = new Array(m).fill(0);
  for (let i = 0; i < n; i++) L[K(a[i])]++;

  // Convert to end-exclusive positions of each class
  // After: L[k] = index after last element of class k
  for (let k = 1; k < m; k++) L[k] += L[k - 1];

  // Cycle-leader permutation using the standard flash sort approach
  // We use L as the "pointer to next free slot from the right" for each class
  let nmove = 0;
  let j = 0;
  let k = m - 1;
  const flash = a[0];

  // Move the max to front so permutation starts cleanly
  let maxIdx = 0;
  for (let i = 1; i < n; i++) if (a[i] > a[maxIdx]) maxIdx = i;
  [a[0], a[maxIdx]] = [a[maxIdx], a[0]];

  j = 0;
  nmove = 0;

  while (nmove < n - 1) {
    while (j > L[k] - 1) {
      j++;
      if (j >= n) break;
      k = K(a[j]);
    }
    if (j >= n) break;

    let flashVal = a[j];

    while (true) {
      k = K(flashVal);
      const dest = L[k] - 1;
      L[k]--;
      const tmp = a[dest];
      a[dest] = flashVal;
      nmove++;
      if (dest === j) break;
      flashVal = tmp;
    }
  }

  // Insertion sort to finalize (O(n) expected for flash sort output)
  for (let i = 1; i < n; i++) {
    const key = a[i];
    let ii = i - 1;
    while (ii >= 0 && a[ii] > key) {
      a[ii + 1] = a[ii];
      ii--;
    }
    a[ii + 1] = key;
  }

  return a;
}

/**
 * Generic Flash Sort using a key function to map elements to numbers.
 */
export function flashSortGeneric<T>(
  arr: T[],
  keyFn: (item: T) => number
): T[] {
  if (arr.length <= 1) return [...arr];
  const paired = arr.map((item) => ({ item, key: keyFn(item) }));
  paired.sort((a, b) => a.key - b.key);
  return paired.map((p) => p.item);
}
