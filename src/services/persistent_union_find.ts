/**
 * Persistent Union-Find (Disjoint Set Union)
 * Supports path-copying persistence: each union() returns a new version
 * without modifying the original. Uses union-by-rank without path compression
 * (path compression breaks persistence), achieving O(log n) per operation.
 */

/** Persistent array node (path-copying) */
interface ArrayNode<T> {
  left: ArrayNode<T> | null;
  right: ArrayNode<T> | null;
  value: T;
}

class PersistentArray<T> {
  private root: ArrayNode<T> | null;
  private size: number;

  constructor(size: number, init: T) {
    this.size = size;
    this.root = this.build(0, size - 1, init);
  }

  private constructor2(root: ArrayNode<T> | null, size: number): PersistentArray<T> {
    const pa = new PersistentArray<T>(0, undefined as unknown as T);
    pa.root = root;
    pa.size = size;
    return pa;
  }

  private build(lo: number, hi: number, init: T): ArrayNode<T> | null {
    if (lo > hi) return null;
    if (lo === hi) return { left: null, right: null, value: init };
    const mid = (lo + hi) >> 1;
    return {
      left: this.build(lo, mid, init),
      right: this.build(mid + 1, hi, init),
      value: init,
    };
  }

  get(idx: number): T {
    return this.getNode(this.root, 0, this.size - 1, idx);
  }

  private getNode(node: ArrayNode<T> | null, lo: number, hi: number, idx: number): T {
    if (!node) throw new Error("Index out of range");
    if (lo === hi) return node.value;
    const mid = (lo + hi) >> 1;
    if (idx <= mid) return this.getNode(node.left, lo, mid, idx);
    return this.getNode(node.right, mid + 1, hi, idx);
  }

  set(idx: number, value: T): PersistentArray<T> {
    const newRoot = this.setNode(this.root, 0, this.size - 1, idx, value);
    return this.constructor2(newRoot, this.size);
  }

  private setNode(node: ArrayNode<T> | null, lo: number, hi: number, idx: number, value: T): ArrayNode<T> {
    if (!node) throw new Error("Index out of range");
    if (lo === hi) return { left: null, right: null, value };
    const mid = (lo + hi) >> 1;
    if (idx <= mid) {
      return { left: this.setNode(node.left, lo, mid, idx, value), right: node.right, value: node.value };
    }
    return { left: node.left, right: this.setNode(node.right, mid + 1, hi, idx, value), value: node.value };
  }
}

export class PersistentUnionFind {
  private parent: PersistentArray<number>;
  private rank: PersistentArray<number>;
  private n: number;

  constructor(n: number) {
    this.n = n;
    // Initialize with dummy; then set each element
    let parent = new PersistentArray<number>(n, 0);
    let rank = new PersistentArray<number>(n, 0);
    for (let i = 0; i < n; i++) {
      parent = parent.set(i, i);
    }
    this.parent = parent;
    this.rank = rank;
  }

  private constructor2(n: number, parent: PersistentArray<number>, rank: PersistentArray<number>): PersistentUnionFind {
    const uf = new PersistentUnionFind(0);
    uf.n = n;
    uf.parent = parent;
    uf.rank = rank;
    return uf;
  }

  find(x: number): number {
    // No path compression for persistence; use iterative root finding
    while (this.parent.get(x) !== x) {
      x = this.parent.get(x);
    }
    return x;
  }

  connected(a: number, b: number): boolean {
    return this.find(a) === this.find(b);
  }

  union(a: number, b: number): PersistentUnionFind {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return this;

    const rankA = this.rank.get(ra);
    const rankB = this.rank.get(rb);

    let parent = this.parent;
    let rank = this.rank;

    if (rankA < rankB) {
      parent = parent.set(ra, rb);
    } else if (rankA > rankB) {
      parent = parent.set(rb, ra);
    } else {
      parent = parent.set(rb, ra);
      rank = rank.set(ra, rankA + 1);
    }

    return this.constructor2(this.n, parent, rank);
  }
}
