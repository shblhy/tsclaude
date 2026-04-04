/**
 * Gotoh algorithm for global alignment with affine gap penalties.
 * Gap cost = gapOpen + (k-1) * gapExtend for a gap of length k.
 * Uses three DP matrices: M (match), X (gap in seq1), Y (gap in seq2).
 */
export interface GotohResult {
  score: number;
  aligned1: string;
  aligned2: string;
}

const NEG_INF = -1e15;

export function gotohAffineGap(
  seq1: string,
  seq2: string,
  match: number = 1,
  mismatch: number = -1,
  gapOpen: number = -2,
  gapExtend: number = -0.5
): GotohResult {
  const m = seq1.length, n = seq2.length;
  // M[i][j]: best score ending with match/mismatch at (i,j)
  // X[i][j]: best score ending with gap in seq2 (deletion from seq1)
  // Y[i][j]: best score ending with gap in seq1 (insertion from seq2)
  const M: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(NEG_INF));
  const X: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(NEG_INF));
  const Y: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(NEG_INF));

  M[0][0] = 0;
  for (let i = 1; i <= m; i++) X[i][0] = gapOpen + (i - 1) * gapExtend;
  for (let j = 1; j <= n; j++) Y[0][j] = gapOpen + (j - 1) * gapExtend;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const s = seq1[i - 1] === seq2[j - 1] ? match : mismatch;
      const mBest = Math.max(M[i-1][j-1], X[i-1][j-1], Y[i-1][j-1]);
      M[i][j] = mBest === NEG_INF ? NEG_INF : mBest + s;
      X[i][j] = Math.max(
        M[i-1][j] === NEG_INF ? NEG_INF : M[i-1][j] + gapOpen,
        X[i-1][j] === NEG_INF ? NEG_INF : X[i-1][j] + gapExtend
      );
      Y[i][j] = Math.max(
        M[i][j-1] === NEG_INF ? NEG_INF : M[i][j-1] + gapOpen,
        Y[i][j-1] === NEG_INF ? NEG_INF : Y[i][j-1] + gapExtend
      );
    }
  }

  const score = Math.max(M[m][n], X[m][n], Y[m][n]);

  // Traceback
  type State = 'M' | 'X' | 'Y';
  let state: State = score === M[m][n] ? 'M' : score === X[m][n] ? 'X' : 'Y';
  let a1 = '', a2 = '';
  let i = m, j = n;

  while (i > 0 || j > 0) {
    if (state === 'M' && i > 0 && j > 0) {
      a1 = seq1[i-1] + a1; a2 = seq2[j-1] + a2;
      const prev = Math.max(M[i-1][j-1], X[i-1][j-1], Y[i-1][j-1]);
      state = prev === M[i-1][j-1] ? 'M' : prev === X[i-1][j-1] ? 'X' : 'Y';
      i--; j--;
    } else if (state === 'X' && i > 0) {
      a1 = seq1[i-1] + a1; a2 = '-' + a2;
      state = X[i][j] === (M[i-1][j] === NEG_INF ? NEG_INF : M[i-1][j] + gapOpen) ? 'M' : 'X';
      i--;
    } else if (state === 'Y' && j > 0) {
      a1 = '-' + a1; a2 = seq2[j-1] + a2;
      state = Y[i][j] === (M[i][j-1] === NEG_INF ? NEG_INF : M[i][j-1] + gapOpen) ? 'M' : 'Y';
      j--;
    } else if (i > 0) {
      a1 = seq1[i-1] + a1; a2 = '-' + a2; i--;
    } else {
      a1 = '-' + a1; a2 = seq2[j-1] + a2; j--;
    }
  }

  return { score, aligned1: a1, aligned2: a2 };
}
