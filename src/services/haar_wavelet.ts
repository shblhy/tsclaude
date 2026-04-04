/**
 * Haar Wavelet Transform: simplest wavelet, computes running averages and differences.
 * Used in signal processing, image compression (JPEG 2000), and numerical analysis.
 * Time: O(n)  Space: O(n)
 *
 * Uses orthonormal convention: scaling factor 1/sqrt(2) so that energy
 * (sum of squares) is exactly preserved: ||Hx||^2 = ||x||^2.
 * avg = (a+b)/sqrt(2),  detail = (a-b)/sqrt(2)
 * inverse: a = (avg+detail)/sqrt(2), b = (avg-detail)/sqrt(2)
 */

const SQRT2 = Math.SQRT2;

/** 1D forward Haar wavelet transform (orthonormal, length must be power of 2) */
export function haarForward(data: number[]): number[] {
  const n = data.length;
  const a = [...data];
  let len = n;
  while (len > 1) {
    const temp = new Array(len);
    for (let i = 0; i < len / 2; i++) {
      temp[i] = (a[2 * i] + a[2 * i + 1]) / SQRT2;
      temp[len / 2 + i] = (a[2 * i] - a[2 * i + 1]) / SQRT2;
    }
    for (let i = 0; i < len; i++) a[i] = temp[i];
    len = len / 2;
  }
  return a;
}

/** 1D inverse Haar wavelet transform (orthonormal) */
export function haarInverse(coeffs: number[]): number[] {
  const n = coeffs.length;
  const a = [...coeffs];
  let len = 1;
  while (len < n) {
    len *= 2;
    const temp = new Array(len);
    for (let i = 0; i < len / 2; i++) {
      temp[2 * i] = (a[i] + a[len / 2 + i]) / SQRT2;
      temp[2 * i + 1] = (a[i] - a[len / 2 + i]) / SQRT2;
    }
    for (let i = 0; i < len; i++) a[i] = temp[i];
  }
  return a;
}

/** 2D forward Haar wavelet transform (rows then columns) */
export function haarForward2D(matrix: number[][]): number[][] {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const a = matrix.map((row) => [...row]);

  // Transform each row
  for (let r = 0; r < rows; r++) {
    a[r] = haarForward(a[r]);
  }

  // Transform each column
  for (let c = 0; c < cols; c++) {
    const col = a.map((row) => row[c]);
    const t = haarForward(col);
    for (let r = 0; r < rows; r++) a[r][c] = t[r];
  }

  return a;
}

/** 2D inverse Haar wavelet transform */
export function haarInverse2D(coeffs: number[][]): number[][] {
  const rows = coeffs.length;
  const cols = coeffs[0].length;
  const a = coeffs.map((row) => [...row]);

  // Inverse each column
  for (let c = 0; c < cols; c++) {
    const col = a.map((row) => row[c]);
    const t = haarInverse(col);
    for (let r = 0; r < rows; r++) a[r][c] = t[r];
  }

  // Inverse each row
  for (let r = 0; r < rows; r++) {
    a[r] = haarInverse(a[r]);
  }

  return a;
}
