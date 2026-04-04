interface PNode<T> {
  value: T | null;
  left: PNode<T> | null;
  right: PNode<T> | null;
}

function buildTree<T>(arr: T[], lo: number, hi: number): PNode<T> {
  if (lo === hi) return { value: arr[lo], left: null, right: null };
  const mid = (lo + hi) >> 1;
  return {
    value: null,
    left: buildTree(arr, lo, mid),
    right: buildTree(arr, mid + 1, hi),
  };
}

function queryTree<T>(node: PNode<T>, lo: number, hi: number, idx: number): T {
  if (lo === hi) return node.value as T;
  const mid = (lo + hi) >> 1;
  if (idx <= mid) return queryTree(node.left!, lo, mid, idx);
  return queryTree(node.right!, mid + 1, hi, idx);
}

function updateTree<T>(
  node: PNode<T>,
  lo: number,
  hi: number,
  idx: number,
  value: T
): PNode<T> {
  if (lo === hi) return { value, left: null, right: null };
  const mid = (lo + hi) >> 1;
  if (idx <= mid) {
    return { value: null, left: updateTree(node.left!, lo, mid, idx, value), right: node.right };
  } else {
    return { value: null, left: node.left, right: updateTree(node.right!, mid + 1, hi, idx, value) };
  }
}

export class PersistentArray<T> {
  private root: PNode<T>;
  readonly length: number;

  private constructor(root: PNode<T>, length: number) {
    this.root = root;
    this.length = length;
  }

  static from<T>(arr: T[]): PersistentArray<T> {
    if (arr.length === 0) throw new Error("Array must be non-empty");
    const root = buildTree(arr, 0, arr.length - 1);
    return new PersistentArray(root, arr.length);
  }

  get(idx: number): T {
    return queryTree(this.root, 0, this.length - 1, idx);
  }

  set(idx: number, value: T): PersistentArray<T> {
    const newRoot = updateTree(this.root, 0, this.length - 1, idx, value);
    return new PersistentArray(newRoot, this.length);
  }
}
