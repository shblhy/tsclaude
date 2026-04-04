// Gaussian elimination with partial pivoting; O(n^3)

export function gaussianElimination(augmented: number[][]): number[] | null {
  const m = augmented.map(row => [...row]);
  const n = m.length;

  for (let col = 0; col < n; col++) {
    // Partial pivot
    let maxRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(m[r][col]) > Math.abs(m[maxRow][col])) maxRow = r;
    }
    [m[col], m[maxRow]] = [m[maxRow], m[col]];

    if (Math.abs(m[col][col]) < 1e-12) return null; // singular

    const pivot = m[col][col];
    for (let j = col; j <= n; j++) m[col][j] /= pivot;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = m[r][col];
      for (let j = col; j <= n; j++) m[r][j] -= factor * m[col][j];
    }
  }

  return m.map(row => row[n]);
}

export function gaussJordanInverse(matrix: number[][]): number[][] | null {
  const n = matrix.length;
  const m = matrix.map((row, i) => {
    const aug = [...row, ...Array.from({ length: n }, (_, j) => i === j ? 1 : 0)];
    return aug;
  });

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(m[r][col]) > Math.abs(m[maxRow][col])) maxRow = r;
    }
    [m[col], m[maxRow]] = [m[maxRow], m[col]];
    if (Math.abs(m[col][col]) < 1e-12) return null;

    const pivot = m[col][col];
    for (let j = 0; j < 2 * n; j++) m[col][j] /= pivot;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = m[r][col];
      for (let j = 0; j < 2 * n; j++) m[r][j] -= factor * m[col][j];
    }
  }

  return m.map(row => row.slice(n));
}
