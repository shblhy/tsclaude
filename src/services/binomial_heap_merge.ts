// Binomial heap with merge: forest of binomial trees supporting O(log n) merge

interface BinomialNode<T> {
  key: number;
  value: T;
  degree: number;
  children: BinomialNode<T>[];
}

function makeNode<T>(key: number, value: T): BinomialNode<T> {
  return { key, value, degree: 0, children: [] };
}

/** Link two binomial trees of same degree: smaller root becomes parent */
function link<T>(a: BinomialNode<T>, b: BinomialNode<T>): BinomialNode<T> {
  if (a.key <= b.key) {
    a.children.push(b);
    a.degree++;
    return a;
  } else {
    b.children.push(a);
    b.degree++;
    return b;
  }
}

type Forest<T> = Array<BinomialNode<T> | null>;

/** Merge two binomial heaps (forests sorted by degree) */
function mergeForests<T>(f1: Forest<T>, f2: Forest<T>): Forest<T> {
  const result: Forest<T> = [];
  let i = 0, j = 0;
  while (i < f1.length && j < f2.length) {
    const a = f1[i], b = f2[j];
    if (!a) { i++; continue; }
    if (!b) { j++; continue; }
    if (a.degree <= b.degree) { result.push(a); i++; }
    else { result.push(b); j++; }
  }
  while (i < f1.length) { if (f1[i]) result.push(f1[i]); i++; }
  while (j < f2.length) { if (f2[j]) result.push(f2[j]); j++; }
  return result;
}

function unionForests<T>(f1: Forest<T>, f2: Forest<T>): Forest<T> {
  let merged = mergeForests(f1, f2);
  if (merged.length === 0) return merged;
  const result: Forest<T> = [];
  let carry: BinomialNode<T> | null = null;

  for (const node of merged) {
    if (!node) continue;
    if (!carry) {
      if (result.length > 0 && result[result.length - 1]?.degree === node.degree) {
        carry = link(result.pop()!, node);
      } else {
        result.push(node);
      }
    } else {
      if (carry.degree === node.degree) {
        carry = link(carry, node);
      } else if (carry.degree < node.degree) {
        result.push(carry);
        carry = null;
        result.push(node);
      } else {
        result.push(node);
      }
    }
  }
  if (carry) result.push(carry);
  return result;
}

export class BinomialHeapMerge<T = unknown> {
  private forest: Forest<T> = [];
  private _size = 0;

  get size(): number { return this._size; }
  get empty(): boolean { return this._size === 0; }

  insert(key: number, value: T): void {
    const single: Forest<T> = [makeNode(key, value)];
    this.forest = unionForests(this.forest, single);
    this._size++;
  }

  findMin(): { key: number; value: T } | null {
    if (this.forest.length === 0) return null;
    let min = this.forest[0]!;
    for (const node of this.forest) {
      if (node && node.key < min.key) min = node;
    }
    return { key: min.key, value: min.value };
  }

  extractMin(): { key: number; value: T } | null {
    if (this.forest.length === 0) return null;
    let minIdx = 0;
    for (let i = 1; i < this.forest.length; i++) {
      if (this.forest[i] && this.forest[i]!.key < this.forest[minIdx]!.key) minIdx = i;
    }
    const minNode = this.forest[minIdx]!;
    this.forest.splice(minIdx, 1);
    // Children form a new heap (in reverse order)
    const childForest: Forest<T> = [...minNode.children].reverse();
    this.forest = unionForests(this.forest, childForest);
    this._size--;
    return { key: minNode.key, value: minNode.value };
  }

  /** Merge another heap into this one - O(log n) */
  merge(other: BinomialHeapMerge<T>): void {
    this.forest = unionForests(this.forest, other.forest);
    this._size += other._size;
    other.forest = [];
    other._size = 0;
  }
}
