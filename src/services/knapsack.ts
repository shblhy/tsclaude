export function knapsack(items: {weight: number; value: number}[], capacity: number): number {
  const n = items.length;
  const dp = Array.from({ length: n+1 }, () => new Array(capacity+1).fill(0));
  for (let i = 1; i <= n; i++) {
    const { weight: w, value: v } = items[i-1];
    for (let c = 0; c <= capacity; c++) {
      dp[i][c] = dp[i-1][c];
      if (w <= c) dp[i][c] = Math.max(dp[i][c], dp[i-1][c-w] + v);
    }
  }
  return dp[n][capacity];
}
