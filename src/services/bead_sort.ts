/**
 * Bead Sort (Gravity Sort)
 * Simulates beads falling on vertical rods: each row represents a number,
 * each column a "rod". Beads fall down (gravity), producing sorted output.
 * Only works for non-negative integers.
 * Time: O(n * max), Space: O(n * max) — simulation-based.
 */
export function beadSort(arr: number[]): number[] {
  if (arr.length === 0) return [];
  const max = Math.max(...arr);
  if (max === 0) return [...arr];

  // Grid: grid[row][col] = 1 if bead present
  const n = arr.length;
  const grid: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: max }, (__, j) => (j < arr[i] ? 1 : 0))
  );

  // Let beads fall (gravity on each column)
  for (let col = 0; col < max; col++) {
    // Count beads in this column
    let count = 0;
    for (let row = 0; row < n; row++) count += grid[row][col];
    // Fill from bottom
    for (let row = 0; row < n; row++) {
      grid[row][col] = row < n - count ? 0 : 1;
    }
  }

  // Read row sums as sorted values (ascending from top)
  return grid.map(row => row.reduce((s, v) => s + v, 0)).sort((a, b) => a - b);
}
