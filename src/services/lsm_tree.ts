/**
 * LSM Tree (Log-Structured Merge Tree)
 *
 * Architecture:
 * - MemTable: in-memory sorted buffer (Map)
 * - L0: recently flushed SSTables (unsorted between tables)
 * - L1+: sorted, compacted SSTables with no overlap
 *
 * Operations:
 * - Put: write to MemTable, flush when full
 * - Get: check MemTable -> L0 (newest first) -> L1+
 * - Delete: write tombstone marker
 * - Compaction: merge SSTables when level exceeds threshold
 *
 * This is a simplified in-memory simulation of an LSM tree.
 */

const TOMBSTONE = Symbol("TOMBSTONE");

interface SSTable<K, V> {
  data: Map<K, V | typeof TOMBSTONE>;
  minKey: K;
  maxKey: K;
}

export class LSMTree<K extends string | number, V> {
  private memTable = new Map<K, V | typeof TOMBSTONE>();
  private readonly memTableThreshold: number;
  // levels[0] = L0, levels[1] = L1, etc.
  private levels: SSTable<K, V>[][] = [];
  private readonly levelSizeThreshold = 4; // compact when level has this many tables

  constructor(memTableThreshold = 1024) {
    this.memTableThreshold = memTableThreshold;
  }

  put(key: K, value: V): void {
    this.memTable.set(key, value);
    if (this.memTable.size >= this.memTableThreshold) {
      this.flushMemTable();
    }
  }

  delete(key: K): void {
    this.memTable.set(key, TOMBSTONE);
    if (this.memTable.size >= this.memTableThreshold) {
      this.flushMemTable();
    }
  }

  get(key: K): V | undefined {
    // Check MemTable first
    if (this.memTable.has(key)) {
      const val = this.memTable.get(key)!;
      return val === TOMBSTONE ? undefined : (val as V);
    }

    // Check L0 (newest first within each level)
    for (let level = 0; level < this.levels.length; level++) {
      const tables = this.levels[level];
      // Search newest tables first (higher index = newer in L0, older in L1+)
      for (let i = tables.length - 1; i >= 0; i--) {
        const table = tables[i];
        if (table.data.has(key)) {
          const val = table.data.get(key)!;
          return val === TOMBSTONE ? undefined : (val as V);
        }
      }
    }

    return undefined;
  }

  private flushMemTable(): void {
    if (this.memTable.size === 0) return;

    // Sort by key and create SSTable
    const sorted = new Map(
      [...this.memTable.entries()].sort(([a], [b]) =>
        String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0
      )
    );

    const keys = [...sorted.keys()];
    const table: SSTable<K, V> = {
      data: sorted as Map<K, V | typeof TOMBSTONE>,
      minKey: keys[0],
      maxKey: keys[keys.length - 1],
    };

    if (!this.levels[0]) this.levels[0] = [];
    this.levels[0].push(table);
    this.memTable = new Map();

    // Trigger compaction if L0 is too large
    if (this.levels[0].length >= this.levelSizeThreshold) {
      this.compact(0);
    }
  }

  private compact(level: number): void {
    if (!this.levels[level] || this.levels[level].length === 0) return;

    // Merge all tables at this level into one sorted table
    const merged = new Map<K, V | typeof TOMBSTONE>();
    // Process oldest first so newer values overwrite
    for (const table of this.levels[level]) {
      for (const [k, v] of table.data) {
        merged.set(k, v);
      }
    }

    // Sort merged data
    const sorted = new Map(
      [...merged.entries()].sort(([a], [b]) =>
        String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0
      )
    );

    // Remove tombstones at L1+ (they've expired)
    if (level >= 1) {
      for (const [k, v] of sorted) {
        if (v === TOMBSTONE) sorted.delete(k);
      }
    }

    // Clear current level
    this.levels[level] = [];

    if (sorted.size > 0) {
      const keys = [...sorted.keys()];
      const newTable: SSTable<K, V> = {
        data: sorted as Map<K, V | typeof TOMBSTONE>,
        minKey: keys[0],
        maxKey: keys[keys.length - 1],
      };

      // Push to next level
      if (!this.levels[level + 1]) this.levels[level + 1] = [];
      this.levels[level + 1].push(newTable);

      if (this.levels[level + 1].length >= this.levelSizeThreshold) {
        this.compact(level + 1);
      }
    }
  }

  levelCount(): number {
    return this.levels.filter((l) => l && l.length > 0).length;
  }

  // Force flush for testing purposes
  flush(): void {
    if (this.memTable.size > 0) {
      this.flushMemTable();
    }
  }
}
