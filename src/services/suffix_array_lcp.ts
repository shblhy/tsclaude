/** Suffix Array with LCP using O(n log n) construction and Kasai's O(n) LCP algorithm */

/** Build suffix array using O(n log n) prefix doubling */
function buildSA(s: string): number[] {
  const n = s.length;
  if (n === 0) return [];
  let rank = Array.from(s, c => c.charCodeAt(0));
  let sa = Array.from({ length: n }, (_, i) => i);
  let tmp = new Array<number>(n);

  for (let gap = 1; gap < n; gap *= 2) {
    const r = rank.slice();
    sa.sort((a, b) => {
      if (r[a] !== r[b]) return r[a] - r[b];
      const ra = a + gap < n ? r[a + gap] : -1;
      const rb = b + gap < n ? r[b + gap] : -1;
      return ra - rb;
    });
    tmp[sa[0]] = 0;
    for (let i = 1; i < n; i++) {
      const prev = sa[i - 1], cur = sa[i];
      const sameFirst = r[prev] === r[cur];
      const prevNext = prev + gap < n ? r[prev + gap] : -1;
      const curNext = cur + gap < n ? r[cur + gap] : -1;
      tmp[cur] = tmp[prev] + (sameFirst && prevNext === curNext ? 0 : 1);
    }
    rank = tmp.slice();
    if (rank[sa[n - 1]] === n - 1) break;
  }
  return sa;
}

/** Kasai's algorithm for LCP array in O(n) */
function buildLCP(s: string, sa: number[]): number[] {
  const n = s.length;
  if (n === 0) return [];
  const rank = new Array<number>(n);
  for (let i = 0; i < n; i++) rank[sa[i]] = i;
  const lcp = new Array<number>(n).fill(0);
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

export function buildSuffixArrayLCP(s: string): { sa: number[]; lcp: number[] } {
  const sa = buildSA(s);
  const lcp = buildLCP(s, sa);
  return { sa, lcp };
}

/** Longest repeated substring using max LCP value */
export function longestRepeatedSubstring(s: string): string {
  const { sa, lcp } = buildSuffixArrayLCP(s);
  let maxLen = 0, maxIdx = 0;
  for (let i = 1; i < lcp.length; i++) {
    if (lcp[i] > maxLen) { maxLen = lcp[i]; maxIdx = sa[i]; }
  }
  return s.slice(maxIdx, maxIdx + maxLen);
}

/** Longest common substring of two strings via generalized suffix array */
export function longestCommonSubstring(s1: string, s2: string): string {
  const sep = "\0"; // sentinel
  const s = s1 + sep + s2;
  const n1 = s1.length;
  const { sa, lcp } = buildSuffixArrayLCP(s);
  let best = 0, bestPos = 0;
  for (let i = 1; i < sa.length; i++) {
    const a = sa[i - 1], b = sa[i];
    const inS1a = a < n1, inS1b = b < n1;
    if (inS1a !== inS1b && lcp[i] > best) {
      best = lcp[i];
      bestPos = Math.min(a, b) < n1 ? Math.min(a, b) : Math.max(a, b) - n1 - 1;
      bestPos = inS1a ? a : b;
      if (bestPos >= n1) bestPos -= n1 + 1;
    }
  }
  return s1.slice(bestPos, bestPos + best);
}
