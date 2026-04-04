/** Order Statistics Treap: augmented BST supporting kth-smallest and rank queries in O(log n) */

interface TreapNode<T> {
  key: T;
  priority: number;
  size: number;
  left: TreapNode<T> | null;
  right: TreapNode<T> | null;
}

function nodeSize<T>(n: TreapNode<T> | null): number {
  return n ? n.size : 0;
}

function update<T>(n: TreapNode<T>): void {
  n.size = 1 + nodeSize(n.left) + nodeSize(n.right);
}

function rotateRight<T>(y: TreapNode<T>): TreapNode<T> {
  const x = y.left!;
  y.left = x.right;
  x.right = y;
  update(y);
  update(x);
  return x;
}

function rotateLeft<T>(x: TreapNode<T>): TreapNode<T> {
  const y = x.right!;
  x.right = y.left;
  y.left = x;
  update(x);
  update(y);
  return y;
}

function insert<T>(node: TreapNode<T> | null, key: T, priority: number, cmp: (a: T, b: T) => number): TreapNode<T> {
  if (!node) return { key, priority, size: 1, left: null, right: null };
  const c = cmp(key, node.key);
  if (c < 0) {
    node.left = insert(node.left, key, priority, cmp);
    if (node.left.priority > node.priority) node = rotateRight(node);
  } else if (c > 0) {
    node.right = insert(node.right, key, priority, cmp);
    if (node.right.priority > node.priority) node = rotateLeft(node);
  }
  update(node);
  return node;
}

function deleteNode<T>(node: TreapNode<T> | null, key: T, cmp: (a: T, b: T) => number): TreapNode<T> | null {
  if (!node) return null;
  const c = cmp(key, node.key);
  if (c < 0) {
    node.left = deleteNode(node.left, key, cmp);
  } else if (c > 0) {
    node.right = deleteNode(node.right, key, cmp);
  } else {
    if (!node.left) return node.right;
    if (!node.right) return node.left;
    if (node.left.priority > node.right.priority) {
      node = rotateRight(node);
      node.right = deleteNode(node.right, key, cmp);
    } else {
      node = rotateLeft(node);
      node.left = deleteNode(node.left, key, cmp);
    }
  }
  update(node);
  return node;
}

function kthSmallest<T>(node: TreapNode<T> | null, k: number): T {
  if (!node) throw new RangeError('k out of range');
  const leftSize = nodeSize(node.left);
  if (k < leftSize) return kthSmallest(node.left, k);
  if (k === leftSize) return node.key;
  return kthSmallest(node.right, k - leftSize - 1);
}

function rank<T>(node: TreapNode<T> | null, key: T, cmp: (a: T, b: T) => number): number {
  if (!node) return 0;
  const c = cmp(key, node.key);
  if (c <= 0) return rank(node.left, key, cmp);
  return nodeSize(node.left) + 1 + rank(node.right, key, cmp);
}

export class OrderStatisticTreap<T> {
  private root: TreapNode<T> | null = null;
  private readonly cmp: (a: T, b: T) => number;

  constructor(comparator?: (a: T, b: T) => number) {
    this.cmp = comparator ?? ((a, b) => a < b ? -1 : a > b ? 1 : 0);
  }

  insert(key: T): void {
    this.root = insert(this.root, key, Math.random(), this.cmp);
  }

  delete(key: T): void {
    this.root = deleteNode(this.root, key, this.cmp);
  }

  /** Returns the kth smallest element (0-indexed) */
  kthSmallest(k: number): T {
    return kthSmallest(this.root, k);
  }

  /** Returns count of elements strictly less than key */
  rank(key: T): number {
    return rank(this.root, key, this.cmp);
  }

  size(): number {
    return nodeSize(this.root);
  }
}
