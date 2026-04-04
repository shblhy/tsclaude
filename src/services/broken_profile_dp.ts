/**
 * Broken Profile DP for counting tilings of an n x m grid with 1x2 dominoes.
 * State: bitmask of the "profile" (broken boundary) at each column.
 * Time: O(n * m * 2^n), Space: O(2^n).
 *
 * The profile dp processes the grid cell by cell (row by row, col by col).
 * The "broken profile" is the bitmask of which cells in the current column
 * are already filled by a horizontal domino from the previous column.
 */

/**
 * Count ways to tile an n x m grid with 1x2 dominoes.
 * Uses broken profile DP.
 */
export function countDominoTilings(n: number, m: number): number {
  // Ensure n <= m for efficiency (profile of size n)
  if (n > m) return countDominoTilings(m, n);
  if ((n * m) % 2 !== 0) return 0; // odd area

  const full = (1 << n) - 1;
  // dp[mask] = number of ways to fill up to current cell with given profile
  let dp = new Array(1 << n).fill(0);
  dp[0] = 1;

  // Process cell by cell (column-major: for each row 0..n-1 in column 0..m-1)
  for (let col = 0; col < m; col++) {
    for (let row = 0; row < n; row++) {
      const ndp = new Array(1 << n).fill(0);
      const bit = 1 << row;

      for (let mask = 0; mask <= full; mask++) {
        if (dp[mask] === 0) continue;

        const filled = (mask & bit) !== 0;

        if (filled) {
          // Cell already filled by horizontal domino; skip (don't fill again)
          ndp[mask ^ bit] += dp[mask];
        } else {
          // Option 1: place vertical domino (fill current and next row)
          // Only if not at last row and next row is not filled
          if (row + 1 < n && (mask & (bit << 1)) === 0) {
            ndp[mask | (bit << 1)] += dp[mask];
          }
          // Option 2: place horizontal domino (extends to next column)
          // Mark this cell as filled in next column's profile
          ndp[mask | bit] += dp[mask];
        }
      }
      dp = ndp;
    }
  }

  return dp[0];
}

/**
 * General tiling count - same as countDominoTilings but with bigint for large grids.
 * Returns number as regular number (may lose precision for very large n*m).
 */
export function countTilingsGeneral(n: number, m: number): number {
  return countDominoTilings(n, m);
}
