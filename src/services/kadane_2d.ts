interface SubmatrixResult {
  sum: number;
  r1: number;
  r2: number;
  c1: number;
  c2: number;
}

function kadane1D(arr: number[]): { sum: number; start: number; end: number } {
  let maxSum = arr[0];
  let curSum = arr[0];
  let start = 0, end = 0, tempStart = 0;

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

export function maxSubmatrixSum(matrix: number[][]): SubmatrixResult {
  const rows = matrix.length;
  const cols = matrix[0].length;
  let best: SubmatrixResult = { sum: -Infinity, r1: 0, r2: 0, c1: 0, c2: 0 };

  for (let r1 = 0; r1 < rows; r1++) {
    const colSums = new Array(cols).fill(0);
    for (let r2 = r1; r2 < rows; r2++) {
      for (let c = 0; c < cols; c++) {
        colSums[c] += matrix[r2][c];
      }
      const { sum, start, end } = kadane1D(colSums);
      if (sum > best.sum) {
        best = { sum, r1, r2, c1: start, c2: end };
      }
    }
  }
  return best;
}
