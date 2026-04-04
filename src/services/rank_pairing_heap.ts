// Rank-Pairing Heap: pairing heap variant with rank-based linking rules
// Achieves amortized O(log n) for delete-min and O(1) for insert
// Uses half-trees with rank structure for improved theoretical bounds
// Reference: Haeupler, Sen, Tarjan (2009)

interface RPNode<T> {
  key: T;
  rank: number;
  left: RPNode<T> | null;   // left child
  next: RPNode<T> | null;   // right sibling / next in root list
}

function makeNode<T>(key: T): RPNode<T> {
  return { key, rank: 0, left: null, next: null };
}

// Link two trees: smaller root becomes parent
function link<T>(a: RPNode<T>, b: RPNode<T>, compare: (x: T, y: T) => number): RPNode<T> {
  if (compare(a.key, b.key) <= 0) {
    // a is winner, b becomes leftmost child
    b.next = a.left;
    a.left = b;
    a.rank = b.rank + 1;
    a.next = null;
    return a;
  } else {
    a.next = b.left;
    b.left = a;
    b.rank = a.rank + 1;
    b.next = null;
    return b;
  }
}

// Consolidate root list by rank: link trees of same rank
function consolidate<T>(
  root: RPNode<T> | null,
  compare: (x: T, y: T) => number
): RPNode<T> | null {
  if (!root) return null;
  
  const rankTable: Map<number, RPNode<T>> = new Map();
  let cur: RPNode<T> | null = root;
  
  while (cur) {
    const next = cur.next;
    cur.next = null;
    
    let node = cur;
    while (rankTable.has(node.rank)) {
      const other = rankTable.get(node.rank)!;
      rankTable.delete(node.rank);
      node = link(node, other, compare);
    }
    rankTable.set(node.rank, node);
    cur = next;
  }
  
  // Rebuild root list, find minimum
  let newRoot: RPNode<T> | null = null;
  for (const node of rankTable.values()) {
    node.next = newRoot;
    newRoot = node;
  }
  return newRoot;
}

function findMinNode<T>(
  root: RPNode<T> | null,
  compare: (x: T, y: T) => number
): RPNode<T> | null {
  if (!root) return null;
  let min = root;
  let cur: RPNode<T> | null = root.next;
  while (cur) {
    if (compare(cur.key, min.key) < 0) min = cur;
    cur = cur.next;
  }
  return min;
}

export class RankPairingHeap<T> {
  private root: RPNode<T> | null = null;
  private _size = 0;
  private compare: (a: T, b: T) => number;

  constructor(compare: (a: T, b: T) => number) {
    this.compare = compare;
  }

  isEmpty(): boolean { return this._size === 0; }
  size(): number { return this._size; }

  insert(key: T): void {
    const node = makeNode(key);
    node.next = this.root;
    this.root = node;
    this._size++;
  }

  findMin(): T {
    if (!this.root) throw new Error('Heap is empty');
    return findMinNode(this.root, this.compare)!.key;
  }

  deleteMin(): T | undefined {
    if (!this.root) return undefined;
    
    // Find minimum node
    let minNode = this.root;
    let minPrev: RPNode<T> | null = null;
    let cur: RPNode<T> | null = this.root;
    let prev: RPNode<T> | null = null;
    
    while (cur) {
      if (this.compare(cur.key, minNode.key) < 0) {
        minNode = cur;
        minPrev = prev;
      }
      prev = cur;
      cur = cur.next;
    }
    
    // Remove minNode from root list
    if (minPrev) {
      minPrev.next = minNode.next;
    } else {
      this.root = minNode.next;
    }
    
    // Add minNode's children to root list
    let child: RPNode<T> | null = minNode.left;
    while (child) {
      const next = child.next;
      child.next = this.root;
      this.root = child;
      child = next;
    }
    
    // Consolidate
    this.root = consolidate(this.root, this.compare);
    this._size--;
    return minNode.key;
  }
}
