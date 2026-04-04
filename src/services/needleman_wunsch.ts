/**
 * Needleman-Wunsch global sequence alignment.
 * Returns optimal alignment score and aligned strings with gap character '-'.
 */
export interface NWResult {
  score: number;
  aligned1: string;
  aligned2: string;
}

export function needlemanWunsch(
  seq1: string,
  seq2: string,
  match: number = 1,
  mismatch: number = -1,
  gap: number = -1
): NWResult {
  const m = seq1.length, n = seq2.length;
  // DP table
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i * gap;
  for (let j = 0; j <= n; j++) dp[0][j] = j * gap;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const s = seq1[i - 1] === seq2[j - 1] ? match : mismatch;
      dp[i][j] = Math.max(
        dp[i - 1][j - 1] + s,
        dp[i - 1][j] + gap,
        dp[i][j - 1] + gap
      );
    }
  }

  // Traceback
  let a1 = '', a2 = '';
  let i = m, j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const s = seq1[i - 1] === seq2[j - 1] ? match : mismatch;
      if (dp[i][j] === dp[i - 1][j - 1] + s) {
        a1 = seq1[i - 1] + a1;
        a2 = seq2[j - 1] + a2;
        i--; j--;
        continue;
      }
    }
    if (i > 0 && (j === 0 || dp[i][j] === dp[i - 1][j] + gap)) {
      a1 = seq1[i - 1] + a1;
      a2 = '-' + a2;
      i--;
    } else {
      a1 = '-' + a1;
      a2 = seq2[j - 1] + a2;
      j--;
    }
  }

  return { score: dp[m][n], aligned1: a1, aligned2: a2 };
}
