export class MatrixChainDP {
  private dims: number[];
  private n: number;
  private dp: number[][];
  private split: number[][];

  constructor(dims: number[]) {
    this.dims = dims;
    this.n = dims.length - 1; // number of matrices
    this.dp = [];
    this.split = [];
    this.compute();
  }

  private compute(): void {
    const n = this.n;
    this.dp = Array.from({ length: n }, () => new Array(n).fill(0));
    this.split = Array.from({ length: n }, () => new Array(n).fill(0));

    for (let len = 2; len <= n; len++) {
      for (let i = 0; i <= n - len; i++) {
        const j = i + len - 1;
        this.dp[i][j] = Infinity;
        for (let k = i; k < j; k++) {
          const cost = this.dp[i][k] + this.dp[k + 1][j] +
            this.dims[i] * this.dims[k + 1] * this.dims[j + 1];
          if (cost < this.dp[i][j]) {
            this.dp[i][j] = cost;
            this.split[i][j] = k;
          }
        }
      }
    }
  }

  minOperations(): number {
    if (this.n <= 1) return 0;
    return this.dp[0][this.n - 1];
  }

  getParenthesization(): string {
    return this.buildParen(0, this.n - 1);
  }

  private buildParen(i: number, j: number): string {
    if (i === j) return `A${i + 1}`;
    const k = this.split[i][j];
    return `(${this.buildParen(i, k)} x ${this.buildParen(k + 1, j)})`;
  }
}
