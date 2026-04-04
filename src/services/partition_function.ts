// Partition Function: counting integer partitions
// p(n) = number of ways to write n as ordered sum of positive integers (order doesn't matter)

// Using pentagonal number theorem for efficient computation:
// p(n) = sum_{k!=0} (-1)^(k+1) * p(n - k*(3k-1)/2)
export function partitionCount(n: number): number {
  const p = new Array(n + 1).fill(0);
  p[0] = 1;
  for (let i = 1; i <= n; i++) {
    let k = 1;
    while (true) {
      const g1 = k * (3 * k - 1) / 2;
      const g2 = k * (3 * k + 1) / 2;
      if (g1 > i) break;
      p[i] += (k % 2 === 1 ? 1 : -1) * p[i - g1];
      if (g2 <= i) p[i] += (k % 2 === 1 ? 1 : -1) * p[i - g2];
      k++;
    }
  }
  return p[n];
}

export function partitionCountMod(n: number, mod: number): number {
  const p = new Array(n + 1).fill(0);
  p[0] = 1;
  for (let i = 1; i <= n; i++) {
    let k = 1;
    while (true) {
      const g1 = k * (3 * k - 1) / 2;
      const g2 = k * (3 * k + 1) / 2;
      if (g1 > i) break;
      p[i] = ((p[i] + (k % 2 === 1 ? 1 : -1) * p[i - g1]) % mod + mod) % mod;
      if (g2 <= i) p[i] = ((p[i] + (k % 2 === 1 ? 1 : -1) * p[i - g2]) % mod + mod) % mod;
      k++;
    }
  }
  return p[n];
}

// p(n, k) = partitions of n into exactly k positive parts
// Recurrence: p(n, k) = p(n-1, k-1) + p(n-k, k)
export function partitionsIntoKParts(n: number, k: number): number {
  if (k > n || k <= 0) return 0;
  if (k === n) return 1;
  // dp[i][j] = partitions of i into exactly j parts
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(k + 1).fill(0));
  dp[0][0] = 1;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= Math.min(i, k); j++) {
      dp[i][j] = dp[i-1][j-1]; // add a part of size 1
      if (i - j >= 0) dp[i][j] += dp[i-j][j]; // increase smallest part by 1
    }
  }
  return dp[n][k];
}
