/**
 * Order Statistics Tree: augmented BST supporting O(log n) rank and select queries.
 * - kthSmallest(k): returns the k-th smallest element (1-indexed)
 * - countLess(val): counts elements strictly less than val
 * - insert/delete: standard BST operations with size augmentation
 * Implemented as an augmented AVL tree.
 */

interface OSTNode<T> {
  val: T;
  size: number;
  height: number;
  left: OSTNode<T> | null;
  right: OSTNode<T> | null;
}

function sz<T>(n: OSTNode<T> | null): number {
  return n ? n.size : 0;
}

function ht<T>(n: OSTNode<T> | null): number {
  return n ? n.height : 0;
}

function update<T>(n: OSTNode<T>): void {
  n.size = 1 + sz(n.left) + sz(n.right);
  n.height = 1 + Math.max(ht(n.left), ht(n.right));
}

function rotateRight<T>(y: OSTNode<T>): OSTNode<T> {
  const x = y.left!;
  y.left = x.right;
  x.right = y;
  update(y);
  update(x);
  return x;
}

function rotateLeft<T>(x: OSTNode<T>): OSTNode<T> {
  const y = x.right!;
  x.right = y.left;
  y.left = x;
  update(x);
  update(y);
  return y;
}

function balance<T>(n: OSTNode<T>): OSTNode<T> {
  update(n);
  const bf = ht(n.left) - ht(n.right);
  if (bf > 1) {
    if (ht(n.left!.left) < ht(n.left!.right)) {
      n.left = rotateLeft(n.left!);
    }
    return rotateRight(n);
  }
  if (bf < -1) {
    if (ht(n.right!.right) < ht(n.right!.left)) {
      n.right = rotateRight(n.right!);
    }
    return rotateLeft(n);
  }
  return n;
}

function insert<T>(node: OSTNode<T> | null, val: T, cmp: (a: T, b: T) => number): OSTNode<T> {
  if (!node) return { val, size: 1, height: 1, left: null, right: null };
  if (cmp(val, node.val) <= 0) {
    node.left = insert(node.left, val, cmp);
  } else {
    node.right = insert(node.right, val, cmp);
  }
  return balance(node);
}

function minNode<T>(node: OSTNode<T>): OSTNode<T> {
  while (node.left) node = node.left;
  return node;
}

function deleteMin<T>(node: OSTNode<T>): OSTNode<T> | null {
  if (!node.left) return node.right;
  node.left = deleteMin(node.left);
  return balance(node);
}

function deleteVal<T>(node: OSTNode<T> | null, val: T, cmp: (a: T, b: T) => number, deleted: { done: boolean }): OSTNode<T> | null {
  if (!node) return null;
  const c = cmp(val, node.val);
  if (c < 0) {
    node.left = deleteVal(node.left, val, cmp, deleted);
  } else if (c > 0) {
    node.right = deleteVal(node.right, val, cmp, deleted);
  } else {
    deleted.done = true;
    if (!node.right) return node.left;
    if (!node.left) return node.right;
    const successor = minNode(node.right);
    node.val = successor.val;
    node.right = deleteMin(node.right);
  }
  return balance(node);
}

function kth<T>(node: OSTNode<T> | null, k: number): T {
  if (!node) throw new Error(`k=${k} out of range`);
  const leftSize = sz(node.left);
  if (k <= leftSize) return kth(node.left, k);
  if (k === leftSize + 1) return node.val;
  return kth(node.right, k - leftSize - 1);
}

function countLess<T>(node: OSTNode<T> | null, val: T, cmp: (a: T, b: T) => number): number {
  if (!node) return 0;
  const c = cmp(val, node.val);
  if (c <= 0) return countLess(node.left, val, cmp);
  return 1 + sz(node.left) + countLess(node.right, val, cmp);
}

export class OrderStatisticsTree<T> {
  private root: OSTNode<T> | null = null;
  private cmp: (a: T, b: T) => number;

  constructor(comparator?: (a: T, b: T) => number) {
    this.cmp = comparator ?? ((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  size(): number {
    return sz(this.root);
  }

  insert(val: T): void {
    this.root = insert(this.root, val, this.cmp);
  }

  delete(val: T): void {
    const d = { done: false };
    this.root = deleteVal(this.root, val, this.cmp, d);
  }

  /** Returns the k-th smallest element (1-indexed). */
  kthSmallest(k: number): T {
    return kth(this.root, k);
  }

  /** Counts elements strictly less than val. */
  countLess(val: T): number {
    return countLess(this.root, val, this.cmp);
  }
}
