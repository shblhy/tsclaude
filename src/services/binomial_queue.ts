// Binomial Queue (Binomial Heap)
// A collection of binomial trees satisfying the heap property
// Supports O(log n) insert, delete-min, and merge operations

interface BinomialNode<T> {
  key: T;
  degree: number;
  children: BinomialNode<T>[];
}

function makeNode<T>(key: T): BinomialNode<T> {
  return { key, degree: 0, children: [] };
}

// Link two binomial trees of the same degree
function link<T>(
  a: BinomialNode<T>,
  b: BinomialNode<T>,
  compare: (a: T, b: T) => number
): BinomialNode<T> {
  if (compare(a.key, b.key) <= 0) {
    a.children.push(b);
    a.degree++;
    return a;
  } else {
    b.children.push(a);
    b.degree++;
    return b;
  }
}

// Merge two binomial tree lists (sorted by degree)
function mergeTrees<T>(
  h1: (BinomialNode<T> | null)[],
  h2: (BinomialNode<T> | null)[],
  compare: (a: T, b: T) => number
): (BinomialNode<T> | null)[] {
  const maxDeg = Math.max(h1.length, h2.length) + 1;
  const result: (BinomialNode<T> | null)[] = new Array(maxDeg).fill(null);
  
  // Copy h1 and h2 into result by degree
  for (let i = 0; i < h1.length; i++) if (h1[i]) result[i] = h1[i];
  
  let carry: BinomialNode<T> | null = null;
  for (let i = 0; i < maxDeg; i++) {
    const a = result[i];
    const b = i < h2.length ? h2[i] : null;
    
    if (!a && !b && !carry) {
      // nothing
    } else if (!a && !b) {
      result[i] = carry;
      carry = null;
    } else if ((a && !b && !carry) || (!a && b && !carry)) {
      result[i] = a || b;
    } else if (!a && b && carry) {
      result[i] = null;
      carry = link(b!, carry!, compare);
    } else if (a && !b && carry) {
      result[i] = null;
      carry = link(a!, carry!, compare);
    } else if (a && b && !carry) {
      result[i] = null;
      carry = link(a!, b!, compare);
    } else {
      // a, b, carry all present
      result[i] = carry;
      carry = link(a!, b!, compare);
    }
  }
  
  return result;
}

export class BinomialQueue<T> {
  private trees: (BinomialNode<T> | null)[] = [];
  private _size = 0;
  private compare: (a: T, b: T) => number;

  constructor(compare: (a: T, b: T) => number) {
    this.compare = compare;
  }

  isEmpty(): boolean {
    return this._size === 0;
  }

  size(): number {
    return this._size;
  }

  insert(key: T): void {
    const node = makeNode(key);
    const single: (BinomialNode<T> | null)[] = [node];
    this.trees = mergeTrees(this.trees, single, this.compare);
    this._size++;
  }

  findMin(): T {
    if (this.isEmpty()) throw new Error('Queue is empty');
    let min: T | undefined;
    for (const tree of this.trees) {
      if (tree && (min === undefined || this.compare(tree.key, min) < 0)) {
        min = tree.key;
      }
    }
    return min!;
  }

  deleteMin(): T | undefined {
    if (this.isEmpty()) return undefined;
    
    // Find the tree with minimum root
    let minIdx = -1;
    let minKey: T | undefined;
    for (let i = 0; i < this.trees.length; i++) {
      const t = this.trees[i];
      if (t && (minKey === undefined || this.compare(t.key, minKey) < 0)) {
        minKey = t.key;
        minIdx = i;
      }
    }
    
    const minTree = this.trees[minIdx]!;
    this.trees[minIdx] = null;
    this._size--;
    
    // The children of minTree form a new binomial queue
    const childTrees: (BinomialNode<T> | null)[] = minTree.children.map(c => c);
    this.trees = mergeTrees(this.trees, childTrees, this.compare);
    
    return minKey;
  }

  merge(other: BinomialQueue<T>): void {
    this.trees = mergeTrees(this.trees, other.trees, this.compare);
    this._size += other._size;
    other.trees = [];
    other._size = 0;
  }
}
