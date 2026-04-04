export interface EditOperation {
  type: 'insert' | 'delete' | 'substitute' | 'match';
  sourceIndex: number;
  targetIndex: number;
  char?: string;
}

export interface EditDistanceResult {
  distance: number;
  matrix: number[][];
  operations: EditOperation[];
}

export function editDistanceMatrix(s: string, t: string): EditDistanceResult {
  const m = s.length;
  const n = t.length;

  // Build DP matrix
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s[i - 1] === t[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack to find operations
  const operations: EditOperation[] = [];
  let i = m;
  let j = n;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && s[i - 1] === t[j - 1]) {
      operations.unshift({ type: 'match', sourceIndex: i - 1, targetIndex: j - 1, char: s[i - 1] });
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      operations.unshift({ type: 'substitute', sourceIndex: i - 1, targetIndex: j - 1, char: t[j - 1] });
      i--;
      j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      operations.unshift({ type: 'delete', sourceIndex: i - 1, targetIndex: j, char: s[i - 1] });
      i--;
    } else {
      operations.unshift({ type: 'insert', sourceIndex: i, targetIndex: j - 1, char: t[j - 1] });
      j--;
    }
  }

  return {
    distance: dp[m][n],
    matrix: dp,
    operations,
  };
}
