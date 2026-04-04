/**
 * LongestCommonSubsequence - 最长公共子序列（LCS）
 *
 * 经典动态规划算法，支持：
 * - 计算 LCS 长度 O(mn)
 * - 回溯还原 LCS 字符串
 */

export class LongestCommonSubsequence {
  /** 计算两字符串的 LCS 长度 */
  static length(a: string, b: string): number {
    const m = a.length;
    const n = b.length;
    // Rolling array optimization O(n) space
    let prev = new Array<number>(n + 1).fill(0);
    for (let i = 1; i <= m; i++) {
      const curr = new Array<number>(n + 1).fill(0);
      for (let j = 1; j <= n; j++) {
        if (a[i - 1] === b[j - 1]) {
          curr[j] = prev[j - 1] + 1;
        } else {
          curr[j] = Math.max(prev[j], curr[j - 1]);
        }
      }
      prev = curr;
    }
    return prev[n];
  }

  /** 计算并还原 LCS 字符串 */
  static lcs(a: string, b: string): string {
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
    // Backtrack
    let i = m;
    let j = n;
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
    return result.reverse().join("");
  }
}
