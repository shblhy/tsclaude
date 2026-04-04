/**
 * Word Break problem using dynamic programming.
 * wordBreak: O(n^2) DP to determine if string can be segmented.
 * wordBreakAll: backtracking with memoization to find all segmentations.
 */

/** Return true if s can be segmented into words from wordDict. */
export function wordBreak(s: string, wordDict: string[]): boolean {
  const wordSet = new Set(wordDict);
  const n = s.length;
  const dp = new Array(n + 1).fill(false);
  dp[0] = true;
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && wordSet.has(s.slice(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[n];
}

/** Return all segmentations of s using words from wordDict. */
export function wordBreakAll(s: string, wordDict: string[]): string[] {
  const wordSet = new Set(wordDict);
  const memo = new Map<number, string[]>();

  function backtrack(start: number): string[] {
    if (memo.has(start)) return memo.get(start)!;
    if (start === s.length) return [''];
    const results: string[] = [];
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end);
      if (wordSet.has(word)) {
        const rest = backtrack(end);
        for (const suffix of rest) {
          results.push(suffix === '' ? word : word + ' ' + suffix);
        }
      }
    }
    memo.set(start, results);
    return results;
  }

  return backtrack(0);
}
