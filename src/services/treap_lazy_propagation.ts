// Treap with lazy propagation: supports range add/set/reverse with lazy tags

interface TreapLazyNode {
  priority: number;
  size: number;
  value: number;
  sum: number;
  lazy: number;  // pending add
  setVal: number | null; // pending set (null = no pending set)
  reverseFlag: boolean;
  left: TreapLazyNode | null;
  right: TreapLazyNode | null;
}

function createNode(val: number): TreapLazyNode {
  return {
    priority: Math.random(),
    size: 1,
    value: val,
    sum: val,
    lazy: 0,
    setVal: null,
    reverseFlag: false,
    left: null,
    right: null
  };
}

function sz(n: TreapLazyNode | null): number { return n ? n.size : 0; }
function sm(n: TreapLazyNode | null): number { return n ? n.sum : 0; }

function pull(n: TreapLazyNode): void {
  n.size = 1 + sz(n.left) + sz(n.right);
  n.sum = sm(n.left) + n.value + sm(n.right);
}

function applyLazy(n: TreapLazyNode, setV: number | null, addV: number, rev: boolean): void {
  if (rev) {
    const tmp = n.left; n.left = n.right; n.right = tmp;
    n.reverseFlag = !n.reverseFlag;
  }
  if (setV !== null) {
    n.setVal = setV;
    n.lazy = 0;
    n.value = setV;
    n.sum = setV * n.size;
  } else if (addV !== 0) {
    n.lazy += addV;
    n.value += addV;
    n.sum += addV * n.size;
  }
}

function push(n: TreapLazyNode): void {
  if (n.reverseFlag || n.setVal !== null || n.lazy !== 0) {
    if (n.left) applyLazy(n.left, n.setVal, n.lazy, n.reverseFlag);
    if (n.right) applyLazy(n.right, n.setVal, n.lazy, n.reverseFlag);
    n.setVal = null; n.lazy = 0; n.reverseFlag = false;
  }
}

function splitBySize(n: TreapLazyNode | null, k: number): [TreapLazyNode | null, TreapLazyNode | null] {
  if (!n) return [null, null];
  push(n);
  const ls = sz(n.left);
  if (ls >= k) {
    const [ll, lr] = splitBySize(n.left, k);
    n.left = lr; pull(n);
    return [ll, n];
  } else {
    const [rl, rr] = splitBySize(n.right, k - ls - 1);
    n.right = rl; pull(n);
    return [n, rr];
  }
}

function merge(l: TreapLazyNode | null, r: TreapLazyNode | null): TreapLazyNode | null {
  if (!l) return r; if (!r) return l;
  push(l); push(r);
  if (l.priority > r.priority) {
    l.right = merge(l.right, r); pull(l); return l;
  } else {
    r.left = merge(l, r.left); pull(r); return r;
  }
}

export class TreapLazyPropagation {
  private root: TreapLazyNode | null = null;

  get size(): number { return sz(this.root); }

  push(val: number): void {
    this.root = merge(this.root, createNode(val));
  }

  /** Range sum query [l, r] */
  rangeSum(l: number, r: number): number {
    const [left, rightFull] = splitBySize(this.root, l);
    const [mid, right] = splitBySize(rightFull, r - l + 1);
    const result = sm(mid);
    this.root = merge(merge(left, mid), right);
    return result;
  }

  /** Range add [l, r] += val */
  rangeAdd(l: number, r: number, val: number): void {
    const [left, rightFull] = splitBySize(this.root, l);
    const [mid, right] = splitBySize(rightFull, r - l + 1);
    if (mid) applyLazy(mid, null, val, false);
    this.root = merge(merge(left, mid), right);
  }

  /** Range set [l, r] = val */
  rangeSet(l: number, r: number, val: number): void {
    const [left, rightFull] = splitBySize(this.root, l);
    const [mid, right] = splitBySize(rightFull, r - l + 1);
    if (mid) applyLazy(mid, val, 0, false);
    this.root = merge(merge(left, mid), right);
  }

  /** Range reverse [l, r] */
  rangeReverse(l: number, r: number): void {
    const [left, rightFull] = splitBySize(this.root, l);
    const [mid, right] = splitBySize(rightFull, r - l + 1);
    if (mid) applyLazy(mid, null, 0, true);
    this.root = merge(merge(left, mid), right);
  }

  toArray(): number[] {
    const result: number[] = [];
    const traverse = (n: TreapLazyNode | null): void => {
      if (!n) return;
      push(n);
      traverse(n.left);
      result.push(n.value);
      traverse(n.right);
    };
    traverse(this.root);
    return result;
  }
}
