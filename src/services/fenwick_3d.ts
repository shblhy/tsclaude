/**
 * Fenwick3D - 3D Binary Indexed Tree (Fenwick Tree)
 * Supports O(log^3 n) point updates and prefix sum queries in 3D space.
 */
export class Fenwick3D {
  private tree: number[][][];
  private nx: number;
  private ny: number;
  private nz: number;

  constructor(nx: number, ny: number, nz: number) {
    this.nx = nx;
    this.ny = ny;
    this.nz = nz;
    this.tree = Array.from({ length: nx + 1 }, () =>
      Array.from({ length: ny + 1 }, () => new Array(nz + 1).fill(0))
    );
  }

  update(x: number, y: number, z: number, delta: number): void {
    for (let i = x; i <= this.nx; i += i & -i) {
      for (let j = y; j <= this.ny; j += j & -j) {
        for (let k = z; k <= this.nz; k += k & -k) {
          this.tree[i][j][k] += delta;
        }
      }
    }
  }

  query(x: number, y: number, z: number): number {
    let sum = 0;
    for (let i = x; i > 0; i -= i & -i) {
      for (let j = y; j > 0; j -= j & -j) {
        for (let k = z; k > 0; k -= k & -k) {
          sum += this.tree[i][j][k];
        }
      }
    }
    return sum;
  }

  rangeQuery(
    x1: number, y1: number, z1: number,
    x2: number, y2: number, z2: number
  ): number {
    return (
      this.query(x2, y2, z2) -
      this.query(x1 - 1, y2, z2) -
      this.query(x2, y1 - 1, z2) -
      this.query(x2, y2, z1 - 1) +
      this.query(x1 - 1, y1 - 1, z2) +
      this.query(x1 - 1, y2, z1 - 1) +
      this.query(x2, y1 - 1, z1 - 1) -
      this.query(x1 - 1, y1 - 1, z1 - 1)
    );
  }
}
