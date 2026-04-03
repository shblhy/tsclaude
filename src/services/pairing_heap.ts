/**
 * PairingHeap - 配对堆
 *
 * 一种摊还效率优于二叉堆的优先队列，支持：
 * - O(1) 插入和 findMin
 * - O(log n) 摊还 deleteMin
 * - O(1) 合并两个堆
 */

interface HeapNode<T> {
  value: T;
  children: HeapNode<T>[];
}

function link<T>(a: HeapNode<T>, b: HeapNode<T>, cmp: (x: T, y: T) => number): HeapNode<T> {
  if (cmp(a.value, b.value) <= 0) {
    a.children.push(b);
    return a;
  }
  b.children.push(a);
  return b;
}

function mergePairs<T>(nodes: HeapNode<T>[], cmp: (x: T, y: T) => number): HeapNode<T> | null {
  if (nodes.length === 0) return null;
  if (nodes.length === 1) return nodes[0];
  // Two-pass pairing
  const pairs: HeapNode<T>[] = [];
  for (let i = 0; i + 1 < nodes.length; i += 2) {
    pairs.push(link(nodes[i], nodes[i + 1], cmp));
  }
  if (nodes.length % 2 === 1) pairs.push(nodes[nodes.length - 1]);
  // Right-to-left merge
  let result = pairs[pairs.length - 1];
  for (let i = pairs.length - 2; i >= 0; i--) {
    result = link(pairs[i], result, cmp);
  }
  return result;
}

export class PairingHeap<T> {
  private root: HeapNode<T> | null = null;
  private _size = 0;
  private cmp: (a: T, b: T) => number;

  constructor(compare?: (a: T, b: T) => number) {
    this.cmp = compare ?? ((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  /** 插入元素 */
  insert(value: T): void {
    const node: HeapNode<T> = { value, children: [] };
    this.root = this.root ? link(this.root, node, this.cmp) : node;
    this._size++;
  }

  /** 查看最小值（不删除） */
  findMin(): T | undefined {
    return this.root?.value;
  }

  /** 删除并返回最小值 */
  deleteMin(): T | undefined {
    if (!this.root) return undefined;
    const min = this.root.value;
    this.root = mergePairs(this.root.children, this.cmp);
    this._size--;
    return min;
  }

  /** 合并另一个堆（destructive） */
  merge(other: PairingHeap<T>): void {
    if (!other.root) return;
    this.root = this.root ? link(this.root, other.root, this.cmp) : other.root;
    this._size += other._size;
    other.root = null;
    other._size = 0;
  }

  isEmpty(): boolean {
    return this.root === null;
  }

  size(): number {
    return this._size;
  }
}
