/**
 * FunctionalSegmentTree - Persistent (Functional) Segment Tree
 * Each update creates a new version sharing structure with old version.
 * O(log n) update/query, O(n) initial build, O(log n) space per version.
 */
interface Node {
  sum: number;
  left: Node | null;
  right: Node | null;
}

function makeNode(sum: number, left: Node | null = null, right: Node | null = null): Node {
  return { sum, left, right };
}

function buildTree(arr: number[], lo: number, hi: number): Node {
  if (lo === hi) return makeNode(arr[lo]);
  const mid = (lo + hi) >> 1;
  const left = buildTree(arr, lo, mid);
  const right = buildTree(arr, mid + 1, hi);
  return makeNode(left.sum + right.sum, left, right);
}

function updateTree(node: Node, lo: number, hi: number, idx: number, val: number): Node {
  if (lo === hi) return makeNode(val);
  const mid = (lo + hi) >> 1;
  if (idx <= mid) {
    const newLeft = updateTree(node.left!, lo, mid, idx, val);
    return makeNode(newLeft.sum + node.right!.sum, newLeft, node.right);
  } else {
    const newRight = updateTree(node.right!, mid + 1, hi, idx, val);
    return makeNode(node.left!.sum + newRight.sum, node.left, newRight);
  }
}

function queryTree(node: Node, lo: number, hi: number, l: number, r: number): number {
  if (l === lo && r === hi) return node.sum;
  const mid = (lo + hi) >> 1;
  if (r <= mid) return queryTree(node.left!, lo, mid, l, r);
  if (l > mid) return queryTree(node.right!, mid + 1, hi, l, r);
  return (
    queryTree(node.left!, lo, mid, l, mid) +
    queryTree(node.right!, mid + 1, hi, mid + 1, r)
  );
}

export class FunctionalSegmentTree {
  private root: Node;
  private n: number;

  private constructor(root: Node, n: number) {
    this.root = root;
    this.n = n;
  }

  static build(arr: number[]): FunctionalSegmentTree {
    const root = buildTree(arr, 0, arr.length - 1);
    return new FunctionalSegmentTree(root, arr.length);
  }

  update(index: number, value: number): FunctionalSegmentTree {
    const newRoot = updateTree(this.root, 0, this.n - 1, index, value);
    return new FunctionalSegmentTree(newRoot, this.n);
  }

  query(left: number, right: number): number {
    return queryTree(this.root, 0, this.n - 1, left, right);
  }
}
