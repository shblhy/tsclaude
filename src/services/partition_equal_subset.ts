/**
 * Partition Equal Subset Sum
 * Determine if array can be split into two subsets with equal sum.
 * Uses 0/1 knapsack DP with bitset optimization. O(n * sum) time.
 */
export class PartitionEqualSubset {
  private nums: number[];

  constructor(nums: number[]) {
    this.nums = nums;
  }

  canPartition(): boolean {
    if (this.nums.length === 0) return true;
    const total = this.nums.reduce((a, b) => a + b, 0);
    if (total % 2 !== 0) return false;
    const target = total / 2;
    const dp = new Array<boolean>(target + 1).fill(false);
    dp[0] = true;
    for (const num of this.nums) {
      for (let j = target; j >= num; j--) {
        dp[j] = dp[j] || dp[j - num];
      }
    }
    return dp[target];
  }

  /** Return the two subsets if partition exists, null otherwise */
  getPartition(): [number[], number[]] | null {
    if (this.nums.length === 0) return [[], []];
    const total = this.nums.reduce((a, b) => a + b, 0);
    if (total % 2 !== 0) return null;
    const target = total / 2;
    const n = this.nums.length;

    // 2D DP for backtracking
    const dp: boolean[][] = Array.from({ length: n + 1 }, () =>
      new Array<boolean>(target + 1).fill(false)
    );
    for (let i = 0; i <= n; i++) dp[i][0] = true;

    for (let i = 1; i <= n; i++) {
      for (let j = 0; j <= target; j++) {
        dp[i][j] = dp[i - 1][j];
        if (j >= this.nums[i - 1]) {
          dp[i][j] = dp[i][j] || dp[i - 1][j - this.nums[i - 1]];
        }
      }
    }

    if (!dp[n][target]) return null;

    // Backtrack
    const subset1: number[] = [];
    let rem = target;
    for (let i = n; i > 0; i--) {
      if (!dp[i - 1][rem]) {
        subset1.push(this.nums[i - 1]);
        rem -= this.nums[i - 1];
      }
    }
    const inSubset1 = new Set<number>();
    const tempNums = [...this.nums];
    for (const v of subset1) {
      const idx = tempNums.indexOf(v);
      inSubset1.add(idx);
      tempNums[idx] = NaN;
    }
    const subset2 = this.nums.filter((_, i) => !inSubset1.has(i));
    return [subset1, subset2];
  }
}
