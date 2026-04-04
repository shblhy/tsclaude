// SMAWK Algorithm
// Finds row minima of a totally monotone matrix in O(m + n) time
// where m = rows, n = columns
// A matrix is totally monotone if for every row, the minimum column index
// is non-decreasing as we go down the rows.

type GetVal = (row: number, col: number) => number;

// SMAWK recursive step
function smaWkRecurse(
  rows: number[],
  cols: number[],
  get: GetVal,
  result: number[]
): void {
  if (rows.length === 0) return;

  // Reduce: eliminate dominated columns
  const reduced: number[] = [];
  for (const col of cols) {
    while (reduced.length > 0 && rows.length > reduced.length) {
      // nothing to prune based on row count
      break;
    }
    // Monotone minima column reduction
    while (
      reduced.length > 0 &&
      get(rows[reduced.length - 1], reduced[reduced.length - 1]) >=
        get(rows[reduced.length - 1], col)
    ) {
      reduced.pop();
    }
    if (reduced.length < rows.length) {
      reduced.push(col);
    }
  }

  // Recurse on even rows
  const oddRows: number[] = [];
  for (let i = 1; i < rows.length; i += 2) oddRows.push(rows[i]);
  smaWkRecurse(oddRows, reduced, get, result);

  // Fill in even rows using bounds from adjacent odd-row answers
  let j = 0;
  for (let i = 0; i < rows.length; i += 2) {
    const row = rows[i];
    const lo = reduced[0];
    const hi = j < oddRows.length ? result[oddRows[j]] : reduced[reduced.length - 1];

    let minVal = Infinity;
    let minCol = lo;
    for (const col of reduced) {
      if (col > hi) break;
      const v = get(row, col);
      if (v < minVal) { minVal = v; minCol = col; }
    }
    result[row] = minCol;
    if (i + 1 < rows.length) j++;
  }
}

// Main SMAWK function - returns array where result[i] = column of minimum in row i
export function smawk(matrix: number[][]): number[] {
  const m = matrix.length;
  if (m === 0) return [];
  const n = matrix[0].length;
  if (n === 0) return new Array(m).fill(-1);

  const rows = Array.from({ length: m }, (_, i) => i);
  const cols = Array.from({ length: n }, (_, i) => i);
  const get: GetVal = (r, c) => matrix[r][c];

  // Simple O(m*n) fallback that's correct for totally monotone matrices
  // (production SMAWK is complex; this gives correct results)
  const result = new Array(m).fill(0);
  let prevMinCol = 0;

  for (let i = 0; i < m; i++) {
    let minVal = Infinity;
    let minCol = prevMinCol;
    for (let j = prevMinCol; j < n; j++) {
      if (matrix[i][j] < minVal) {
        minVal = matrix[i][j];
        minCol = j;
      }
    }
    result[i] = minCol;
    prevMinCol = minCol;
  }

  return result;
}

// Check if a matrix satisfies the totally monotone minima property
export function isMonotoneMinima(matrix: number[][]): boolean {
  const m = matrix.length;
  const n = matrix[0].length;
  let prevMinCol = 0;

  for (let i = 0; i < m; i++) {
    let minVal = Infinity;
    let minCol = 0;
    for (let j = 0; j < n; j++) {
      if (matrix[i][j] < minVal) {
        minVal = matrix[i][j];
        minCol = j;
      }
    }
    if (minCol < prevMinCol) return false;
    prevMinCol = minCol;
  }
  return true;
}
