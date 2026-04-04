export class SubsetSumDP {
  private nums: number[];

  constructor(nums: number[]) {
    this.nums = nums;
  }

  canAchieve(target: number): boolean {
    const dp = new Array(target + 1).fill(false);
    dp[0] = true;
    for (const n of this.nums) {
      for (let j = target; j >= n; j--) {
        if (dp[j - n]) dp[j] = true;
      }
    }
    return dp[target];
  }

  countSubsets(target: number): number {
    const dp = new Array(target + 1).fill(0);
    dp[0] = 1;
    for (const n of this.nums) {
      for (let j = target; j >= n; j--) {
        dp[j] += dp[j - n];
      }
    }
    return dp[target];
  }

  findSubset(target: number): number[] | null {
    const n = this.nums.length;
    const dp: boolean[][] = Array.from({ length: n + 1 }, () => new Array(target + 1).fill(false));
    for (let i = 0; i <= n; i++) dp[i][0] = true;
    for (let i = 1; i <= n; i++) {
      const num = this.nums[i - 1];
      for (let j = 0; j <= target; j++) {
        dp[i][j] = dp[i - 1][j];
        if (j >= num && dp[i - 1][j - num]) dp[i][j] = true;
      }
    }
    if (!dp[n][target]) return null;
    const result: number[] = [];
    let j = target;
    for (let i = n; i > 0; i--) {
      if (!dp[i - 1][j]) {
        result.push(this.nums[i - 1]);
        j -= this.nums[i - 1];
      }
    }
    return result;
  }
}
