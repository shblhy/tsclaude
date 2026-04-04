/**
 * 稀疏矩阵（Sparse Matrix）
 * 使用 Map<string, T> 存储非零元素
 * 支持基本矩阵操作和迭代器
 */

export class SparseMatrix<T> {
  private data = new Map<string, T>();
  readonly rows: number;
  readonly cols: number;
  readonly defaultValue: T;

  constructor(rows: number, cols: number, defaultValue: T) {
    this.rows = rows;
    this.cols = cols;
    this.defaultValue = defaultValue;
  }

  private key(r: number, c: number): string {
    return `${r},${c}`;
  }

  get(r: number, c: number): T {
    return this.data.get(this.key(r, c)) ?? this.defaultValue;
  }

  set(r: number, c: number, value: T): void {
    if (value === this.defaultValue) {
      this.data.delete(this.key(r, c));
    } else {
      this.data.set(this.key(r, c), value);
    }
  }

  get nnz(): number {
    return this.data.size;
  }

  *entries(): IterableIterator<{ row: number; col: number; value: T }> {
    for (const [k, v] of this.data) {
      const [r, c] = k.split(",").map(Number);
      yield { row: r, col: c, value: v };
    }
  }

  multiply(other: SparseMatrix<number>): SparseMatrix<number> {
    const result = new SparseMatrix<number>(this.rows, other.cols, 0);
    for (const { row: r, col: k, value: av } of this.entries()) {
      for (let c = 0; c < other.cols; c++) {
        const bv = other.get(k, c) as number;
        if (bv !== 0) {
          const prev = result.get(r, c);
          result.set(r, c, (prev as number) + (av as unknown as number) * bv);
        }
      }
    }
    return result;
  }
}
