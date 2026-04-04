/**
 * Longest Common Subsequence via full DP matrix.
 * Returns the DP table for flexibility.
 */
export function lcsMatrix(a: string, b: string): number[][] {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  return dp;
}

export function lcsLength(a: string, b: string): number {
  const dp = lcsMatrix(a, b);
  return dp[a.length][b.length];
}

export function lcsString(a: string, b: string): string {
  const dp = lcsMatrix(a, b);
  let i = a.length;
  let j = b.length;
  const result: string[] = [];

  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      result.push(a[i - 1]);
      i--;
      j--;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  return result.reverse().join('');
}
