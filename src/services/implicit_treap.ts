/**
 * Implicit Treap: a balanced BST that uses implicit keys (array indices).
 * Supports O(log n) insert, erase, get, and range reverse operations.
 * The "implicit key" means the key is the node's position in the sequence.
 */

interface TreapNode<T> {
  val: T;
  priority: number;
  size: number;
  reversed: boolean;
  left: TreapNode<T> | null;
  right: TreapNode<T> | null;
}

function newNode<T>(val: T): TreapNode<T> {
  return {
    val,
    priority: Math.random(),
    size: 1,
    reversed: false,
    left: null,
    right: null,
  };
}

function sz<T>(node: TreapNode<T> | null): number {
  return node ? node.size : 0;
}

function update<T>(node: TreapNode<T>): void {
  if (node) node.size = 1 + sz(node.left) + sz(node.right);
}

function pushDown<T>(node: TreapNode<T>): void {
  if (node.reversed) {
    const tmp = node.left;
    node.left = node.right;
    node.right = tmp;
    if (node.left) node.left.reversed = !node.left.reversed;
    if (node.right) node.right.reversed = !node.right.reversed;
    node.reversed = false;
  }
}

/** Split into left (size k) and right (rest). */
function split<T>(
  node: TreapNode<T> | null,
  k: number
): [TreapNode<T> | null, TreapNode<T> | null] {
  if (!node) return [null, null];
  pushDown(node);
  const leftSize = sz(node.left);
  if (leftSize >= k) {
    const [l, r] = split(node.left, k);
    node.left = r;
    update(node);
    return [l, node];
  } else {
    const [l, r] = split(node.right, k - leftSize - 1);
    node.right = l;
    update(node);
    return [node, r];
  }
}

function merge<T>(
  left: TreapNode<T> | null,
  right: TreapNode<T> | null
): TreapNode<T> | null {
  if (!left) return right;
  if (!right) return left;
  pushDown(left);
  pushDown(right);
  if (left.priority > right.priority) {
    left.right = merge(left.right, right);
    update(left);
    return left;
  } else {
    right.left = merge(left, right.left);
    update(right);
    return right;
  }
}

export class ImplicitTreap<T> {
  private root: TreapNode<T> | null = null;

  size(): number {
    return sz(this.root);
  }

  /** Insert val at index pos (0-indexed). */
  insert(pos: number, val: T): void {
    const node = newNode(val);
    const [l, r] = split(this.root, pos);
    this.root = merge(merge(l, node), r);
  }

  /** Remove element at index pos. */
  erase(pos: number): void {
    const [l, mr] = split(this.root, pos);
    const [, r] = split(mr, 1);
    this.root = merge(l, r);
  }

  /** Get element at index pos. */
  get(pos: number): T {
    const [l, mr] = split(this.root, pos);
    const [m, r] = split(mr, 1);
    const val = m!.val;
    this.root = merge(merge(l, m), r);
    return val;
  }

  /** Reverse subarray [l, r] inclusive (0-indexed). */
  reverse(l: number, r: number): void {
    const [left, mr] = split(this.root, l);
    const [mid, right] = split(mr, r - l + 1);
    if (mid) mid.reversed = !mid.reversed;
    this.root = merge(merge(left, mid), right);
  }

  /** Convert treap to sorted array. */
  toArray(): T[] {
    const result: T[] = [];
    const traverse = (node: TreapNode<T> | null): void => {
      if (!node) return;
      pushDown(node);
      traverse(node.left);
      result.push(node.val);
      traverse(node.right);
    };
    traverse(this.root);
    return result;
  }
}
