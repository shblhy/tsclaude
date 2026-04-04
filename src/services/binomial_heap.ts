// Binomial Heap: O(log n) insert/extractMin/merge
interface BNode<T> {
  key: T;
  degree: number;
  parent: BNode<T> | null;
  child: BNode<T> | null;
  sibling: BNode<T> | null;
}

export class BinomialHeap<T> {
  private head: BNode<T> | null = null;
  private _size = 0;

  private newNode(key: T): BNode<T> {
    return { key, degree: 0, parent: null, child: null, sibling: null };
  }

  private link(y: BNode<T>, z: BNode<T>): void {
    y.parent = z; y.sibling = z.child; z.child = y; z.degree++;
  }

  private mergeHeaps(h1: BNode<T> | null, h2: BNode<T> | null): BNode<T> | null {
    if (!h1) return h2; if (!h2) return h1;
    if (h1.degree <= h2.degree) { h1.sibling = this.mergeHeaps(h1.sibling, h2); return h1; }
    h2.sibling = this.mergeHeaps(h1, h2.sibling); return h2;
  }

  private unionHeads(h: BNode<T> | null): BNode<T> | null {
    if (!h) return null;
    let prev: BNode<T> | null = null, cur = h, next = cur.sibling;
    while (next) {
      if (cur.degree !== next.degree || (next.sibling && next.sibling.degree === cur.degree)) {
        prev = cur; cur = next;
      } else if (cur.key <= next.key) {
        cur.sibling = next.sibling; this.link(next, cur);
      } else {
        if (!prev) h = next; else prev.sibling = next;
        this.link(cur, next); cur = next;
      }
      next = cur.sibling;
    }
    return h;
  }

  private insertHead(node: BNode<T>): void {
    const merged = this.mergeHeaps(node, this.head);
    this.head = this.unionHeads(merged);
  }

  insert(key: T): void { this.insertHead(this.newNode(key)); this._size++; }

  findMin(): T | null {
    if (!this.head) return null;
    let min = this.head;
    let cur = this.head.sibling;
    while (cur) { if (cur.key < min.key) min = cur; cur = cur.sibling; }
    return min.key;
  }

  extractMin(): T | null {
    if (!this.head) return null;
    let minPrev: BNode<T> | null = null, min = this.head;
    let prev: BNode<T> | null = null, cur = this.head;
    while (cur) {
      if (cur.key < min.key) { minPrev = prev; min = cur; }
      prev = cur; cur = cur.sibling;
    }
    if (minPrev) minPrev.sibling = min.sibling; else this.head = min.sibling;
    // reverse children
    let child = min.child, childPrev: BNode<T> | null = null;
    while (child) { const next = child.sibling; child.sibling = childPrev; child.parent = null; childPrev = child; child = next; }
    const merged = this.mergeHeaps(childPrev, this.head);
    this.head = this.unionHeads(merged);
    this._size--;
    return min.key;
  }

  merge(other: BinomialHeap<T>): void {
    const merged = this.mergeHeaps(this.head, other.head);
    this.head = this.unionHeads(merged);
    this._size += other._size;
    other.head = null; other._size = 0;
  }

  size(): number { return this._size; }
}
