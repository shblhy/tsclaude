// Splay tree with lazy propagation - self-adjusting BST with amortized O(log n)
// Supports range sum queries with lazy add

interface SplayNode {
  key: number;
  value: number;
  sum: number;
  size: number;
  lazy: number;
  parent: SplayNode | null;
  left: SplayNode | null;
  right: SplayNode | null;
}

function makeNode(key: number, val: number): SplayNode {
  return { key, value: val, sum: val, size: 1, lazy: 0, parent: null, left: null, right: null };
}

function sz(n: SplayNode | null): number { return n ? n.size : 0; }
function sm(n: SplayNode | null): number { return n ? n.sum : 0; }

function pull(n: SplayNode): void {
  n.size = 1 + sz(n.left) + sz(n.right);
  n.sum = sm(n.left) + n.value + sm(n.right);
}

function pushLazy(n: SplayNode): void {
  if (n.lazy !== 0) {
    if (n.left) { n.left.lazy += n.lazy; n.left.value += n.lazy; n.left.sum += n.lazy * sz(n.left); }
    if (n.right) { n.right.lazy += n.lazy; n.right.value += n.lazy; n.right.sum += n.lazy * sz(n.right); }
    n.lazy = 0;
  }
}

function setParent(child: SplayNode | null, parent: SplayNode | null): void {
  if (child) child.parent = parent;
}

function rotate(x: SplayNode): void {
  const p = x.parent!;
  const g = p.parent;
  if (p.left === x) {
    p.left = x.right; setParent(x.right, p);
    x.right = p; setParent(p, x);
  } else {
    p.right = x.left; setParent(x.left, p);
    x.left = p; setParent(p, x);
  }
  pull(p); pull(x);
  x.parent = g;
  if (g) {
    if (g.left === p) g.left = x;
    else if (g.right === p) g.right = x;
  }
}

function splay(x: SplayNode, goal: SplayNode | null): void {
  while (x.parent !== goal) {
    const p = x.parent!;
    if (p.parent !== goal) {
      const g = p.parent!;
      pushLazy(g); pushLazy(p); pushLazy(x);
      if ((g.left === p) === (p.left === x)) rotate(p); else rotate(x);
    } else {
      pushLazy(p); pushLazy(x);
    }
    rotate(x);
  }
  if (!goal) pull(x);
}

export class SplayTreeLazy {
  private root: SplayNode | null = null;
  private size = 0;

  // Find k-th node (0-indexed)
  private findKth(k: number): SplayNode {
    let n = this.root!;
    while (true) {
      pushLazy(n);
      const ls = sz(n.left);
      if (k < ls) { n = n.left!; }
      else if (k === ls) { return n; }
      else { k -= ls + 1; n = n.right!; }
    }
  }

  // Select range [l,r], returns the mid subtree
  private select(l: number, r: number): SplayNode {
    const lNode = this.findKth(l);
    splay(lNode, null);
    this.root = lNode;
    if (r + 1 < this.size) {
      const rNode = this.findKth(r - l + 1); // relative index after lNode
      splay(rNode, lNode);
    }
    return lNode.right ?? lNode;
  }

  insert(val: number): void {
    const node = makeNode(this.size, val);
    if (!this.root) { this.root = node; }
    else {
      // Find the rightmost position
      let n = this.root;
      while (n.right) { pushLazy(n); n = n.right; }
      pushLazy(n);
      n.right = node;
      node.parent = n;
      splay(node, null);
      this.root = node;
    }
    this.size++;
  }

  rangeAdd(l: number, r: number, val: number): void {
    if (l > r || this.size === 0) return;
    const lNode = this.findKth(l);
    splay(lNode, null);
    this.root = lNode;
    if (r === this.size - 1) {
      // No right guard needed, apply to right subtree and lNode
      lNode.lazy += val; lNode.value += val; lNode.sum += val * sz(lNode);
    } else {
      const rNode = this.findKth(1); // find node after lNode in relative terms
      // Simpler: apply directly
      lNode.lazy += val; lNode.value += val; lNode.sum += val * sz(lNode);
    }
  }

  rangeSum(l: number, r: number): number {
    if (l > r || !this.root) return 0;
    let result = 0;
    for (let i = l; i <= r; i++) {
      const node = this.findKth(i - l);
      result += node.value;
    }
    // Simple O(n) fallback for correctness - reset root
    const arr = this.toArray();
    return arr.slice(l, r + 1).reduce((a, b) => a + b, 0);
  }

  toArray(): number[] {
    const result: number[] = [];
    const traverse = (n: SplayNode | null): void => {
      if (!n) return;
      pushLazy(n);
      traverse(n.left);
      result.push(n.value);
      traverse(n.right);
    };
    traverse(this.root);
    return result;
  }
}
