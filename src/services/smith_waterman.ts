/**
 * Smith-Waterman local sequence alignment.
 * Finds the highest-scoring local alignment between two sequences.
 */
export interface SWResult {
  score: number;
  aligned1: string;
  aligned2: string;
  startI: number; // end row of best alignment in seq1
  startJ: number; // end col of best alignment in seq2
}

export function smithWaterman(
  seq1: string,
  seq2: string,
  match: number = 1,
  mismatch: number = -1,
  gap: number = -1
): SWResult {
  const m = seq1.length, n = seq2.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  let bestScore = 0, bestI = 0, bestJ = 0;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const s = seq1[i - 1] === seq2[j - 1] ? match : mismatch;
      dp[i][j] = Math.max(
        0,
        dp[i - 1][j - 1] + s,
        dp[i - 1][j] + gap,
        dp[i][j - 1] + gap
      );
      if (dp[i][j] > bestScore) { bestScore = dp[i][j]; bestI = i; bestJ = j; }
    }
  }

  if (bestScore === 0) return { score: 0, aligned1: '', aligned2: '', startI: 0, startJ: 0 };

  // Traceback from bestI, bestJ until dp[i][j] === 0
  let a1 = '', a2 = '';
  let i = bestI, j = bestJ;
  while (i > 0 && j > 0 && dp[i][j] > 0) {
    const s = seq1[i - 1] === seq2[j - 1] ? match : mismatch;
    if (dp[i][j] === dp[i - 1][j - 1] + s) {
      a1 = seq1[i - 1] + a1;
      a2 = seq2[j - 1] + a2;
      i--; j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + gap) {
      a1 = seq1[i - 1] + a1;
      a2 = '-' + a2;
      i--;
    } else {
      a1 = '-' + a1;
      a2 = seq2[j - 1] + a2;
      j--;
    }
  }

  return { score: bestScore, aligned1: a1, aligned2: a2, startI: bestI, startJ: bestJ };
}
