/**
 * Jump Game algorithms.
 * Given an array where each element represents the max jump length from that position.
 */

/** Determine if the last index is reachable from index 0. O(n) greedy. */
export function canJump(nums: number[]): boolean {
  let maxReach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > maxReach) return false;
    maxReach = Math.max(maxReach, i + nums[i]);
  }
  return true;
}

/** Minimum number of jumps to reach the last index. Returns -1 if unreachable. O(n). */
export function minJumps(nums: number[]): number {
  const n = nums.length;
  if (n <= 1) return 0;
  let jumps = 0;
  let currentEnd = 0;
  let farthest = 0;
  for (let i = 0; i < n - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === currentEnd) {
      if (farthest <= currentEnd) return -1;
      jumps++;
      currentEnd = farthest;
      if (currentEnd >= n - 1) break;
    }
  }
  return jumps;
}

/** Return the maximum index reachable from index 0. O(n). */
export function maxReachableIndex(nums: number[]): number {
  let maxReach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > maxReach) break;
    maxReach = Math.max(maxReach, i + nums[i]);
  }
  return Math.min(maxReach, nums.length - 1);
}
