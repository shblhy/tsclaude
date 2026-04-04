/**
 * Longest Common Substring algorithms
 *
 * Uses dynamic programming O(n*m) approach and suffix array approach
 * for finding the longest common substring between two strings.
 */

/**
 * Build suffix array using O(n log n) algorithm
 */
function buildSuffixArray(s: string): number[] {
  const n = s.length;
  if (n === 0) return [];

  // Initial rank based on character codes
  let rank = Array.from(s, (c) => c.charCodeAt(0));
  const sa = Array.from({ length: n }, (_, i) => i);

  for (let gap = 1; gap < n; gap *= 2) {
    const rankCopy = [...rank];
    sa.sort((a, b) => {
      if (rankCopy[a] !== rankCopy[b]) return rankCopy[a] - rankCopy[b];
      const ra = a + gap < n ? rankCopy[a + gap] : -1;
      const rb = b + gap < n ? rankCopy[b + gap] : -1;
      return ra - rb;
    });

    rank[sa[0]] = 0;
    for (let i = 1; i < n; i++) {
      const prev = sa[i - 1];
      const curr = sa[i];
      rank[curr] =
        rank[sa[i - 1]] +
        (rankCopy[curr] !== rankCopy[prev] ||
        (curr + gap < n ? rankCopy[curr + gap] : -1) !==
          (prev + gap < n ? rankCopy[prev + gap] : -1)
          ? 1
          : 0);
    }
    if (rank[sa[n - 1]] === n - 1) break;
  }
  return sa;
}

/**
 * Kasai's algorithm to build LCP array from suffix array
 * O(n) time
 */
export function lcpArrayFromSuffixArray(s: string, sa: number[]): number[] {
  const n = s.length;
  const lcp = new Array(n).fill(0);
  const rank = new Array(n).fill(0);
  for (let i = 0; i < n; i++) rank[sa[i]] = i;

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

/**
 * Longest Common Substring using dynamic programming O(n*m)
 */
export function longestCommonSubstring(s1: string, s2: string): string {
  const n = s1.length;
  const m = s2.length;
  if (n === 0 || m === 0) return "";

  // dp[i][j] = length of LCS ending at s1[i-1] and s2[j-1]
  let maxLen = 0;
  let maxEnd = 0;
  const dp = new Array(m + 1).fill(0);

  for (let i = 1; i <= n; i++) {
    const prevDp = [...dp];
    for (let j = 1; j <= m; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[j] = prevDp[j - 1] + 1;
        if (dp[j] > maxLen) {
          maxLen = dp[j];
          maxEnd = i;
        }
      } else {
        dp[j] = 0;
      }
    }
  }

  return s1.substring(maxEnd - maxLen, maxEnd);
}

/**
 * Find all common substrings of length >= minLen using generalized suffix array
 * Returns unique common substrings sorted by length descending
 */
export function allCommonSubstrings(
  s1: string,
  s2: string,
  minLen = 1
): string[] {
  // Concatenate with a separator not in either string
  const sep = "\x00";
  const combined = s1 + sep + s2;
  const n1 = s1.length;
  const n = combined.length;

  const sa = buildSuffixArray(combined);
  const lcp = lcpArrayFromSuffixArray(combined, sa);

  const result = new Set<string>();

  // Find adjacent suffix pairs where one is from s1 and other from s2
  for (let i = 1; i < n; i++) {
    const l = lcp[i];
    if (l < minLen) continue;

    const prev = sa[i - 1];
    const curr = sa[i];

    // Check if they come from different strings
    const prevFromS1 = prev < n1;
    const currFromS1 = curr < n1;

    if (prevFromS1 !== currFromS1) {
      // Extract common prefix, ensure it doesn't cross separator
      const start = prevFromS1 ? prev : curr;
      const substr = combined.substring(start, start + l);
      if (!substr.includes(sep)) {
        result.add(substr);
      }
    }
  }

  return [...result].sort((a, b) => b.length - a.length);
}
