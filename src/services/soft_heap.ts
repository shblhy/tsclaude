/**
 * Soft Heap: priority queue allowing epsilon-fraction key corruptions.
 * Provides amortized O(log(1/epsilon)) for insert and extractMin.
 */

interface SHNode {
  key: number;
  rank: number;
  next: SHNode | null;
  child: SHNode | null;
  keys: number[];
}

export class SoftHeap {
  private readonly r: number;
  private roots: SHNode[] = []; // sorted by rank
  private _size = 0;

  constructor(epsilon: number) {
    if (epsilon <= 0 || epsilon >= 1) throw new Error("epsilon must be in (0,1)");
    this.r = Math.ceil(Math.log2(3 / epsilon));
  }

  get size(): number { return this._size; }
  isEmpty(): boolean { return this._size === 0; }

  insert(key: number): void {
    const node: SHNode = { key, rank: 0, next: null, child: null, keys: [key] };
    this.addRoot(node);
    this._size++;
  }

  findMin(): number {
    if (this.roots.length === 0) throw new Error("empty heap");
    return Math.min(...this.roots.map(r => r.key));
  }

  extractMin(): number {
    if (this.roots.length === 0) throw new Error("empty heap");
    let minIdx = 0;
    for (let i = 1; i < this.roots.length; i++) {
      if (this.roots[i].key < this.roots[minIdx].key) minIdx = i;
    }
    const minNode = this.roots[minIdx];
    const minKey = minNode.keys.shift()!;
    this._size--;

    if (minNode.keys.length === 0) {
      this.roots.splice(minIdx, 1);
      // Meld children back
      let ch = minNode.child;
      while (ch) {
        const nxt = ch.next;
        ch.next = null;
        this.addRoot(ch);
        ch = nxt;
      }
    } else {
      minNode.key = minNode.keys[0];
    }
    return minKey;
  }

  private addRoot(node: SHNode): void {
    // Insert and consolidate by rank (like binomial heap)
    let carry: SHNode | null = node;
    const rankMap = new Map<number, SHNode>();
    for (const r of this.roots) {
      if (rankMap.has(r.rank)) {
        let existing = rankMap.get(r.rank)!;
        rankMap.delete(r.rank);
        existing = this.link(existing, r);
        let next = existing;
        while (rankMap.has(next.rank)) {
          const old = rankMap.get(next.rank)!;
          rankMap.delete(next.rank);
          next = this.link(next, old);
        }
        rankMap.set(next.rank, next);
      } else {
        rankMap.set(r.rank, r);
      }
    }
    if (carry) {
      while (rankMap.has(carry.rank)) {
        const old = rankMap.get(carry.rank)!;
        rankMap.delete(carry.rank);
        carry = this.link(carry, old);
      }
      rankMap.set(carry.rank, carry);
    }
    this.roots = Array.from(rankMap.values()).sort((a, b) => a.rank - b.rank);
  }

  private link(a: SHNode, b: SHNode): SHNode {
    const [winner, loser] = a.key <= b.key ? [a, b] : [b, a];
    loser.next = winner.child;
    winner.child = loser;
    winner.rank++;
    if (winner.rank > this.r) this.sift(winner);
    return winner;
  }

  private sift(node: SHNode): void {
    if (!node.child) return;
    // Find child with max key
    let maxChild = node.child;
    let c: SHNode | null = node.child.next;
    while (c) { if (c.key > maxChild.key) maxChild = c; c = c.next; }
    if (maxChild.key > node.key) {
      // Corrupt: pull maxChild's keys into node
      node.keys.push(...maxChild.keys);
      maxChild.keys = [maxChild.key];
      node.key = maxChild.key;
    }
  }
}
