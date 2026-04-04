// Stirling Numbers: combinatorial number theory
// First kind: cycle decompositions of permutations
// Second kind: set partition counts
// Bell numbers: total set partitions

// Unsigned Stirling numbers of the first kind: [n,k]
// [n,k] = [n-1,k-1] + (n-1)*[n-1,k]
export function stirlingFirst(n: number, k: number): number {
  if (n === 0 && k === 0) return 1;
  if (n === 0 || k === 0) return 0;
  if (k > n) return 0;
  // Build table
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  dp[0][0] = 1;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= i; j++) {
      dp[i][j] = dp[i-1][j-1] + (i - 1) * dp[i-1][j];
    }
  }
  return dp[n][k];
}

// Stirling numbers of the second kind: S(n,k)
// S(n,k) = S(n-1,k-1) + k*S(n-1,k)
export function stirlingSecond(n: number, k: number): number {
  if (n === 0 && k === 0) return 1;
  if (n === 0 || k === 0) return 0;
  if (k > n) return 0;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(k + 1).fill(0));
  dp[0][0] = 1;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= Math.min(i, k); j++) {
      dp[i][j] = dp[i-1][j-1] + j * dp[i-1][j];
    }
  }
  return dp[n][k];
}

// Bell number B(n) = sum of S(n,k) for k=0..n
export function bellNumber(n: number): number {
  if (n === 0) return 1;
  // Use Bell triangle
  const bell: number[][] = [new Array(n + 1).fill(0)];
  bell[0][0] = 1;
  for (let i = 1; i <= n; i++) {
    bell[i] = new Array(n + 1).fill(0);
    bell[i][0] = bell[i-1][i-1];
    for (let j = 1; j <= i; j++) {
      bell[i][j] = bell[i][j-1] + bell[i-1][j-1];
    }
  }
  return bell[n][0];
}
