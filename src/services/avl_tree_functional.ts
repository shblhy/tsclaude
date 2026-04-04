// AVL tree functional: immutable functional AVL tree (persistent)

interface AVLNode<K, V> {
  readonly key: K;
  readonly value: V;
  readonly height: number;
  readonly left: AVLNode<K, V> | null;
  readonly right: AVLNode<K, V> | null;
}

function height<K, V>(n: AVLNode<K, V> | null): number {
  return n ? n.height : 0;
}

function makeNode<K, V>(
  key: K, value: V,
  left: AVLNode<K, V> | null,
  right: AVLNode<K, V> | null
): AVLNode<K, V> {
  return { key, value, left, right, height: 1 + Math.max(height(left), height(right)) };
}

function bf<K, V>(n: AVLNode<K, V>): number {
  return height(n.left) - height(n.right);
}

function rotL<K, V>(n: AVLNode<K, V>): AVLNode<K, V> {
  const r = n.right!;
  return makeNode(r.key, r.value, makeNode(n.key, n.value, n.left, r.left), r.right);
}

function rotR<K, V>(n: AVLNode<K, V>): AVLNode<K, V> {
  const l = n.left!;
  return makeNode(l.key, l.value, l.left, makeNode(n.key, n.value, l.right, n.right));
}

function balance<K, V>(key: K, value: V, left: AVLNode<K, V> | null, right: AVLNode<K, V> | null): AVLNode<K, V> {
  const n = makeNode(key, value, left, right);
  const b = bf(n);
  if (b > 1) {
    if (bf(n.left!) < 0) return rotR(makeNode(n.key, n.value, rotL(n.left!), n.right));
    return rotR(n);
  }
  if (b < -1) {
    if (bf(n.right!) > 0) return rotL(makeNode(n.key, n.value, n.left, rotR(n.right!)));
    return rotL(n);
  }
  return n;
}

function insert<K extends number | string, V>(
  node: AVLNode<K, V> | null, key: K, value: V
): AVLNode<K, V> {
  if (!node) return makeNode(key, value, null, null);
  if (key < node.key) return balance(node.key, node.value, insert(node.left, key, value), node.right);
  if (key > node.key) return balance(node.key, node.value, node.left, insert(node.right, key, value));
  return makeNode(key, value, node.left, node.right);
}

function findMin<K, V>(node: AVLNode<K, V>): AVLNode<K, V> {
  return node.left ? findMin(node.left) : node;
}

function deleteNode<K extends number | string, V>(
  node: AVLNode<K, V> | null, key: K
): AVLNode<K, V> | null {
  if (!node) return null;
  if (key < node.key) return balance(node.key, node.value, deleteNode(node.left, key), node.right);
  if (key > node.key) return balance(node.key, node.value, node.left, deleteNode(node.right, key));
  if (!node.left) return node.right;
  if (!node.right) return node.left;
  const succ = findMin(node.right);
  return balance(succ.key, succ.value, node.left, deleteNode(node.right, succ.key));
}

function lookup<K extends number | string, V>(node: AVLNode<K, V> | null, key: K): V | undefined {
  if (!node) return undefined;
  if (key < node.key) return lookup(node.left, key);
  if (key > node.key) return lookup(node.right, key);
  return node.value;
}

function toSortedArray<K, V>(node: AVLNode<K, V> | null): Array<[K, V]> {
  if (!node) return [];
  return [...toSortedArray(node.left), [node.key, node.value], ...toSortedArray(node.right)];
}

export class FunctionalAVL<K extends number | string, V> {
  private root: AVLNode<K, V> | null = null;
  private _size = 0;

  set(key: K, value: V): FunctionalAVL<K, V> {
    const next = new FunctionalAVL<K, V>();
    next.root = insert(this.root, key, value);
    next._size = lookup(this.root, key) !== undefined ? this._size : this._size + 1;
    return next;
  }

  delete(key: K): FunctionalAVL<K, V> {
    const next = new FunctionalAVL<K, V>();
    next.root = deleteNode(this.root, key);
    next._size = lookup(this.root, key) !== undefined ? this._size - 1 : this._size;
    return next;
  }

  get(key: K): V | undefined { return lookup(this.root, key); }
  has(key: K): boolean { return lookup(this.root, key) !== undefined; }
  get size(): number { return this._size; }
  get height(): number { return height(this.root); }
  toArray(): Array<[K, V]> { return toSortedArray(this.root); }
}
