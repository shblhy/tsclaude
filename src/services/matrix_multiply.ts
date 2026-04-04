export function matrixMultiply(a: number[][], b: number[][]): number[][] {
  const m = a.length, n = b[0].length, k = b.length;
  if (a[0].length !== k) throw new Error("Dimension mismatch");
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      Array.from({ length: k }, (__, p) => a[i][p] * b[p][j]).reduce((s, v) => s + v, 0)
    )
  );
}
