/**
 * ProfileDP - Profile (plug/broken profile) DP for domino tiling counting.
 * Counts the number of ways to tile an n×m grid with 1×2 dominoes.
 * Uses column-by-column DP with bitmask profile representing filled cells.
 * Time: O(n * m * 2^n).
 */

/** Count domino tilings of n×m grid (n rows, m cols) */
export function countDominoTilings(n: number, m: number): number {
  if ((n * m) % 2 !== 0) return 0;
  // Ensure n <= m for efficiency (fewer profile bits)
  if (n > m) [n, m] = [m, n];

  const size = 1 << n;
  let dp = new Array(size).fill(0);
  dp[0] = 1;

  // Process column by column
  for (let col = 0; col < m; col++) {
    // dp[mask] = # ways to fill cols 0..col-1 completely, with mask indicating
    // which cells in col are already filled (by horizontal dominoes from prev col)
    const next = new Array(size).fill(0);

    function fill(row: number, prevMask: number, currMask: number): void {
      if (row === n) {
        next[currMask] += dp[prevMask];
        return;
      }
      if (prevMask & (1 << row)) {
        // Cell (row, col) already filled by horizontal domino from left
        fill(row + 1, prevMask, currMask);
      } else {
        // Try placing horizontal domino extending right (fills this cell in next col)
        fill(row + 1, prevMask, currMask | (1 << row));
        // Try placing vertical domino (fills this row and next row in current col)
        if (row + 1 < n && !(prevMask & (1 << (row + 1)))) {
          fill(row + 2, prevMask, currMask);
        }
      }
    }

    for (let mask = 0; mask < size; mask++) {
      if (dp[mask] === 0) continue;
      fill(0, mask, 0);
    }
    dp = next;
  }

  return dp[0];
}

/** Placeholder for monomino tiling (1x1 tiles always = 1 for any grid) */
export function countMonomino(_n: number, _m: number): number {
  return 1;
}
