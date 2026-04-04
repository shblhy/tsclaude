// Zobrist hashing: incremental hash for board games and data structures

export class ZobristHashing {
  private table: bigint[][];
  private readonly MASK: bigint = (1n << 64n) - 1n;

  constructor(
    private readonly rows: number,
    private readonly cols: number,
    private readonly pieceTypes: number,
    seed = 42
  ) {
    // Generate random bigint table using LCG with seed
    let state = BigInt(seed);
    const rand = (): bigint => {
      state = (state * 6364136223846793005n + 1442695040888963407n) & this.MASK;
      return state;
    };
    this.table = Array.from({ length: rows * cols }, () =>
      Array.from({ length: pieceTypes }, () => rand())
    );
  }

  /** Compute hash of a board position array */
  hashBoard(board: number[][]): bigint {
    let hash = 0n;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const piece = board[r]?.[c] ?? 0;
        if (piece > 0 && piece <= this.pieceTypes) {
          hash ^= this.table[r * this.cols + c][piece - 1];
        }
      }
    }
    return hash;
  }

  /** Update hash incrementally when a piece moves */
  updateHash(hash: bigint, row: number, col: number, oldPiece: number, newPiece: number): bigint {
    const idx = row * this.cols + col;
    if (oldPiece > 0 && oldPiece <= this.pieceTypes) {
      hash ^= this.table[idx][oldPiece - 1];
    }
    if (newPiece > 0 && newPiece <= this.pieceTypes) {
      hash ^= this.table[idx][newPiece - 1];
    }
    return hash;
  }

  /** Get zobrist value for (row, col, pieceType) */
  getValue(row: number, col: number, pieceType: number): bigint {
    return this.table[row * this.cols + col][pieceType - 1];
  }
}

/** Simpler Zobrist for sets/multisets */
export class ZobristSet {
  private readonly values: Map<string, bigint> = new Map();
  private readonly MASK: bigint = (1n << 64n) - 1n;
  private state = 12345678901234567n;

  private rand(): bigint {
    this.state = (this.state * 6364136223846793005n + 1442695040888963407n) & this.MASK;
    return this.state;
  }

  private getOrCreate(key: string): bigint {
    if (!this.values.has(key)) this.values.set(key, this.rand());
    return this.values.get(key)!;
  }

  /** Compute hash of a set of keys */
  hashSet(keys: string[]): bigint {
    return keys.reduce((h, k) => h ^ this.getOrCreate(k), 0n);
  }

  /** XOR in/out a key (toggle membership) */
  toggle(hash: bigint, key: string): bigint {
    return hash ^ this.getOrCreate(key);
  }
}
