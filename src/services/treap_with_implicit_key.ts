// Treap with implicit key - maintains order by position, supports split/merge/insert/delete/reverse
interface TreapNode {
  priority: number;
  size: number;
  value: number;
  lazy: boolean; // reverse flag
  left: TreapNode | null;
  right: TreapNode | null;
}

function newNode(value: number): TreapNode {
  return { priority: Math.random(), size: 1, value, lazy: false, left: null, right: null };
}

function getSize(node: TreapNode | null): number {
  return node ? node.size : 0;
}

function pushDown(node: TreapNode): void {
  if (node.lazy) {
    const tmp = node.left;
    node.left = node.right;
    node.right = tmp;
    if (node.left) node.left.lazy = !node.left.lazy;
    if (node.right) node.right.lazy = !node.right.lazy;
    node.lazy = false;
  }
}

function update(node: TreapNode): void {
  node.size = 1 + getSize(node.left) + getSize(node.right);
}

// Split by size: left has `k` elements, right has the rest
function split(node: TreapNode | null, k: number): [TreapNode | null, TreapNode | null] {
  if (!node) return [null, null];
  pushDown(node);
  const leftSize = getSize(node.left);
  if (leftSize >= k) {
    const [ll, lr] = split(node.left, k);
    node.left = lr;
    update(node);
    return [ll, node];
  } else {
    const [rl, rr] = split(node.right, k - leftSize - 1);
    node.right = rl;
    update(node);
    return [node, rr];
  }
}

function merge(left: TreapNode | null, right: TreapNode | null): TreapNode | null {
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

export class ImplicitTreap {
  private root: TreapNode | null = null;

  get size(): number {
    return getSize(this.root);
  }

  insert(pos: number, value: number): void {
    const node = newNode(value);
    const [left, right] = split(this.root, pos);
    this.root = merge(merge(left, node), right);
  }

  delete(pos: number): void {
    const [left, rightFull] = split(this.root, pos);
    const [, right] = split(rightFull, 1);
    this.root = merge(left, right);
  }

  reverse(l: number, r: number): void {
    const [left, rightFull] = split(this.root, l);
    const [mid, right] = split(rightFull, r - l + 1);
    if (mid) mid.lazy = !mid.lazy;
    this.root = merge(merge(left, mid), right);
  }

  toArray(): number[] {
    const result: number[] = [];
    const traverse = (node: TreapNode | null): void => {
      if (!node) return;
      pushDown(node);
      traverse(node.left);
      result.push(node.value);
      traverse(node.right);
    };
    traverse(this.root);
    return result;
  }

  get(pos: number): number {
    const [left, rightFull] = split(this.root, pos);
    const [mid, right] = split(rightFull, 1);
    const val = mid ? mid.value : -1;
    this.root = merge(merge(left, mid), right);
    return val;
  }
}
