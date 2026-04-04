// Treap: randomized BST with heap property on priorities
interface TreapNode<T> {
  key: T;
  priority: number;
  size: number;
  left: TreapNode<T> | null;
  right: TreapNode<T> | null;
}

export class Treap<T> {
  private root: TreapNode<T> | null = null;

  private newNode(key: T): TreapNode<T> {
    return { key, priority: Math.random(), size: 1, left: null, right: null };
  }

  private sz(n: TreapNode<T> | null): number { return n ? n.size : 0; }

  private upd(n: TreapNode<T>): void {
    n.size = 1 + this.sz(n.left) + this.sz(n.right);
  }

  private rotR(n: TreapNode<T>): TreapNode<T> {
    const l = n.left!;
    n.left = l.right; l.right = n;
    this.upd(n); this.upd(l);
    return l;
  }

  private rotL(n: TreapNode<T>): TreapNode<T> {
    const r = n.right!;
    n.right = r.left; r.left = n;
    this.upd(n); this.upd(r);
    return r;
  }

  private ins(n: TreapNode<T> | null, key: T): TreapNode<T> {
    if (!n) return this.newNode(key);
    if (key < n.key) {
      n.left = this.ins(n.left, key);
      if (n.left.priority > n.priority) n = this.rotR(n);
    } else if (key > n.key) {
      n.right = this.ins(n.right, key);
      if (n.right.priority > n.priority) n = this.rotL(n);
    }
    this.upd(n);
    return n;
  }

  private del(n: TreapNode<T> | null, key: T): TreapNode<T> | null {
    if (!n) return null;
    if (key < n.key) { n.left = this.del(n.left, key); }
    else if (key > n.key) { n.right = this.del(n.right, key); }
    else {
      if (!n.left) return n.right;
      if (!n.right) return n.left;
      if (n.left.priority > n.right.priority) {
        n = this.rotR(n); n.right = this.del(n.right, key);
      } else {
        n = this.rotL(n); n.left = this.del(n.left, key);
      }
    }
    this.upd(n);
    return n;
  }

  private find(n: TreapNode<T> | null, key: T): boolean {
    if (!n) return false;
    if (key === n.key) return true;
    return key < n.key ? this.find(n.left, key) : this.find(n.right, key);
  }

  private inorder(n: TreapNode<T> | null, arr: T[]): void {
    if (!n) return;
    this.inorder(n.left, arr);
    arr.push(n.key);
    this.inorder(n.right, arr);
  }

  private kthNode(n: TreapNode<T> | null, k: number): T {
    if (!n) throw new Error("k out of range");
    const ls = this.sz(n.left);
    if (k <= ls) return this.kthNode(n.left, k);
    if (k === ls + 1) return n.key;
    return this.kthNode(n.right, k - ls - 1);
  }

  insert(key: T): void { this.root = this.ins(this.root, key); }
  delete(key: T): void { this.root = this.del(this.root, key); }
  contains(key: T): boolean { return this.find(this.root, key); }
  size(): number { return this.sz(this.root); }
  toArray(): T[] { const a: T[] = []; this.inorder(this.root, a); return a; }
  kth(k: number): T { return this.kthNode(this.root, k); }
}
