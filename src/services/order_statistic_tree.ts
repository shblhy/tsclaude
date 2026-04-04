// Order Statistic Tree: augmented BST supporting kth-smallest and rank queries in O(log n)
interface OSNode<T> {
  value: T;
  size: number;
  left: OSNode<T> | null;
  right: OSNode<T> | null;
}

function sz<T>(n: OSNode<T> | null): number {
  return n ? n.size : 0;
}

function update<T>(n: OSNode<T>): void {
  n.size = 1 + sz(n.left) + sz(n.right);
}

function rotateRight<T>(y: OSNode<T>): OSNode<T> {
  const x = y.left!;
  y.left = x.right;
  x.right = y;
  update(y);
  update(x);
  return x;
}

function rotateLeft<T>(x: OSNode<T>): OSNode<T> {
  const y = x.right!;
  x.right = y.left;
  y.left = x;
  update(x);
  update(y);
  return y;
}

function insert<T>(root: OSNode<T> | null, value: T, cmp: (a: T, b: T) => number): OSNode<T> {
  if (!root) return { value, size: 1, left: null, right: null };
  if (cmp(value, root.value) <= 0) root.left = insert(root.left, value, cmp);
  else root.right = insert(root.right, value, cmp);
  update(root);
  return root;
}

function deleteMin<T>(root: OSNode<T>): OSNode<T> | null {
  if (!root.left) return root.right;
  root.left = deleteMin(root.left);
  update(root);
  return root;
}

function minNode<T>(root: OSNode<T>): OSNode<T> {
  return root.left ? minNode(root.left) : root;
}

function deleteNode<T>(root: OSNode<T> | null, value: T, cmp: (a: T, b: T) => number): OSNode<T> | null {
  if (!root) return null;
  const c = cmp(value, root.value);
  if (c < 0) root.left = deleteNode(root.left, value, cmp);
  else if (c > 0) root.right = deleteNode(root.right, value, cmp);
  else {
    if (!root.right) return root.left;
    if (!root.left) return root.right;
    const successor = minNode(root.right);
    root.value = successor.value;
    root.right = deleteMin(root.right);
  }
  update(root);
  return root;
}

export class OrderStatisticTree<T> {
  private root: OSNode<T> | null = null;

  constructor(private cmp: (a: T, b: T) => number = (a, b) => (a < b ? -1 : a > b ? 1 : 0)) {}

  insert(value: T): void {
    this.root = insert(this.root, value, this.cmp);
  }

  delete(value: T): void {
    this.root = deleteNode(this.root, value, this.cmp);
  }

  // 1-indexed rank of first occurrence (smallest rank for duplicates)
  rank(value: T): number {
    let node = this.root;
    let rank = 1;
    let found = -1;
    while (node) {
      const c = this.cmp(value, node.value);
      if (c < 0) {
        node = node.left;
      } else if (c > 0) {
        rank += sz(node.left) + 1;
        node = node.right;
      } else {
        found = rank + sz(node.left);
        // Try to find earlier occurrence in left subtree
        node = node.left;
      }
    }
    return found;
  }

  // 1-indexed kth smallest
  kthSmallest(k: number): T | undefined {
    if (k < 1 || k > sz(this.root)) return undefined;
    let node = this.root;
    while (node) {
      const leftSize = sz(node.left);
      if (k <= leftSize) node = node.left;
      else if (k === leftSize + 1) return node.value;
      else { k -= leftSize + 1; node = node.right; }
    }
    return undefined;
  }

  size(): number {
    return sz(this.root);
  }
}
