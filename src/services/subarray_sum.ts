/**
 * Subarray Sum algorithms.
 * subarraySum: count subarrays with sum = k using prefix sums. O(n).
 * maxSubarraySum: Kadane's algorithm for max subarray. O(n).
 * minSubarrayLen: sliding window for minimum length >= target. O(n).
 * subarraySumEqualsK: return all [i,j] index pairs summing to k. O(n).
 */

/** Count number of contiguous subarrays that sum to k. O(n). */
export function subarraySum(nums: number[], k: number): number {
  const prefixCount = new Map<number, number>();
  prefixCount.set(0, 1);
  let count = 0;
  let prefix = 0;
  for (const n of nums) {
    prefix += n;
    count += (prefixCount.get(prefix - k) ?? 0);
    prefixCount.set(prefix, (prefixCount.get(prefix) ?? 0) + 1);
  }
  return count;
}

/** Maximum subarray sum (Kadane's algorithm). O(n). */
export function maxSubarraySum(nums: number[]): number {
  let maxSum = -Infinity;
  let cur = 0;
  for (const n of nums) {
    cur = Math.max(n, cur + n);
    maxSum = Math.max(maxSum, cur);
  }
  return maxSum;
}

/**
 * Minimum length contiguous subarray with sum >= target.
 * Returns 0 if no such subarray exists. O(n) sliding window.
 */
export function minSubarrayLen(target: number, nums: number[]): number {
  let left = 0;
  let sum = 0;
  let minLen = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {
      minLen = Math.min(minLen, right - left + 1);
      sum -= nums[left++];
    }
  }
  return minLen === Infinity ? 0 : minLen;
}

/**
 * Return all [startIndex, endIndex] pairs (inclusive) of subarrays summing to k.
 * O(n^2) via prefix sums with position tracking.
 */
export function subarraySumEqualsK(nums: number[], k: number): [number, number][] {
  const result: [number, number][] = [];
  const prefixMap = new Map<number, number[]>();
  prefixMap.set(0, [-1]);
  let prefix = 0;
  for (let i = 0; i < nums.length; i++) {
    prefix += nums[i];
    const starts = prefixMap.get(prefix - k);
    if (starts) {
      for (const s of starts) {
        result.push([s + 1, i]);
      }
    }
    if (!prefixMap.has(prefix)) prefixMap.set(prefix, []);
    prefixMap.get(prefix)!.push(i);
  }
  return result;
}
