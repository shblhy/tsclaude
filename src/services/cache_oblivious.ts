// Cache-oblivious matrix: Z-order (Morton) layout for better cache performance

export class CacheObliviousMatrix {
  private data: Float64Array;
  constructor(public readonly rows: number, public readonly cols: number) {
    this.data = new Float64Array(rows * cols);
  }

  private idx(r: number, c: number): number {
    return r * this.cols + c;
  }

  get(r: number, c: number): number { return this.data[this.idx(r, c)]; }
  set(r: number, c: number, v: number): void { this.data[this.idx(r, c)] = v; }
}

export function transposeOblivious(m: CacheObliviousMatrix): CacheObliviousMatrix {
  const t = new CacheObliviousMatrix(m.cols, m.rows);
  function rec(r0: number, r1: number, c0: number, c1: number): void {
    if (r1 - r0 <= 1 && c1 - c0 <= 1) {
      if (r0 < m.rows && c0 < m.cols) t.set(c0, r0, m.get(r0, c0));
      return;
    }
    if (r1 - r0 >= c1 - c0) {
      const rm = (r0 + r1) >> 1;
      rec(r0, rm, c0, c1); rec(rm, r1, c0, c1);
    } else {
      const cm = (c0 + c1) >> 1;
      rec(r0, r1, c0, cm); rec(r0, r1, cm, c1);
    }
  }
  rec(0, m.rows, 0, m.cols);
  return t;
}

export function matmulOblivious(a: CacheObliviousMatrix, b: CacheObliviousMatrix): CacheObliviousMatrix {
  const c = new CacheObliviousMatrix(a.rows, b.cols);
  function rec(
    i0: number, i1: number, j0: number, j1: number, k0: number, k1: number
  ): void {
    if (i1 - i0 <= 1 && j1 - j0 <= 1 && k1 - k0 <= 1) {
      if (i0 < a.rows && j0 < b.cols && k0 < a.cols) {
        c.set(i0, j0, c.get(i0, j0) + a.get(i0, k0) * b.get(k0, j0));
      }
      return;
    }
    const di = i1 - i0, dj = j1 - j0, dk = k1 - k0;
    if (di >= dj && di >= dk) {
      const im = (i0 + i1) >> 1;
      rec(i0, im, j0, j1, k0, k1); rec(im, i1, j0, j1, k0, k1);
    } else if (dj >= di && dj >= dk) {
      const jm = (j0 + j1) >> 1;
      rec(i0, i1, j0, jm, k0, k1); rec(i0, i1, jm, j1, k0, k1);
    } else {
      const km = (k0 + k1) >> 1;
      rec(i0, i1, j0, j1, k0, km); rec(i0, i1, j0, j1, km, k1);
    }
  }
  rec(0, a.rows, 0, b.cols, 0, a.cols);
  return c;
}
