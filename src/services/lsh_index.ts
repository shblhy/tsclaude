/** LSHIndex: Locality-Sensitive Hashing for approximate nearest-neighbor with random projections */
export class LSHIndex {
  private readonly dim: number;
  private readonly numBands: number;
  private readonly rowsPerBand: number;
  private readonly projections: number[][];   // random hyperplanes
  private readonly tables: Map<string, Set<string>>[];
  private readonly store: Map<string, number[]>;

  constructor(dim: number, numBands: number, rowsPerBand: number) {
    this.dim = dim;
    this.numBands = numBands;
    this.rowsPerBand = rowsPerBand;
    this.tables = Array.from({ length: numBands }, () => new Map());
    this.store = new Map();
    // Generate random projection vectors using seeded PRNG
    const numProj = numBands * rowsPerBand;
    const rng = mulberry32(1234);
    this.projections = Array.from({ length: numProj }, () =>
      Array.from({ length: dim }, () => (rng() < 0.5 ? -1 : 1))
    );
  }

  private hashVector(vec: number[]): string[] {
    // Compute sign bits of each projection
    const bits = this.projections.map(proj =>
      proj.reduce((s, w, i) => s + w * vec[i], 0) >= 0 ? 1 : 0
    );
    // Split into bands and form hash per band
    return Array.from({ length: this.numBands }, (_, b) =>
      bits.slice(b * this.rowsPerBand, (b + 1) * this.rowsPerBand).join("")
    );
  }

  insert(id: string, vec: number[]): void {
    this.store.set(id, vec);
    const hashes = this.hashVector(vec);
    for (let b = 0; b < this.numBands; b++) {
      const bucket = hashes[b];
      if (!this.tables[b].has(bucket)) this.tables[b].set(bucket, new Set());
      this.tables[b].get(bucket)!.add(id);
    }
  }

  delete(id: string): void {
    if (!this.store.has(id)) return;
    const vec = this.store.get(id)!;
    const hashes = this.hashVector(vec);
    for (let b = 0; b < this.numBands; b++) {
      this.tables[b].get(hashes[b])?.delete(id);
    }
    this.store.delete(id);
  }

  /** Returns candidate set (may contain false positives, low false negatives) */
  query(vec: number[]): Set<string> {
    const hashes = this.hashVector(vec);
    const candidates = new Set<string>();
    for (let b = 0; b < this.numBands; b++) {
      const bucket = this.tables[b].get(hashes[b]);
      if (bucket) for (const id of bucket) candidates.add(id);
    }
    return candidates;
  }

  size(): number {
    return this.store.size;
  }
}

function mulberry32(seed: number): () => number {
  return () => {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
