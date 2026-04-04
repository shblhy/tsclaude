/**
 * Flash Sort - distribution-based sorting algorithm by K. Neubert (1998)
 * Classifies elements into m buckets, permutes in-place, then insertion-sorts.
 * Time: O(n) average for uniform distributions, Space: O(m)
 */
export function flashSort(arr: number[]): number[] {
  const a = [...arr];
  const n = a.length;
  if (n <= 1) return a;

  const m = Math.max(2, Math.floor(0.45 * n));

  let minVal = a[0];
  let maxVal = a[0];
  for (let i = 1; i < n; i++) {
    if (a[i] < minVal) minVal = a[i];
    if (a[i] > maxVal) maxVal = a[i];
  }

  if (minVal === maxVal) return a; // all same

  // Count elements in each class
  const L = new Array<number>(m).fill(0);
  const c = (m - 1) / (maxVal - minVal);
  const getClass = (v: number) => Math.min(m - 1, Math.floor(c * (v - minVal)));

  for (let i = 0; i < n; i++) L[getClass(a[i])]++;

  // Prefix sums to get upper bounds
  const upper = new Array<number>(m);
  upper[0] = L[0];
  for (let k = 1; k < m; k++) upper[k] = upper[k - 1] + L[k];

  // Permutation (cycle-leader style)
  let count = 0;
  let i = 0;
  while (count < n - 1 && i < n) {
    let k = getClass(a[i]);
    while (i < upper[k] - 1 || k !== getClass(a[i])) {
      // find right class for current a[i]
      k = getClass(a[i]);
      if (i >= upper[k]) { i++; break; }
      const swapIdx = --upper[k];
      if (swapIdx === i) break;
      [a[i], a[swapIdx]] = [a[swapIdx], a[i]];
      count++;
      k = getClass(a[i]);
    }
    i++;
  }

  // Final insertion sort
  for (let j = 1; j < n; j++) {
    const key = a[j];
    let p = j - 1;
    while (p >= 0 && a[p] > key) {
      a[p + 1] = a[p];
      p--;
    }
    a[p + 1] = key;
  }

  return a;
}
