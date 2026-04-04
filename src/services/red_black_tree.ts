const RED = true, BLACK = false;

interface RBNode<T> {
  value: T;
  color: boolean;
  left: RBNode<T> | null;
  right: RBNode<T> | null;
}

export class RedBlackTree<T> {
  private root: RBNode<T> | null = null;
  private _size = 0;
  private compare: (a: T, b: T) => number;

  constructor(compare?: (a: T, b: T) => number) {
    this.compare = compare || ((a, b) => a < b ? -1 : a > b ? 1 : 0);
  }

  private isRed(n: RBNode<T> | null): boolean { return n !== null && n.color === RED; }

  private rotateLeft(h: RBNode<T>): RBNode<T> {
    const x = h.right!; h.right = x.left; x.left = h; x.color = h.color; h.color = RED; return x;
  }
  private rotateRight(h: RBNode<T>): RBNode<T> {
    const x = h.left!; h.left = x.right; x.right = h; x.color = h.color; h.color = RED; return x;
  }
  private flipColors(h: RBNode<T>): void {
    h.color = !h.color; h.left!.color = !h.left!.color; h.right!.color = !h.right!.color;
  }

  private insertNode(h: RBNode<T> | null, v: T): RBNode<T> {
    if (!h) { this._size++; return { value: v, color: RED, left: null, right: null }; }
    const cmp = this.compare(v, h.value);
    if (cmp < 0) h.left = this.insertNode(h.left, v);
    else if (cmp > 0) h.right = this.insertNode(h.right, v);
    if (this.isRed(h.right) && !this.isRed(h.left)) h = this.rotateLeft(h);
    if (this.isRed(h.left) && this.isRed(h.left?.left ?? null)) h = this.rotateRight(h);
    if (this.isRed(h.left) && this.isRed(h.right)) this.flipColors(h);
    return h;
  }

  insert(value: T): void {
    this.root = this.insertNode(this.root, value);
    this.root.color = BLACK;
  }

  contains(value: T): boolean {
    let n = this.root;
    while (n) {
      const cmp = this.compare(value, n.value);
      if (cmp === 0) return true;
      n = cmp < 0 ? n.left : n.right;
    }
    return false;
  }

  toArray(): T[] {
    const result: T[] = [];
    const inorder = (n: RBNode<T> | null) => { if (n) { inorder(n.left); result.push(n.value); inorder(n.right); } };
    inorder(this.root);
    return result;
  }

  get size(): number { return this._size; }
}
