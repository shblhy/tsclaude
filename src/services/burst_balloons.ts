export class BurstBalloons {
  maxCoins(nums: number[]): number {
    if (nums.length === 0) return 0;
    const arr = [1, ...nums, 1];
    const n = arr.length;
    const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let len = 2; len < n; len++) {
      for (let i = 0; i < n - len; i++) {
        const j = i + len;
        for (let k = i + 1; k < j; k++) {
          const val = dp[i][k] + dp[k][j] + arr[i] * arr[k] * arr[j];
          if (val > dp[i][j]) dp[i][j] = val;
        }
      }
    }
    return dp[0][n - 1];
  }
}
