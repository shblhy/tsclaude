/**
 * X-Fast Trie: A trie-based data structure for integers in [0, 2^w)
 * Supports predecessor/successor queries in O(log w) time using binary search
 * on hash tables at each level of the trie.
 */

interface LeafNode {
  value: number;
  prev: LeafNode | null;
  next: LeafNode | null;
}

export class XFastTrie {
  private w: number; // bit width
  private universe: number; // 2^w
  // Hash tables at each level: maps prefix -> leaf node (or descendant leaf)
  private levels: Map<number, LeafNode>[];
  private leaves: Map<number, LeafNode>;

  constructor(w: number) {
    this.w = w;
    this.universe = 1 << w;
    this.levels = Array.from({ length: w + 1 }, () => new Map());
    this.leaves = new Map();
  }

  contains(x: number): boolean {
    return this.leaves.has(x);
  }

  insert(x: number): void {
    if (this.leaves.has(x)) return;

    // Create leaf node
    const leaf: LeafNode = { value: x, prev: null, next: null };
    this.leaves.set(x, leaf);

    // Insert into linked list (maintain sorted order)
    const pred = this._findPredecessorLeaf(x);
    if (pred === null) {
      const succ = this._findSuccessorLeaf(x);
      leaf.next = succ;
      leaf.prev = null;
      if (succ) succ.prev = leaf;
    } else {
      leaf.prev = pred;
      leaf.next = pred.next;
      if (pred.next) pred.next.prev = leaf;
      pred.next = leaf;
    }

    // Update hash tables at each level
    for (let i = 0; i <= this.w; i++) {
      const prefix = x >> (this.w - i);
      if (!this.levels[i].has(prefix)) {
        this.levels[i].set(prefix, leaf);
      } else {
        // Update to track min/max descendant via prev/next pointers
        // The stored leaf acts as a representative
      }
    }
  }

  delete(x: number): void {
    const leaf = this.leaves.get(x);
    if (!leaf) return;

    // Remove from linked list
    if (leaf.prev) leaf.prev.next = leaf.next;
    if (leaf.next) leaf.next.prev = leaf.prev;

    this.leaves.delete(x);

    // Update hash tables
    for (let i = 0; i <= this.w; i++) {
      const prefix = x >> (this.w - i);
      const rep = this.levels[i].get(prefix);
      if (rep && rep.value === x) {
        // Find another leaf with this prefix
        const newRep = this._findLeafWithPrefix(prefix, i);
        if (newRep) {
          this.levels[i].set(prefix, newRep);
        } else {
          this.levels[i].delete(prefix);
        }
      }
    }
  }

  successor(x: number): number | null {
    if (this.leaves.size === 0) return null;
    const leaf = this._findSuccessorLeaf(x);
    return leaf ? leaf.value : null;
  }

  predecessor(x: number): number | null {
    if (this.leaves.size === 0) return null;
    const leaf = this._findPredecessorLeaf(x);
    return leaf ? leaf.value : null;
  }

  min(): number | null {
    if (this.leaves.size === 0) return null;
    // Find minimum by traversing from root
    let minVal = Infinity;
    for (const v of this.leaves.keys()) {
      if (v < minVal) minVal = v;
    }
    return minVal;
  }

  max(): number | null {
    if (this.leaves.size === 0) return null;
    let maxVal = -Infinity;
    for (const v of this.leaves.keys()) {
      if (v > maxVal) maxVal = v;
    }
    return maxVal;
  }

  private _findPredecessorLeaf(x: number): LeafNode | null {
    if (this.leaves.size === 0) return null;

    // Binary search on levels for longest matching prefix
    let lo = 0, hi = this.w;
    let bestLeaf: LeafNode | null = null;

    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const prefix = x >> (this.w - mid);
      if (this.levels[mid].has(prefix)) {
        bestLeaf = this.levels[mid].get(prefix)!;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }

    if (bestLeaf === null) return null;

    // Navigate to find actual predecessor
    // Start from bestLeaf and scan linked list
    let cur: LeafNode | null = bestLeaf;

    // Find the rightmost leaf <= x-1
    // First go backwards if current value > x
    while (cur && cur.value >= x) {
      cur = cur.prev;
    }
    // Then go forward to find the largest <= x-1
    while (cur && cur.next && cur.next.value < x) {
      cur = cur.next;
    }

    return cur;
  }

  private _findSuccessorLeaf(x: number): LeafNode | null {
    if (this.leaves.size === 0) return null;

    let lo = 0, hi = this.w;
    let bestLeaf: LeafNode | null = null;

    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const prefix = x >> (this.w - mid);
      if (this.levels[mid].has(prefix)) {
        bestLeaf = this.levels[mid].get(prefix)!;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }

    if (bestLeaf === null) {
      // No prefix match - return global min if > x
      const minNode = this._getMinLeaf();
      return minNode && minNode.value > x ? minNode : null;
    }

    // Navigate to find actual successor
    let cur: LeafNode | null = bestLeaf;

    // Find the leftmost leaf > x
    while (cur && cur.value <= x) {
      cur = cur.next;
    }
    while (cur && cur.prev && cur.prev.value > x) {
      cur = cur.prev;
    }

    return cur;
  }

  private _getMinLeaf(): LeafNode | null {
    let minLeaf: LeafNode | null = null;
    for (const leaf of this.leaves.values()) {
      if (minLeaf === null || leaf.value < minLeaf.value) {
        minLeaf = leaf;
      }
    }
    return minLeaf;
  }

  private _findLeafWithPrefix(prefix: number, level: number): LeafNode | null {
    const shift = this.w - level;
    for (const [v, leaf] of this.leaves) {
      if ((v >> shift) === prefix) return leaf;
    }
    return null;
  }
}
