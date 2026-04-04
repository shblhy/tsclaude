/**
 * Fictitious Play: iterative learning process for Nash equilibrium.
 * Each player plays best response to empirical frequency of opponent's play.
 * Converges to Nash equilibrium for zero-sum games and some others.
 */

export interface FictitiousPlayResult {
  rowMix: number[];
  colMix: number[];
  iterations: number;
}

export function fictitiousPlay(
  A: number[][],
  maxIter: number = 1000
): FictitiousPlayResult {
  const m = A.length;
  const n = A[0].length;

  // Count how many times each action was played
  const rowCounts = Array(m).fill(0);
  const colCounts = Array(n).fill(0);

  // Initialize: each player picks action 0
  let rowAction = 0;
  let colAction = 0;
  rowCounts[rowAction]++;
  colCounts[colAction]++;

  for (let t = 1; t < maxIter; t++) {
    // Row player: best response to current col empirical mix
    rowAction = bestResponseRow(A, colCounts, n);
    // Col player: best response to current row empirical mix (min for zero-sum)
    colAction = bestResponseCol(A, rowCounts, m);

    rowCounts[rowAction]++;
    colCounts[colAction]++;
  }

  const totalRow = rowCounts.reduce((a, b) => a + b, 0);
  const totalCol = colCounts.reduce((a, b) => a + b, 0);

  return {
    rowMix: rowCounts.map((c) => c / totalRow),
    colMix: colCounts.map((c) => c / totalCol),
    iterations: maxIter,
  };
}

/** Row player picks action maximizing expected payoff against col mix. */
function bestResponseRow(A: number[][], colCounts: number[], n: number): number {
  const total = colCounts.reduce((a, b) => a + b, 0);
  let best = 0;
  let bestVal = -Infinity;
  for (let i = 0; i < A.length; i++) {
    let val = 0;
    for (let j = 0; j < n; j++) {
      val += A[i][j] * colCounts[j] / total;
    }
    if (val > bestVal) { bestVal = val; best = i; }
  }
  return best;
}

/** Col player picks action minimizing expected payoff (zero-sum assumption). */
function bestResponseCol(A: number[][], rowCounts: number[], m: number): number {
  const total = rowCounts.reduce((a, b) => a + b, 0);
  let best = 0;
  let bestVal = Infinity;
  for (let j = 0; j < A[0].length; j++) {
    let val = 0;
    for (let i = 0; i < m; i++) {
      val += A[i][j] * rowCounts[i] / total;
    }
    if (val < bestVal) { bestVal = val; best = j; }
  }
  return best;
}
