/**
 * Matrix - 矩阵运算
 *
 * 支持基本矩阵操作：加法、乘法、转置、行列式（2x2/3x3）。
 * 适用于图形变换、线性代数计算等场景。
 */

export class Matrix {
  private data: number[][];
  readonly rows: number;
  readonly cols: number;

  constructor(rows: number, cols: number, fill: number = 0) {
    this.rows = rows;
    this.cols = cols;
    this.data = Array.from({ length: rows }, () => new Array(cols).fill(fill));
  }

  static fromArray(data: number[][]): Matrix {
    const m = new Matrix(data.length, data[0]?.length ?? 0);
    m.data = data.map(row => [...row]);
    return m;
  }

  static identity(n: number): Matrix {
    const m = new Matrix(n, n);
    for (let i = 0; i < n; i++) m.set(i, i, 1);
    return m;
  }

  get(row: number, col: number): number {
    return this.data[row][col];
  }

  set(row: number, col: number, value: number): void {
    this.data[row][col] = value;
  }

  add(other: Matrix): Matrix {
    if (this.rows !== other.rows || this.cols !== other.cols) {
      throw new Error('Matrix dimensions must match for addition');
    }
    const result = new Matrix(this.rows, this.cols);
    for (let i = 0; i < this.rows; i++)
      for (let j = 0; j < this.cols; j++)
        result.data[i][j] = this.data[i][j] + other.data[i][j];
    return result;
  }

  multiply(other: Matrix): Matrix {
    if (this.cols !== other.rows) {
      throw new Error('Invalid dimensions for matrix multiplication');
    }
    const result = new Matrix(this.rows, other.cols);
    for (let i = 0; i < this.rows; i++)
      for (let j = 0; j < other.cols; j++)
        for (let k = 0; k < this.cols; k++)
          result.data[i][j] += this.data[i][k] * other.data[k][j];
    return result;
  }

  transpose(): Matrix {
    const result = new Matrix(this.cols, this.rows);
    for (let i = 0; i < this.rows; i++)
      for (let j = 0; j < this.cols; j++)
        result.data[j][i] = this.data[i][j];
    return result;
  }

  scale(factor: number): Matrix {
    const result = new Matrix(this.rows, this.cols);
    for (let i = 0; i < this.rows; i++)
      for (let j = 0; j < this.cols; j++)
        result.data[i][j] = this.data[i][j] * factor;
    return result;
  }

  /** 2x2 行列式 */
  det2(): number {
    if (this.rows !== 2 || this.cols !== 2) throw new Error('det2 requires 2x2 matrix');
    return this.data[0][0] * this.data[1][1] - this.data[0][1] * this.data[1][0];
  }

  toArray(): number[][] {
    return this.data.map(row => [...row]);
  }
}
