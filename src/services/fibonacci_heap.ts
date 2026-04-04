/**
 * Fibonacci Heap - amortized O(1) insert/findMin, O(log n) deleteMin.
 */
interface FNode {
  value: number;
  degree: number;
  marked: boolean;
  children: FNode[];
  parent: FNode | null;
}

function makeNode(v: number): FNode {
  return { value: v, degree: 0, marked: false, children: [], parent: null };
}

export class FibonacciHeap {
  private roots: FNode[] = [];
  private minNode: FNode | null = null;
  private _size = 0;

  insert(value: number): void {
    const node = makeNode(value);
    this.roots.push(node);
    if (!this.minNode || value < this.minNode.value) this.minNode = node;
    this._size++;
  }

  findMin(): number | null {
    return this.minNode?.value ?? null;
  }

  deleteMin(): number | null {
    if (!this.minNode) return null;
    const min = this.minNode.value;

    // Add children of min to roots
    for (const child of this.minNode.children) {
      child.parent = null;
      this.roots.push(child);
    }

    this.roots = this.roots.filter(r => r !== this.minNode);
    this._size--;

    if (this.roots.length === 0) {
      this.minNode = null;
    } else {
      this._consolidate();
    }

    return min;
  }

  private _consolidate(): void {
    const maxDeg = Math.ceil(Math.log2(this._size + 1)) + 2;
    const degTable: Array<FNode | null> = new Array(maxDeg).fill(null);

    for (let root of [...this.roots]) {
      let cur = root;
      while (degTable[cur.degree] !== null) {
        let other = degTable[cur.degree]!;
        degTable[cur.degree] = null;
        if (cur.value > other.value) [cur, other] = [other, cur];
        other.parent = cur;
        cur.children.push(other);
        cur.degree++;
      }
      degTable[cur.degree] = cur;
    }

    this.roots = degTable.filter(Boolean) as FNode[];
    this.minNode = this.roots.reduce((m, r) => r.value < m.value ? r : m, this.roots[0]);
  }

  merge(other: FibonacciHeap): void {
    this.roots.push(...other.roots);
    if (!this.minNode || (other.minNode && other.minNode.value < this.minNode.value)) {
      this.minNode = other.minNode;
    }
    this._size += other._size;
  }

  size(): number {
    return this._size;
  }
}
