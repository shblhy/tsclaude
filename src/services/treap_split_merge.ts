interface TNode {
  key: number;
  priority: number;
  left: TNode | null;
  right: TNode | null;
  size: number;
}

function newTNode(key: number): TNode {
  return { key, priority: Math.random(), left: null, right: null, size: 1 };
}

function sz(n: TNode | null): number { return n ? n.size : 0; }
function upd(n: TNode): void { n.size = 1 + sz(n.left) + sz(n.right); }

// split into (<=key, >key)
function splitByKey(n: TNode | null, key: number): [TNode | null, TNode | null] {
  if (!n) return [null, null];
  if (n.key <= key) {
    const [l, r] = splitByKey(n.right, key);
    n.right = l;
    upd(n);
    return [n, r];
  } else {
    const [l, r] = splitByKey(n.left, key);
    n.left = r;
    upd(n);
    return [l, n];
  }
}

function mergeNodes(l: TNode | null, r: TNode | null): TNode | null {
  if (!l) return r;
  if (!r) return l;
  if (l.priority > r.priority) {
    l.right = mergeNodes(l.right, r);
    upd(l);
    return l;
  } else {
    r.left = mergeNodes(l, r.left);
    upd(r);
    return r;
  }
}

function inorderTraverse(n: TNode | null, result: number[]): void {
  if (!n) return;
  inorderTraverse(n.left, result);
  result.push(n.key);
  inorderTraverse(n.right, result);
}

export class TreapSplitMerge {
  private root: TNode | null = null;

  constructor(root?: TNode | null) {
    this.root = root ?? null;
  }

  insert(key: number): void {
    const [l, r] = splitByKey(this.root, key);
    this.root = mergeNodes(mergeNodes(l, newTNode(key)), r);
  }

  delete(key: number): void {
    const [l, mr] = splitByKey(this.root, key - 1);
    const [_, r] = splitByKey(mr, key);
    this.root = mergeNodes(l, r);
  }

  contains(key: number): boolean {
    let n = this.root;
    while (n) {
      if (n.key === key) return true;
      n = key < n.key ? n.left : n.right;
    }
    return false;
  }

  inorder(): number[] {
    const result: number[] = [];
    inorderTraverse(this.root, result);
    return result;
  }

  split(key: number): [TreapSplitMerge, TreapSplitMerge] {
    const [l, r] = splitByKey(this.root, key);
    this.root = null;
    return [new TreapSplitMerge(l), new TreapSplitMerge(r)];
  }

  static merge(t1: TreapSplitMerge, t2: TreapSplitMerge): TreapSplitMerge {
    const result = new TreapSplitMerge(t1.root);
    t1.root = null;
    const keys: number[] = [];
    inorderTraverse(t2.root, keys);
    t2.root = null;
    for (const k of keys) result.insert(k);
    return result;
  }
}
