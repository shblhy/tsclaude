/**
 * Leftist Heap - a binary heap variant that supports efficient O(log n) merge.
 * Maintains leftist property: rank(left) >= rank(right).
 */
interface HeapNode {
  value: number;
  rank: number;
  left: HeapNode | null;
  right: HeapNode | null;
}

function makeNode(value: number): HeapNode {
  return { value, rank: 1, left: null, right: null };
}

function rank(node: HeapNode | null): number {
  return node ? node.rank : 0;
}

function mergeNodes(a: HeapNode | null, b: HeapNode | null): HeapNode | null {
  if (!a) return b;
  if (!b) return a;

  let root: HeapNode;
  let other: HeapNode;
  if (a.value <= b.value) {
    root = { ...a };
    other = b;
  } else {
    root = { ...b };
    other = a;
  }

  root.right = mergeNodes(root.right, other);

  if (rank(root.left) < rank(root.right)) {
    const tmp = root.left;
    root.left = root.right;
    root.right = tmp;
  }

  root.rank = rank(root.right) + 1;
  return root;
}

export class LeftistHeap {
  private root: HeapNode | null = null;
  private _size = 0;

  insert(value: number): void {
    this.root = mergeNodes(this.root, makeNode(value));
    this._size++;
  }

  findMin(): number | null {
    return this.root?.value ?? null;
  }

  deleteMin(): number | null {
    if (!this.root) return null;
    const min = this.root.value;
    this.root = mergeNodes(this.root.left, this.root.right);
    this._size--;
    return min;
  }

  merge(other: LeftistHeap): void {
    this.root = mergeNodes(this.root, other.root);
    this._size += other._size;
  }

  size(): number {
    return this._size;
  }
}
