/**
 * Longest Palindromic Subsequence (LPS).
 * Uses DP: lps(s) = lps of reverse of s via LCS. O(n^2) time and space.
 */

/** Return the length of the longest palindromic subsequence. */
export function lpsLength(s: string): number {
  const n = s.length;
  if (n === 0) return 0;
  // dp[i][j] = LPS length for s[i..j]
  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dp[i][i] = 1;
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      if (s[i] === s[j]) {
        dp[i][j] = (len === 2 ? 0 : dp[i + 1][j - 1]) + 2;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp[0][n - 1];
}

/** Return one longest palindromic subsequence string. */
export function lps(s: string): string {
  const n = s.length;
  if (n === 0) return '';
  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dp[i][i] = 1;
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      if (s[i] === s[j]) {
        dp[i][j] = (len === 2 ? 0 : dp[i + 1][j - 1]) + 2;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);
      }
    }
  }
  // Reconstruct
  function reconstruct(i: number, j: number): string {
    if (i > j) return '';
    if (i === j) return s[i];
    if (s[i] === s[j]) return s[i] + reconstruct(i + 1, j - 1) + s[j];
    if (dp[i + 1][j] > dp[i][j - 1]) return reconstruct(i + 1, j);
    return reconstruct(i, j - 1);
  }
  return reconstruct(0, n - 1);
}
