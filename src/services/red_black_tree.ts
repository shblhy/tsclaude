/**
 * RedBlackTree - 红黑树
 *
 * 左倾红黑树（LLRB）实现，支持：
 * - 插入（自动颜色旋转保持平衡）
 * - 查找
 * - 中序遍历
 * - 最小值、最大值
 */

const RED = true;
const BLACK = false;

interface RBNode<T> {
  value: T;
  left: RBNode<T> | null;
  right: RBNode<T> | null;
  color: boolean; // true=red, false=black
  size: number;
}

function isRed<T>(n: RBNode<T> | null): boolean {
  return n?.color === RED;
}

function nodeSize<T>(n: RBNode<T> | null): number {
  return n ? n.size : 0;
}

function updateSize<T>(n: RBNode<T>): void {
  n.size = 1 + nodeSize(n.left) + nodeSize(n.right);
}

function rotateLeft<T>(h: RBNode<T>): RBNode<T> {
  const x = h.right!;
  h.right = x.left;
  x.left = h;
  x.color = h.color;
  h.color = RED;
  x.size = h.size;
  updateSize(h);
  return x;
}

function rotateRight<T>(h: RBNode<T>): RBNode<T> {
  const x = h.left!;
  h.left = x.right;
  x.right = h;
  x.color = h.color;
  h.color = RED;
  x.size = h.size;
  updateSize(h);
  return x;
}

function flipColors<T>(h: RBNode<T>): void {
  h.color = !h.color;
  if (h.left) h.left.color = !h.left.color;
  if (h.right) h.right.color = !h.right.color;
}

function rbInsert<T>(h: RBNode<T> | null, value: T, cmp: (a: T, b: T) => number): RBNode<T> {
  if (!h) return { value, left: null, right: null, color: RED, size: 1 };
  const c = cmp(value, h.value);
  if (c < 0) h.left = rbInsert(h.left, value, cmp);
  else if (c > 0) h.right = rbInsert(h.right, value, cmp);
  else return h; // duplicate

  if (isRed(h.right) && !isRed(h.left)) h = rotateLeft(h);
  if (isRed(h.left) && isRed(h.left?.left ?? null)) h = rotateRight(h);
  if (isRed(h.left) && isRed(h.right)) flipColors(h);

  updateSize(h);
  return h;
}

function nodeHeight<T>(n: RBNode<T> | null): number {
  if (!n) return 0;
  return 1 + Math.max(nodeHeight(n.left), nodeHeight(n.right));
}

function inorder<T>(n: RBNode<T> | null, result: T[]): void {
  if (!n) return;
  inorder(n.left, result);
  result.push(n.value);
  inorder(n.right, result);
}

export class RedBlackTree<T> {
  private root: RBNode<T> | null = null;
  private cmp: (a: T, b: T) => number;

  constructor(compare?: (a: T, b: T) => number) {
    this.cmp = compare ?? ((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  insert(value: T): void {
    this.root = rbInsert(this.root, value, this.cmp);
    this.root.color = BLACK;
  }

  contains(value: T): boolean {
    let n = this.root;
    while (n) {
      const c = this.cmp(value, n.value);
      if (c === 0) return true;
      n = c < 0 ? n.left : n.right;
    }
    return false;
  }

  inorder(): T[] {
    const result: T[] = [];
    inorder(this.root, result);
    return result;
  }

  size(): number {
    return nodeSize(this.root);
  }

  height(): number {
    return nodeHeight(this.root);
  }

  min(): T | undefined {
    if (!this.root) return undefined;
    let n = this.root;
    while (n.left) n = n.left;
    return n.value;
  }

  max(): T | undefined {
    if (!this.root) return undefined;
    let n = this.root;
    while (n.right) n = n.right;
    return n.value;
  }
}
