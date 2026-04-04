interface SkewNode<T> {
  value: T;
  left: SkewNode<T> | null;
  right: SkewNode<T> | null;
}

export class SkewHeap<T> {
  private root: SkewNode<T> | null = null;
  private _size = 0;

  constructor(private readonly compare: (a: T, b: T) => number) {}

  private mergeNodes(a: SkewNode<T> | null, b: SkewNode<T> | null): SkewNode<T> | null {
    if (!a) return b;
    if (!b) return a;
    if (this.compare(a.value, b.value) > 0) {
      [a, b] = [b, a];
    }
    // Merge a's right subtree with b, then swap children
    a.right = this.mergeNodes(a.right, b);
    // Swap left and right (the "skew" operation)
    const tmp = a.left;
    a.left = a.right;
    a.right = tmp;
    return a;
  }

  insert(value: T): void {
    const node: SkewNode<T> = { value, left: null, right: null };
    this.root = this.mergeNodes(this.root, node);
    this._size++;
  }

  findMin(): T | undefined {
    return this.root?.value;
  }

  extractMin(): T | undefined {
    if (!this.root) return undefined;
    const min = this.root.value;
    this.root = this.mergeNodes(this.root.left, this.root.right);
    this._size--;
    return min;
  }

  merge(other: SkewHeap<T>): void {
    this.root = this.mergeNodes(this.root, other.root);
    this._size += other._size;
    other.root = null;
    other._size = 0;
  }

  size(): number {
    return this._size;
  }
}
