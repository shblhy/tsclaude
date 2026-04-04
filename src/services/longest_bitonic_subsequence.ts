/**
 * Longest Bitonic Subsequence
 * A bitonic subsequence first increases then decreases (or purely one direction).
 * Uses LIS from left and LDS from right DP. O(n^2) time.
 */
export class LongestBitonicSubsequence {
  private arr: number[];

  constructor(arr: number[]) {
    this.arr = arr;
  }

  length(): number {
    const n = this.arr.length;
    if (n === 0) return 0;

    // lis[i]: length of strictly increasing subsequence ending at i
    const lis = new Array<number>(n).fill(1);
    for (let i = 1; i < n; i++) {
      for (let j = 0; j < i; j++) {
        if (this.arr[j] < this.arr[i]) {
          lis[i] = Math.max(lis[i], lis[j] + 1);
        }
      }
    }

    // lds[i]: length of strictly decreasing subsequence starting at i
    const lds = new Array<number>(n).fill(1);
    for (let i = n - 2; i >= 0; i--) {
      for (let j = i + 1; j < n; j++) {
        if (this.arr[i] > this.arr[j]) {
          lds[i] = Math.max(lds[i], lds[j] + 1);
        }
      }
    }

    // Bitonic length at peak i = lis[i] + lds[i] - 1
    let maxLen = 1;
    for (let i = 0; i < n; i++) {
      maxLen = Math.max(maxLen, lis[i] + lds[i] - 1);
    }
    return maxLen;
  }
}
