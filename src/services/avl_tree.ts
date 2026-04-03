/**
 * AVLTree - 自平衡二叉搜索树
 *
 * 支持：
 * - 插入、删除、查找
 * - 自动旋转保持平衡（高度差 ≤ 1）
 * - 中序遍历
 * - 最小值、最大值
 */

interface AVLNode<T> {
  value: T;
  left: AVLNode<T> | null;
  right: AVLNode<T> | null;
  height: number;
}

function nodeHeight<T>(n: AVLNode<T> | null): number {
  return n ? n.height : 0;
}

function updateHeight<T>(n: AVLNode<T>): void {
  n.height = 1 + Math.max(nodeHeight(n.left), nodeHeight(n.right));
}

function balanceFactor<T>(n: AVLNode<T>): number {
  return nodeHeight(n.left) - nodeHeight(n.right);
}

function rotateRight<T>(y: AVLNode<T>): AVLNode<T> {
  const x = y.left!;
  y.left = x.right;
  x.right = y;
  updateHeight(y);
  updateHeight(x);
  return x;
}

function rotateLeft<T>(x: AVLNode<T>): AVLNode<T> {
  const y = x.right!;
  x.right = y.left;
  y.left = x;
  updateHeight(x);
  updateHeight(y);
  return y;
}

function balance<T>(n: AVLNode<T>): AVLNode<T> {
  updateHeight(n);
  const bf = balanceFactor(n);
  if (bf > 1) {
    if (balanceFactor(n.left!) < 0) n.left = rotateLeft(n.left!);
    return rotateRight(n);
  }
  if (bf < -1) {
    if (balanceFactor(n.right!) > 0) n.right = rotateRight(n.right!);
    return rotateLeft(n);
  }
  return n;
}

function insert<T>(node: AVLNode<T> | null, value: T, cmp: (a: T, b: T) => number): AVLNode<T> {
  if (!node) return { value, left: null, right: null, height: 1 };
  const c = cmp(value, node.value);
  if (c < 0) node.left = insert(node.left, value, cmp);
  else if (c > 0) node.right = insert(node.right, value, cmp);
  else return node; // duplicate
  return balance(node);
}

function findMin<T>(node: AVLNode<T>): AVLNode<T> {
  return node.left ? findMin(node.left) : node;
}

function deleteMin<T>(node: AVLNode<T>): AVLNode<T> | null {
  if (!node.left) return node.right;
  node.left = deleteMin(node.left);
  return balance(node);
}

function remove<T>(node: AVLNode<T> | null, value: T, cmp: (a: T, b: T) => number): AVLNode<T> | null {
  if (!node) return null;
  const c = cmp(value, node.value);
  if (c < 0) node.left = remove(node.left, value, cmp);
  else if (c > 0) node.right = remove(node.right, value, cmp);
  else {
    if (!node.right) return node.left;
    const successor = findMin(node.right);
    successor.right = deleteMin(node.right);
    successor.left = node.left;
    return balance(successor);
  }
  return balance(node);
}

function inorder<T>(node: AVLNode<T> | null, result: T[]): void {
  if (!node) return;
  inorder(node.left, result);
  result.push(node.value);
  inorder(node.right, result);
}

export class AVLTree<T> {
  private root: AVLNode<T> | null = null;
  private _size = 0;
  private cmp: (a: T, b: T) => number;

  constructor(compare?: (a: T, b: T) => number) {
    this.cmp = compare ?? ((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  insert(value: T): void {
    const prev = this._size;
    this.root = insert(this.root, value, this.cmp);
    // Count only if actually inserted
    if (this.root && this._countNodes(this.root) > prev) this._size++;
    else this._size = this._countNodes(this.root!);
  }

  private _countNodes(node: AVLNode<T> | null): number {
    if (!node) return 0;
    return 1 + this._countNodes(node.left) + this._countNodes(node.right);
  }

  delete(value: T): void {
    this.root = remove(this.root, value, this.cmp);
    this._size = this._countNodes(this.root);
  }

  contains(value: T): boolean {
    let node = this.root;
    while (node) {
      const c = this.cmp(value, node.value);
      if (c === 0) return true;
      node = c < 0 ? node.left : node.right;
    }
    return false;
  }

  inorder(): T[] {
    const result: T[] = [];
    inorder(this.root, result);
    return result;
  }

  height(): number {
    return nodeHeight(this.root);
  }

  size(): number {
    return this._size;
  }

  min(): T | undefined {
    if (!this.root) return undefined;
    return findMin(this.root).value;
  }

  max(): T | undefined {
    let node = this.root;
    while (node?.right) node = node.right;
    return node?.value;
  }
}
