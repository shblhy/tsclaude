interface SNode {
  key: number;
  l: SNode | null;
  r: SNode | null;
}

function mk(key: number): SNode {
  return { key, l: null, r: null };
}

function rotR(t: SNode): SNode {
  const x = t.l!;
  t.l = x.r;
  x.r = t;
  return x;
}

function rotL(t: SNode): SNode {
  const x = t.r!;
  t.r = x.l;
  x.l = t;
  return x;
}

function splay(t: SNode | null, key: number): SNode | null {
  if (!t) return null;
  if (key === t.key) return t;

  if (key < t.key) {
    if (!t.l) return t;
    if (key < t.l.key) {
      t.l.l = splay(t.l.l, key);
      t = rotR(t);
    } else if (key > t.l.key) {
      t.l.r = splay(t.l.r, key);
      if (t.l.r) t.l = rotL(t.l);
    }
    return t.l ? rotR(t) : t;
  } else {
    if (!t.r) return t;
    if (key > t.r.key) {
      t.r.r = splay(t.r.r, key);
      t = rotL(t);
    } else if (key < t.r.key) {
      t.r.l = splay(t.r.l, key);
      if (t.r.l) t.r = rotR(t.r);
    }
    return t.r ? rotL(t) : t;
  }
}

export class SplayTree {
  private root: SNode | null = null;

  insert(key: number): void {
    if (!this.root) { this.root = mk(key); return; }
    this.root = splay(this.root, key);
    if (this.root!.key === key) return;
    const n = mk(key);
    if (key < this.root!.key) {
      n.r = this.root;
      n.l = this.root!.l;
      this.root!.l = null;
    } else {
      n.l = this.root;
      n.r = this.root!.r;
      this.root!.r = null;
    }
    this.root = n;
  }

  search(key: number): boolean {
    if (!this.root) return false;
    this.root = splay(this.root, key);
    return this.root!.key === key;
  }

  delete(key: number): void {
    if (!this.search(key)) return;
    // root.key === key now
    if (!this.root!.l) {
      this.root = this.root!.r;
    } else {
      const right = this.root!.r;
      this.root = this.root!.l;
      // splay max in left subtree
      this.root = splay(this.root, key);
      this.root!.r = right;
    }
  }

  min(): number | undefined {
    let cur = this.root;
    while (cur?.l) cur = cur.l;
    return cur?.key;
  }

  max(): number | undefined {
    let cur = this.root;
    while (cur?.r) cur = cur.r;
    return cur?.key;
  }

  toArray(): number[] {
    const result: number[] = [];
    const inorder = (n: SNode | null) => {
      if (!n) return;
      inorder(n.l);
      result.push(n.key);
      inorder(n.r);
    };
    inorder(this.root);
    return result;
  }
}
