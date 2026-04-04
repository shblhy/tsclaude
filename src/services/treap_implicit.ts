interface TreapNode<T> {
  value: T;
  priority: number;
  size: number;
  left: TreapNode<T> | null;
  right: TreapNode<T> | null;
}

function newNode<T>(value: T): TreapNode<T> {
  return { value, priority: Math.random(), size: 1, left: null, right: null };
}

function sz<T>(node: TreapNode<T> | null): number {
  return node ? node.size : 0;
}

function update<T>(node: TreapNode<T>): void {
  node.size = 1 + sz(node.left) + sz(node.right);
}

function splitBySize<T>(
  node: TreapNode<T> | null,
  k: number
): [TreapNode<T> | null, TreapNode<T> | null] {
  if (!node) return [null, null];
  const leftSize = sz(node.left);
  if (leftSize >= k) {
    const [l, r] = splitBySize(node.left, k);
    node.left = r;
    update(node);
    return [l, node];
  } else {
    const [l, r] = splitBySize(node.right, k - leftSize - 1);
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

  insert(pos: number, value: T): void {
    const node = newNode(value);
    const [l, r] = splitBySize(this.root, pos);
    this.root = merge(merge(l, node), r);
  }

  remove(pos: number): void {
    const [l, mr] = splitBySize(this.root, pos);
    const [, r] = splitBySize(mr, 1);
    this.root = merge(l, r);
  }

  get(pos: number): T {
    const [l, mr] = splitBySize(this.root, pos);
    const [m, r] = splitBySize(mr, 1);
    const value = m!.value;
    this.root = merge(merge(l, m), r);
    return value;
  }

  toArray(): T[] {
    const result: T[] = [];
    const traverse = (node: TreapNode<T> | null) => {
      if (!node) return;
      traverse(node.left);
      result.push(node.value);
      traverse(node.right);
    };
    traverse(this.root);
    return result;
  }
}
