/**
 * Weight-Balanced Tree (BB-tree) - balanced BST based on subtree sizes.
 * Supports O(log n) operations including rank and select.
 */
const DELTA = 3;
const GAMMA = 2;

interface WBNode<T> {
  key: T;
  left: WBNode<T> | null;
  right: WBNode<T> | null;
  size: number;
}

function size<T>(n: WBNode<T> | null): number {
  return n ? n.size : 0;
}

function node<T>(key: T, left: WBNode<T> | null = null, right: WBNode<T> | null = null): WBNode<T> {
  return { key, left, right, size: 1 + size(left) + size(right) };
}

function rotateLeft<T>(n: WBNode<T>): WBNode<T> {
  const r = n.right!;
  return node(r.key, node(n.key, n.left, r.left), r.right);
}

function rotateRight<T>(n: WBNode<T>): WBNode<T> {
  const l = n.left!;
  return node(l.key, l.left, node(n.key, l.right, n.right));
}

function balance<T>(n: WBNode<T>): WBNode<T> {
  const ln = size(n.left), rn = size(n.right);
  if (ln + rn <= 1) return { ...n, size: 1 + ln + rn };
  if (rn > DELTA * ln) {
    const r = n.right!;
    if (size(r.left) < GAMMA * size(r.right)) return rotateLeft(n);
    return rotateLeft({ ...n, right: rotateRight(r) });
  }
  if (ln > DELTA * rn) {
    const l = n.left!;
    if (size(l.right) < GAMMA * size(l.left)) return rotateRight(n);
    return rotateRight({ ...n, left: rotateLeft(l) });
  }
  return { ...n, size: 1 + ln + rn };
}

function insert<T>(n: WBNode<T> | null, key: T, cmp: (a: T, b: T) => number): WBNode<T> {
  if (!n) return node(key);
  const c = cmp(key, n.key);
  if (c < 0) return balance({ ...n, left: insert(n.left, key, cmp), size: n.size + 1 });
  if (c > 0) return balance({ ...n, right: insert(n.right, key, cmp), size: n.size + 1 });
  return n;
}

function findMin<T>(n: WBNode<T>): WBNode<T> {
  return n.left ? findMin(n.left) : n;
}

function deleteMin<T>(n: WBNode<T>): WBNode<T> | null {
  if (!n.left) return n.right;
  return balance({ ...n, left: deleteMin(n.left), size: n.size - 1 });
}

function del<T>(n: WBNode<T> | null, key: T, cmp: (a: T, b: T) => number): WBNode<T> | null {
  if (!n) return null;
  const c = cmp(key, n.key);
  if (c < 0) return balance({ ...n, left: del(n.left, key, cmp), size: n.size - 1 });
  if (c > 0) return balance({ ...n, right: del(n.right, key, cmp), size: n.size - 1 });
  if (!n.right) return n.left;
  const m = findMin(n.right);
  return balance({ ...m, left: n.left, right: deleteMin(n.right), size: n.size - 1 });
}

function contains<T>(n: WBNode<T> | null, key: T, cmp: (a: T, b: T) => number): boolean {
  if (!n) return false;
  const c = cmp(key, n.key);
  if (c < 0) return contains(n.left, key, cmp);
  if (c > 0) return contains(n.right, key, cmp);
  return true;
}

function inorder<T>(n: WBNode<T> | null, acc: T[]): void {
  if (!n) return;
  inorder(n.left, acc);
  acc.push(n.key);
  inorder(n.right, acc);
}

function rank<T>(n: WBNode<T> | null, key: T, cmp: (a: T, b: T) => number): number {
  if (!n) return 0;
  const c = cmp(key, n.key);
  if (c < 0) return rank(n.left, key, cmp);
  if (c > 0) return size(n.left) + 1 + rank(n.right, key, cmp);
  return size(n.left);
}

function select<T>(n: WBNode<T> | null, k: number): T | null {
  if (!n) return null;
  const ls = size(n.left);
  if (k < ls) return select(n.left, k);
  if (k > ls) return select(n.right, k - ls - 1);
  return n.key;
}

export class WeightBalancedTree<T> {
  private root: WBNode<T> | null = null;
  private cmp: (a: T, b: T) => number;

  constructor(comparator?: (a: T, b: T) => number) {
    this.cmp = comparator ?? ((a, b) => a < b ? -1 : a > b ? 1 : 0);
  }

  insert(key: T): void { this.root = insert(this.root, key, this.cmp); }
  delete(key: T): void { this.root = del(this.root, key, this.cmp); }
  contains(key: T): boolean { return contains(this.root, key, this.cmp); }
  size(): number { return size(this.root); }
  inorder(): T[] { const r: T[] = []; inorder(this.root, r); return r; }
  rank(key: T): number { return rank(this.root, key, this.cmp); }
  select(k: number): T | null { return select(this.root, k); }
}
