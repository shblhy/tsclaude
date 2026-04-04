/** Augmented BST-based interval tree for stabbing and overlap queries in O(log n + k) */

interface ITNode<T> {
  lo: number;
  hi: number;
  maxHi: number;
  value: T;
  left: ITNode<T> | null;
  right: ITNode<T> | null;
}

function newNode<T>(lo: number, hi: number, value: T): ITNode<T> {
  return { lo, hi, maxHi: hi, value, left: null, right: null };
}

function maxHi<T>(n: ITNode<T> | null): number {
  return n ? n.maxHi : -Infinity;
}

function fixMax<T>(n: ITNode<T>): void {
  n.maxHi = Math.max(n.hi, maxHi(n.left), maxHi(n.right));
}

function insertNode<T>(node: ITNode<T> | null, lo: number, hi: number, value: T): ITNode<T> {
  if (!node) return newNode(lo, hi, value);
  if (lo < node.lo || (lo === node.lo && hi < node.hi)) {
    node.left = insertNode(node.left, lo, hi, value);
  } else {
    node.right = insertNode(node.right, lo, hi, value);
  }
  fixMax(node);
  return node;
}

function stabQuery<T>(node: ITNode<T> | null, point: number, result: T[]): void {
  if (!node || node.maxHi < point) return;
  if (node.lo <= point && point <= node.hi) result.push(node.value);
  if (node.left && node.left.maxHi >= point) stabQuery(node.left, point, result);
  stabQuery(node.right, point, result);
}

function overlapQuery<T>(node: ITNode<T> | null, lo: number, hi: number, result: T[]): void {
  if (!node || node.maxHi < lo) return;
  if (node.lo <= hi && node.hi >= lo) result.push(node.value);
  overlapQuery(node.left, lo, hi, result);
  if (node.lo <= hi) overlapQuery(node.right, lo, hi, result);
}

export class AugmentedIntervalTree<T> {
  private root: ITNode<T> | null = null;

  /** Insert interval [lo, hi] with associated value */
  insert(lo: number, hi: number, value: T): void {
    this.root = insertNode(this.root, lo, hi, value);
  }

  /** Find all values whose intervals contain the given point */
  stabQuery(point: number): T[] {
    const result: T[] = [];
    stabQuery(this.root, point, result);
    return result;
  }

  /** Find all values whose intervals overlap [lo, hi] */
  overlapQuery(lo: number, hi: number): T[] {
    const result: T[] = [];
    overlapQuery(this.root, lo, hi, result);
    return result;
  }
}
