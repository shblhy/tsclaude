/**
 * Maximum Sum Rectangle in 2D Matrix
 * Uses Kadane's algorithm on column prefix sums. O(n^2 * m) time.
 * Returns the submatrix with maximum sum.
 */
export interface RectResult {
  sum: number;
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

export class MaxSumRectangle {
  private grid: number[][];
  private rows: number;
  private cols: number;

  constructor(grid: number[][]) {
    this.grid = grid;
    this.rows = grid.length;
    this.cols = grid[0].length;
  }

  /** 1D Kadane's algorithm returning sum and indices */
  private kadane(arr: number[]): { sum: number; start: number; end: number } {
    let maxSum = arr[0];
    let curSum = arr[0];
    let start = 0;
    let end = 0;
    let tempStart = 0;

    for (let i = 1; i < arr.length; i++) {
      if (curSum + arr[i] < arr[i]) {
        curSum = arr[i];
        tempStart = i;
      } else {
        curSum += arr[i];
      }
      if (curSum > maxSum) {
        maxSum = curSum;
        start = tempStart;
        end = i;
      }
    }
    return { sum: maxSum, start, end };
  }

  /** Find the submatrix with maximum sum */
  find(): RectResult {
    let best: RectResult = {
      sum: -Infinity, r1: 0, c1: 0, r2: 0, c2: 0,
    };

    for (let c1 = 0; c1 < this.cols; c1++) {
      const rowSums = new Array<number>(this.rows).fill(0);
      for (let c2 = c1; c2 < this.cols; c2++) {
        for (let r = 0; r < this.rows; r++) {
          rowSums[r] += this.grid[r][c2];
        }
        const { sum, start, end } = this.kadane(rowSums);
        if (sum > best.sum) {
          best = { sum, r1: start, c1, r2: end, c2 };
        }
      }
    }

    return best;
  }
}
