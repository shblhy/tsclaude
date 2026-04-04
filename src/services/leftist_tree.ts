interface LeftistNode<T> {
  value: T;
  rank: number;
  left: LeftistNode<T> | null;
  right: LeftistNode<T> | null;
}

export class LeftistTree<T> {
  private root: LeftistNode<T> | null = null;
  private _size = 0;

  private static mergeNodes<T>(
    a: LeftistNode<T> | null,
    b: LeftistNode<T> | null,
    cmp: (x: T, y: T) => number
  ): LeftistNode<T> | null {
    if (!a) return b;
    if (!b) return a;
    if (cmp(a.value, b.value) > 0) [a, b] = [b, a];
    a.right = LeftistTree.mergeNodes(a.right, b, cmp);
    const leftRank = a.left ? a.left.rank : 0;
    const rightRank = a.right ? a.right.rank : 0;
    if (leftRank < rightRank) [a.left, a.right] = [a.right, a.left];
    a.rank = (a.right ? a.right.rank : 0) + 1;
    return a;
  }

  constructor(private cmp: (a: T, b: T) => number = (a, b) => (a < b ? -1 : a > b ? 1 : 0)) {}

  insert(value: T): void {
    const node: LeftistNode<T> = { value, rank: 1, left: null, right: null };
    this.root = LeftistTree.mergeNodes(this.root, node, this.cmp);
    this._size++;
  }

  peekMin(): T | undefined {
    return this.root?.value;
  }

  extractMin(): T | undefined {
    if (!this.root) return undefined;
    const min = this.root.value;
    this.root = LeftistTree.mergeNodes(this.root.left, this.root.right, this.cmp);
    this._size--;
    return min;
  }

  size(): number {
    return this._size;
  }

  static merge<T>(a: LeftistTree<T>, b: LeftistTree<T>): LeftistTree<T> {
    const result = new LeftistTree<T>(a.cmp);
    result.root = LeftistTree.mergeNodes(a.root, b.root, a.cmp);
    result._size = a._size + b._size;
    return result;
  }
}
