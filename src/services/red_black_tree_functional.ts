// Red-Black Tree functional: persistent/immutable functional red-black tree (Okasaki style)

type Color = 'R' | 'B';

interface RBNode<K, V> {
  readonly color: Color;
  readonly key: K;
  readonly value: V;
  readonly left: RBNode<K, V> | null;
  readonly right: RBNode<K, V> | null;
}

function node<K, V>(c: Color, k: K, v: V, l: RBNode<K, V> | null, r: RBNode<K, V> | null): RBNode<K, V> {
  return { color: c, key: k, value: v, left: l, right: r };
}

// Okasaki's balance function
function balance<K, V>(color: Color, key: K, value: V, left: RBNode<K, V> | null, right: RBNode<K, V> | null): RBNode<K, V> {
  if (color === 'B') {
    // Case 1: Left-left
    if (left?.color === 'R' && left.left?.color === 'R') {
      return node('R', left.key, left.value,
        node('B', left.left.key, left.left.value, left.left.left, left.left.right),
        node('B', key, value, left.right, right)
      );
    }
    // Case 2: Left-right
    if (left?.color === 'R' && left.right?.color === 'R') {
      return node('R', left.right.key, left.right.value,
        node('B', left.key, left.value, left.left, left.right.left),
        node('B', key, value, left.right.right, right)
      );
    }
    // Case 3: Right-left
    if (right?.color === 'R' && right.left?.color === 'R') {
      return node('R', right.left.key, right.left.value,
        node('B', key, value, left, right.left.left),
        node('B', right.key, right.value, right.left.right, right.right)
      );
    }
    // Case 4: Right-right
    if (right?.color === 'R' && right.right?.color === 'R') {
      return node('R', right.key, right.value,
        node('B', key, value, left, right.left),
        node('B', right.right.key, right.right.value, right.right.left, right.right.right)
      );
    }
  }
  return node(color, key, value, left, right);
}

function ins<K extends number | string, V>(t: RBNode<K, V> | null, key: K, value: V): RBNode<K, V> {
  if (!t) return node('R', key, value, null, null);
  if (key < t.key) return balance(t.color, t.key, t.value, ins(t.left, key, value), t.right);
  if (key > t.key) return balance(t.color, t.key, t.value, t.left, ins(t.right, key, value));
  return node(t.color, key, value, t.left, t.right);
}

function lookup<K extends number | string, V>(t: RBNode<K, V> | null, key: K): V | undefined {
  if (!t) return undefined;
  if (key < t.key) return lookup(t.left, key);
  if (key > t.key) return lookup(t.right, key);
  return t.value;
}

function toSorted<K, V>(t: RBNode<K, V> | null): Array<[K, V]> {
  if (!t) return [];
  return [...toSorted(t.left), [t.key, t.value], ...toSorted(t.right)];
}

function countNodes<K, V>(t: RBNode<K, V> | null): number {
  if (!t) return 0;
  return 1 + countNodes(t.left) + countNodes(t.right);
}

export class FunctionalRedBlackTree<K extends number | string, V> {
  private root: RBNode<K, V> | null = null;

  set(key: K, value: V): FunctionalRedBlackTree<K, V> {
    const next = new FunctionalRedBlackTree<K, V>();
    const inserted = ins(this.root, key, value);
    // Make root black
    next.root = node('B', inserted.key, inserted.value, inserted.left, inserted.right);
    return next;
  }

  get(key: K): V | undefined { return lookup(this.root, key); }
  has(key: K): boolean { return lookup(this.root, key) !== undefined; }
  get size(): number { return countNodes(this.root); }
  toArray(): Array<[K, V]> { return toSorted(this.root); }

  /** Verify black-height invariant */
  verify(): boolean {
    const blackHeight = (t: RBNode<K, V> | null): number => {
      if (!t) return 1;
      if (t.color === 'R' && (t.left?.color === 'R' || t.right?.color === 'R')) return -1; // violation
      const lh = blackHeight(t.left);
      const rh = blackHeight(t.right);
      if (lh === -1 || rh === -1 || lh !== rh) return -1;
      return lh + (t.color === 'B' ? 1 : 0);
    };
    return blackHeight(this.root) !== -1;
  }
}
