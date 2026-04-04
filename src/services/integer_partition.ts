/** Integer partition: count and enumerate ways to write n as ordered sum of positive integers */

/** Count the number of partitions of n using dynamic programming */
export function countPartitions(n: number): number {
  const dp = new Array(n + 1).fill(0);
  dp[0] = 1;
  for (let k = 1; k <= n; k++) {
    for (let i = k; i <= n; i++) {
      dp[i] += dp[i - k];
    }
  }
  return dp[n];
}

/** List all partitions of n in lexicographically descending order */
export function listPartitions(n: number): number[][] {
  const result: number[][] = [];

  function backtrack(remaining: number, maxPart: number, current: number[]): void {
    if (remaining === 0) {
      result.push([...current]);
      return;
    }
    for (let k = Math.min(remaining, maxPart); k >= 1; k--) {
      current.push(k);
      backtrack(remaining - k, k, current);
      current.pop();
    }
  }

  backtrack(n, n, []);
  return result;
}

/** Compute the conjugate (transpose) of a partition represented as descending parts */
export function conjugatePartition(partition: number[]): number[] {
  if (partition.length === 0) return [];
  const maxVal = partition[0];
  const conj: number[] = [];
  for (let col = 1; col <= maxVal; col++) {
    let count = 0;
    for (const part of partition) {
      if (part >= col) count++;
      else break;
    }
    conj.push(count);
  }
  return conj;
}
