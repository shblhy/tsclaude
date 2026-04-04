/**
 * Binomial Heap - a forest of binomial trees supporting O(log n) merge.
 */
interface BNode {
  value: number;
  degree: number;
  children: BNode[];
}

function linkTrees(a: BNode, b: BNode): BNode {
  if (a.value <= b.value) {
    a.children.push(b);
    a.degree++;
    return a;
  }
  b.children.push(a);
  b.degree++;
  return b;
}

function mergeForests(a: BNode[], b: BNode[]): BNode[] {
  const result: BNode[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i].degree <= b[j].degree) result.push(a[i++]);
    else result.push(b[j++]);
  }
  while (i < a.length) result.push(a[i++]);
  while (j < b.length) result.push(b[j++]);
  return result;
}

function consolidate(trees: BNode[]): BNode[] {
  const result: BNode[] = [];
  let carry: BNode | null = null;

  for (let i = 0; i < trees.length || carry !== null; i++) {
    const t = i < trees.length ? trees[i] : null;
    if (!carry && !t) break;
    if (!carry) { result.push(t!); continue; }
    if (!t) { result.push(carry); carry = null; continue; }
    if (carry.degree < t.degree) { result.push(carry); carry = null; if (t) result.push(t); }
    else if (carry.degree > t.degree) { result.push(t); }
    else carry = linkTrees(carry, t);
  }

  return result;
}

export class BinomialHeap {
  private trees: BNode[] = [];
  private _size = 0;

  insert(value: number): void {
    const node: BNode = { value, degree: 0, children: [] };
    this.trees = consolidate(mergeForests(this.trees, [node]));
    this._size++;
  }

  findMin(): number | null {
    if (this.trees.length === 0) return null;
    return Math.min(...this.trees.map(t => t.value));
  }

  deleteMin(): number | null {
    if (this.trees.length === 0) return null;
    let minIdx = 0;
    for (let i = 1; i < this.trees.length; i++) {
      if (this.trees[i].value < this.trees[minIdx].value) minIdx = i;
    }
    const minNode = this.trees[minIdx];
    this.trees.splice(minIdx, 1);
    const children = minNode.children.reverse();
    this.trees = consolidate(mergeForests(this.trees, children));
    this._size--;
    return minNode.value;
  }

  merge(other: BinomialHeap): void {
    this.trees = consolidate(mergeForests(this.trees, other.trees));
    this._size += other._size;
  }

  size(): number {
    return this._size;
  }
}
