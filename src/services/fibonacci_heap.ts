// Fibonacci Heap: amortized O(1) insert/findMin/merge, O(log n) extractMin
interface FNode<T> {
  key: T;
  degree: number;
  marked: boolean;
  parent: FNode<T> | null;
  child: FNode<T> | null;
  left: FNode<T>;
  right: FNode<T>;
}

export class FibonacciHeap<T> {
  private min: FNode<T> | null = null;
  private _size = 0;

  private makeNode(key: T): FNode<T> {
    const n = { key, degree: 0, marked: false, parent: null, child: null } as any;
    n.left = n; n.right = n;
    return n as FNode<T>;
  }

  private addToRootList(n: FNode<T>): void {
    if (!this.min) { n.left = n; n.right = n; this.min = n; return; }
    n.right = this.min;
    n.left = this.min.left;
    this.min.left.right = n;
    this.min.left = n;
    if (n.key < this.min.key) this.min = n;
  }

  insert(key: T): void {
    this.addToRootList(this.makeNode(key));
    this._size++;
  }

  findMin(): T | null { return this.min ? this.min.key : null; }

  merge(other: FibonacciHeap<T>): void {
    if (!other.min) return;
    if (!this.min) { this.min = other.min; this._size = other._size; return; }
    // concat root lists
    const lastOther = other.min.left;
    const lastThis = this.min.left;
    lastThis.right = other.min;
    other.min.left = lastThis;
    lastOther.right = this.min;
    this.min.left = lastOther;
    if (other.min.key < this.min.key) this.min = other.min;
    this._size += other._size;
  }

  extractMin(): T | null {
    if (!this.min) return null;
    const z = this.min;
    // add children to root list
    if (z.child) {
      let c = z.child;
      do {
        const nc = c.right;
        c.parent = null;
        this.addNodeToList(c, this.min!);
        c = nc;
      } while (c !== z.child);
    }
    // remove z from root list
    z.left.right = z.right;
    z.right.left = z.left;
    if (z === z.right) { this.min = null; }
    else { this.min = z.right; this.consolidate(); }
    this._size--;
    return z.key;
  }

  private addNodeToList(n: FNode<T>, ref: FNode<T>): void {
    n.right = ref;
    n.left = ref.left;
    ref.left.right = n;
    ref.left = n;
  }

  private consolidate(): void {
    const maxDeg = Math.ceil(Math.log2(this._size + 1)) + 2;
    const A: (FNode<T> | null)[] = new Array(maxDeg + 1).fill(null);
    const roots: FNode<T>[] = [];
    let cur = this.min!;
    do { roots.push(cur); cur = cur.right; } while (cur !== this.min);
    for (let w of roots) {
      let x = w; let d = x.degree;
      while (A[d]) {
        let y = A[d]!;
        if (x.key > y.key) [x, y] = [y, x];
        this.link(y, x);
        A[d] = null; d++;
      }
      A[d] = x;
    }
    this.min = null;
    for (const node of A) {
      if (!node) continue;
      if (!this.min) { node.left = node; node.right = node; this.min = node; }
      else { this.addNodeToList(node, this.min); if (node.key < this.min.key) this.min = node; }
    }
  }

  private link(y: FNode<T>, x: FNode<T>): void {
    y.left.right = y.right; y.right.left = y.left;
    y.parent = x;
    if (!x.child) { x.child = y; y.left = y; y.right = y; }
    else { this.addNodeToList(y, x.child); }
    x.degree++; y.marked = false;
  }

  size(): number { return this._size; }
}
