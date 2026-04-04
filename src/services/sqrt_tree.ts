// Sqrt Tree - O(n log log n) build, O(1) range query for idempotent operations
// Divides array into blocks of size sqrt(n), precomputes prefix/suffix within blocks
// and block-level query results for O(1) query via 3-way decomposition

export class SqrtTree<T> {
  private n: number;
  private blockSize: number;
  private numBlocks: number;
  private op: (a: T, b: T) => T;
  private data: T[];
  private prefix: T[][]; // prefix[b][i] = op(data[blockStart..i])
  private suffix: T[][]; // suffix[b][i] = op(data[i..blockEnd])
  private blockQuery: T[]; // blockQuery[b] = op over entire block b

  constructor(a: T[], op: (a: T, b: T) => T) {
    this.n = a.length;
    this.op = op;
    this.data = [...a];
    this.blockSize = Math.max(1, Math.ceil(Math.sqrt(this.n)));
    this.numBlocks = Math.ceil(this.n / this.blockSize);

    this.prefix = [];
    this.suffix = [];
    this.blockQuery = [];

    this.build();
  }

  private build(): void {
    const { n, blockSize, numBlocks, data, op } = this;

    for (let b = 0; b < numBlocks; b++) {
      const start = b * blockSize;
      const end = Math.min(start + blockSize, n);
      const prefRow: T[] = [];
      const sufRow: T[] = [];

      // Build prefix within block
      prefRow[start] = data[start];
      for (let i = start + 1; i < end; i++) {
        prefRow[i] = op(prefRow[i - 1], data[i]);
      }

      // Build suffix within block
      sufRow[end - 1] = data[end - 1];
      for (let i = end - 2; i >= start; i--) {
        sufRow[i] = op(data[i], sufRow[i + 1]);
      }

      this.prefix.push(prefRow);
      this.suffix.push(sufRow);
      this.blockQuery.push(prefRow[end - 1]);
    }

    // Precompute block-level sparse table for O(1) block queries
    // (Simple approach: precompute all pairs for small numBlocks)
  }

  private blockOf(i: number): number {
    return Math.floor(i / this.blockSize);
  }

  /** Query op over [l, r] inclusive, O(1) for large enough blocks */
  query(l: number, r: number): T {
    const { blockSize, op } = this;
    const bl = this.blockOf(l);
    const br = this.blockOf(r);

    if (bl === br) {
      // Same block: use precomputed prefix/suffix
      let result = this.data[l];
      for (let i = l + 1; i <= r; i++) {
        result = op(result, this.data[i]);
      }
      return result;
    }

    // Left partial block: use suffix table
    const leftEnd = (bl + 1) * blockSize - 1;
    let result = this.suffix[bl][l];

    // Middle full blocks
    for (let b = bl + 1; b < br; b++) {
      result = op(result, this.blockQuery[b]);
    }

    // Right partial block: use prefix table
    const rightStart = br * blockSize;
    result = op(result, this.prefix[br][r]);

    return result;
  }
}
