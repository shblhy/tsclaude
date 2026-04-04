/**
 * SuffixArraySaIs - Suffix array construction with O(n log n) sort-based approach.
 * Builds lexicographically sorted array of suffix starting positions.
 * Includes LCP array construction and binary search for pattern counting.
 */

/** Build suffix array using O(n log n) prefix doubling */
export function buildSuffixArray(s: string): number[] {
  const n = s.length;
  if (n === 0) return [];
  if (n === 1) return [0];

  // Initial ranking based on characters
  let rank = s.split('').map(c => c.charCodeAt(0));
  const sa = Array.from({ length: n }, (_, i) => i);
  const tmp = new Array(n).fill(0);

  for (let gap = 1; gap < n; gap *= 2) {
    const r = rank;
    const compare = (a: number, b: number) => {
      if (r[a] !== r[b]) return r[a] - r[b];
      const ra = a + gap < n ? r[a + gap] : -1;
      const rb = b + gap < n ? r[b + gap] : -1;
      return ra - rb;
    };
    sa.sort(compare);
    // Compute new ranks
    tmp[sa[0]] = 0;
    for (let i = 1; i < n; i++) {
      tmp[sa[i]] = tmp[sa[i - 1]] + (compare(sa[i - 1], sa[i]) < 0 ? 1 : 0);
    }
    rank = [...tmp];
    if (rank[sa[n - 1]] === n - 1) break; // all ranks unique
  }
  return sa;
}

/** Build LCP array using Kasai's algorithm */
export function lcpArray(s: string, sa: number[]): number[] {
  const n = s.length;
  const rank = new Array(n).fill(0);
  for (let i = 0; i < n; i++) rank[sa[i]] = i;
  const lcp = new Array(n).fill(0);
  let h = 0;
  for (let i = 0; i < n; i++) {
    if (rank[i] > 0) {
      const j = sa[rank[i] - 1];
      while (i + h < n && j + h < n && s[i + h] === s[j + h]) h++;
      lcp[rank[i]] = h;
      if (h > 0) h--;
    }
  }
  return lcp;
}

/** Count occurrences of pattern in text using binary search on suffix array */
export function countOccurrences(text: string, sa: number[], pattern: string): number {
  const n = text.length;
  const m = pattern.length;

  const compare = (idx: number, isLower: boolean) => {
    const suffix = text.slice(idx, idx + m);
    if (suffix < pattern) return -1;
    if (suffix > pattern) return 1;
    return 0;
  };

  // Find lower bound
  let lo = 0, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const cmp = compare(sa[mid], true);
    if (cmp < 0) lo = mid + 1;
    else hi = mid;
  }
  const left = lo;

  // Find upper bound
  lo = 0; hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const cmp = compare(sa[mid], false);
    if (cmp <= 0) lo = mid + 1;
    else hi = mid;
  }
  return lo - left;
}
