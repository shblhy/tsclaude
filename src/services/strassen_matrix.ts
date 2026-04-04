/**
 * Strassen Matrix Multiplication
 * Reduces O(n^3) naive multiplication to O(n^log2(7)) ≈ O(n^2.807)
 * by using 7 multiplications instead of 8 for 2x2 block matrices.
 */

type Matrix = number[][];

function addMatrix(A: Matrix, B: Matrix): Matrix {
  const n = A.length;
  return A.map((row, i) => row.map((val, j) => val + B[i][j]));
}

function subMatrix(A: Matrix, B: Matrix): Matrix {
  return A.map((row, i) => row.map((val, j) => val - B[i][j]));
}

function zeros(n: number): Matrix {
  return Array.from({ length: n }, () => new Array(n).fill(0));
}

function splitMatrix(M: Matrix): [Matrix, Matrix, Matrix, Matrix] {
  const n = M.length;
  const half = n / 2;
  const a11 = M.slice(0, half).map(r => r.slice(0, half));
  const a12 = M.slice(0, half).map(r => r.slice(half));
  const a21 = M.slice(half).map(r => r.slice(0, half));
  const a22 = M.slice(half).map(r => r.slice(half));
  return [a11, a12, a21, a22];
}

function combineMatrix(c11: Matrix, c12: Matrix, c21: Matrix, c22: Matrix): Matrix {
  const n = c11.length * 2;
  const result = zeros(n);
  const half = n / 2;
  for (let i = 0; i < half; i++) {
    for (let j = 0; j < half; j++) {
      result[i][j] = c11[i][j];
      result[i][j + half] = c12[i][j];
      result[i + half][j] = c21[i][j];
      result[i + half][j + half] = c22[i][j];
    }
  }
  return result;
}

function nextPowerOf2(n: number): number {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

function padMatrix(M: Matrix, size: number): Matrix {
  const result = zeros(size);
  for (let i = 0; i < M.length; i++) {
    for (let j = 0; j < M[i].length; j++) {
      result[i][j] = M[i][j];
    }
  }
  return result;
}

function strassenCore(A: Matrix, B: Matrix): Matrix {
  const n = A.length;
  if (n <= 2) {
    return matrixMultiply(A, B);
  }

  const [a11, a12, a21, a22] = splitMatrix(A);
  const [b11, b12, b21, b22] = splitMatrix(B);

  const m1 = strassenCore(addMatrix(a11, a22), addMatrix(b11, b22));
  const m2 = strassenCore(addMatrix(a21, a22), b11);
  const m3 = strassenCore(a11, subMatrix(b12, b22));
  const m4 = strassenCore(a22, subMatrix(b21, b11));
  const m5 = strassenCore(addMatrix(a11, a12), b22);
  const m6 = strassenCore(subMatrix(a21, a11), addMatrix(b11, b12));
  const m7 = strassenCore(subMatrix(a12, a22), addMatrix(b21, b22));

  const c11 = addMatrix(subMatrix(addMatrix(m1, m4), m5), m7);
  const c12 = addMatrix(m3, m5);
  const c21 = addMatrix(m2, m4);
  const c22 = addMatrix(subMatrix(addMatrix(m1, m3), m2), m6);

  return combineMatrix(c11, c12, c21, c22);
}

export function strassenMultiply(A: Matrix, B: Matrix): Matrix {
  const n = A.length;
  const size = nextPowerOf2(n);
  const paddedA = size === n ? A : padMatrix(A, size);
  const paddedB = size === n ? B : padMatrix(B, size);
  const result = strassenCore(paddedA, paddedB);
  return result.slice(0, n).map(row => row.slice(0, n));
}

export function matrixMultiply(A: Matrix, B: Matrix): Matrix {
  const n = A.length;
  const result = zeros(n);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      for (let j = 0; j < n; j++) {
        result[i][j] += A[i][k] * B[k][j];
      }
    }
  }
  return result;
}
