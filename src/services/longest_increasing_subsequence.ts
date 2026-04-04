/**
 * 最长递增子序列（LIS）
 *
 * 经典动态规划算法：
 * - O(n log n) 使用 patience sorting（二分搜索）
 * - 支持返回长度或实际子序列
 */

export function lis(nums: number[]): number {
  if (nums.length === 0) return 0;
  const tails: number[] = [];

  for (const num of nums) {
    let lo = 0, hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < num) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = num;
  }
  return tails.length;
}

export function lisSequence(nums: number[]): number[] {
  if (nums.length === 0) return [];
  const n = nums.length;
  const dp = new Array(n).fill(1);
  const prev = new Array(n).fill(-1);

  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
        dp[i] = dp[j] + 1;
        prev[i] = j;
      }
    }
  }

  let maxLen = 0, endIdx = 0;
  for (let i = 0; i < n; i++) {
    if (dp[i] > maxLen) { maxLen = dp[i]; endIdx = i; }
  }

  const result: number[] = [];
  for (let i = endIdx; i !== -1; i = prev[i]) {
    result.unshift(nums[i]);
  }
  return result;
}
