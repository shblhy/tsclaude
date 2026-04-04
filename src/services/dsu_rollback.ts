// DSU with Rollback (Offline Dynamic Connectivity)
// Uses union by rank WITHOUT path compression to allow O(1) rollback
// Each union is logged; rollback undoes operations in LIFO order
// Time: O(log n) per union/find, O(1) per rollback step

interface DSUOp {
  u: number;
  v: number;
  prevRankU: number;
  prevRankV: number;
  merged: boolean;
}

export class DSURollback {
  private parent: number[];
  private rank: number[];
  private history: DSUOp[];
  private numComponents: number;

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.history = [];
    this.numComponents = n;
  }

  find(x: number): number {
    // No path compression — needed for rollback correctness
    while (this.parent[x] !== x) x = this.parent[x];
    return x;
  }

  union(x: number, y: number): boolean {
    const rx = this.find(x);
    const ry = this.find(y);
    const op: DSUOp = {
      u: rx, v: ry,
      prevRankU: this.rank[rx], prevRankV: this.rank[ry],
      merged: rx !== ry,
    };
    this.history.push(op);

    if (rx === ry) return false;

    // Union by rank
    if (this.rank[rx] < this.rank[ry]) {
      this.parent[rx] = ry;
    } else if (this.rank[rx] > this.rank[ry]) {
      this.parent[ry] = rx;
    } else {
      this.parent[ry] = rx;
      this.rank[rx]++;
    }
    this.numComponents--;
    return true;
  }

  /** Save current state (returns checkpoint = history length) */
  save(): number {
    return this.history.length;
  }

  /** Rollback to a previous checkpoint */
  rollback(checkpoint: number): void {
    while (this.history.length > checkpoint) {
      const op = this.history.pop()!;
      if (op.merged) {
        this.rank[op.u] = op.prevRankU;
        this.rank[op.v] = op.prevRankV;
        this.parent[op.u] = op.u;
        this.parent[op.v] = op.v;
        this.numComponents++;
      }
    }
  }

  connected(x: number, y: number): boolean {
    return this.find(x) === this.find(y);
  }

  components(): number {
    return this.numComponents;
  }
}
