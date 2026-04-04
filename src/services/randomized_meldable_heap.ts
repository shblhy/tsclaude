/**
 * Randomized Meldable Heap (also known as Randomized Meldable Priority Queue)
 * A min-heap that supports efficient meld operations in O(log n) expected time.
 * Each meld randomly chooses which subtree to recurse into.
 */

interface HeapNode<T> {
  key: T;
  left: HeapNode<T> | null;
  right: HeapNode<T> | null;
}

export class RandomizedMeldableHeap<T> {
  private root: HeapNode<T> | null = null;
  private _size: number = 0;
  private compare: (a: T, b: T) => number;

  constructor(compare?: (a: T, b: T) => number) {
    this.compare = compare ?? ((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  private meldNodes(
    a: HeapNode<T> | null,
    b: HeapNode<T> | null
  ): HeapNode<T> | null {
    if (a === null) return b;
    if (b === null) return a;

    // Ensure a has the smaller key (min-heap)
    if (this.compare(a.key, b.key) > 0) {
      [a, b] = [b, a];
    }

    // Randomly meld into left or right subtree
    if (Math.random() < 0.5) {
      a.left = this.meldNodes(a.left, b);
    } else {
      a.right = this.meldNodes(a.right, b);
    }

    return a;
  }

  /** Insert a new key into the heap */
  insert(key: T): void {
    const node: HeapNode<T> = { key, left: null, right: null };
    this.root = this.meldNodes(this.root, node);
    this._size++;
  }

  /** Return the minimum key without removing it */
  min(): T | null {
    return this.root?.key ?? null;
  }

  /** Remove and return the minimum key */
  deleteMin(): T | null {
    if (this.root === null) return null;
    const minKey = this.root.key;
    this.root = this.meldNodes(this.root.left, this.root.right);
    this._size--;
    return minKey;
  }

  /** Meld another heap into this heap (destructive for the other heap) */
  meld(other: RandomizedMeldableHeap<T>): void {
    this.root = this.meldNodes(this.root, other.root);
    this._size += other._size;
    other.root = null;
    other._size = 0;
  }

  /** Return the number of elements in the heap */
  size(): number {
    return this._size;
  }

  /** Check if the heap is empty */
  isEmpty(): boolean {
    return this._size === 0;
  }
}
