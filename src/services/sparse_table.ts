export class SparseTable {
  private table: number[][];
  private log2: number[];
  private n: number;

  constructor(data: number[]) {
    this.n = data.length;
    const k = Math.floor(Math.log2(this.n)) + 1;
    this.table = Array.from({ length: k }, () => new Array(this.n).fill(0));
    this.log2 = new Array(this.n + 1).fill(0);
    for (let i = 2; i <= this.n; i++) this.log2[i] = this.log2[i >> 1] + 1;
    this.table[0] = [...data];
    for (let j = 1; j < k; j++) {
      for (let i = 0; i + (1 << j) <= this.n; i++) {
        this.table[j][i] = Math.min(this.table[j-1][i], this.table[j-1][i + (1 << (j-1))]);
      }
    }
  }

  query(l: number, r: number): number {
    const k = this.log2[r - l + 1];
    return Math.min(this.table[k][l], this.table[k][r - (1 << k) + 1]);
  }
}
