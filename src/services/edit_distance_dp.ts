export type EditOp = { type: "insert" | "delete" | "replace" | "match"; char?: string };

export class EditDistanceDP {
  constructor(
    private insertCost = 1,
    private deleteCost = 1,
    private replaceCost = 1
  ) {}

  compute(s: string, t: string): number {
    const m = s.length, n = t.length;
    const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
      Array.from({ length: n + 1 }, (_, j) => {
        if (i === 0) return j * this.insertCost;
        if (j === 0) return i * this.deleteCost;
        return 0;
      })
    );
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (s[i - 1] === t[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = Math.min(
            dp[i - 1][j] + this.deleteCost,
            dp[i][j - 1] + this.insertCost,
            dp[i - 1][j - 1] + this.replaceCost
          );
        }
      }
    }
    return dp[m][n];
  }

  getOperations(s: string, t: string): EditOp[] {
    const m = s.length, n = t.length;
    const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
      Array.from({ length: n + 1 }, (_, j) => {
        if (i === 0) return j;
        if (j === 0) return i;
        return 0;
      })
    );
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (s[i - 1] === t[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + 1);
        }
      }
    }
    const ops: EditOp[] = [];
    let i = m, j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && s[i - 1] === t[j - 1]) {
        ops.unshift({ type: "match", char: s[i - 1] });
        i--; j--;
      } else if (j > 0 && (i === 0 || dp[i][j - 1] <= dp[i - 1][j] && dp[i][j - 1] <= dp[i - 1][j - 1])) {
        ops.unshift({ type: "insert", char: t[j - 1] });
        j--;
      } else if (i > 0 && (j === 0 || dp[i - 1][j] <= dp[i][j - 1] && dp[i - 1][j] <= dp[i - 1][j - 1])) {
        ops.unshift({ type: "delete", char: s[i - 1] });
        i--;
      } else {
        ops.unshift({ type: "replace", char: t[j - 1] });
        i--; j--;
      }
    }
    return ops;
  }
}
