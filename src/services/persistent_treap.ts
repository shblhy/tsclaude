// Persistent Treap: functional (copy-on-write) treap for immutable versioning
interface TreapNode {
  key: number;
  priority: number;
  left: TreapNode | null;
  right: TreapNode | null;
}

function newNode(key: number): TreapNode {
  return { key, priority: Math.random(), left: null, right: null };
}

function copyNode(n: TreapNode): TreapNode {
  return { ...n };
}

// Split into (keys < k) and (keys >= k)
function split(root: TreapNode | null, k: number): [TreapNode | null, TreapNode | null] {
  if (!root) return [null, null];
  const node = copyNode(root);
  if (node.key < k) {
    const [l, r] = split(node.right, k);
    node.right = l;
    return [node, r];
  } else {
    const [l, r] = split(node.left, k);
    node.left = r;
    return [l, node];
  }
}

function merge(left: TreapNode | null, right: TreapNode | null): TreapNode | null {
  if (!left) return right ? copyNode(right) : null;
  if (!right) return copyNode(left);
  if (left.priority > right.priority) {
    const node = copyNode(left);
    node.right = merge(left.right, right);
    return node;
  } else {
    const node = copyNode(right);
    node.left = merge(left, right.left);
    return node;
  }
}

function has(root: TreapNode | null, key: number): boolean {
  if (!root) return false;
  if (key === root.key) return true;
  return key < root.key ? has(root.left, key) : has(root.right, key);
}

function toArray(root: TreapNode | null, out: number[]): void {
  if (!root) return;
  toArray(root.left, out);
  out.push(root.key);
  toArray(root.right, out);
}

export class PersistentTreap {
  private root: TreapNode | null;

  constructor(root: TreapNode | null = null) {
    this.root = root;
  }

  insert(key: number): PersistentTreap {
    if (this.has(key)) return this;
    const node = newNode(key);
    const [left, right] = split(this.root, key);
    return new PersistentTreap(merge(merge(left, node), right));
  }

  delete(key: number): PersistentTreap {
    const [left, mid] = split(this.root, key);
    const [, right] = split(mid, key + 1);
    return new PersistentTreap(merge(left, right));
  }

  has(key: number): boolean {
    return has(this.root, key);
  }

  toArray(): number[] {
    const result: number[] = [];
    toArray(this.root, result);
    return result;
  }
}
