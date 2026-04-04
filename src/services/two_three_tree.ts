/**
 * 2-3 Tree: balanced search tree where every internal node has 2 or 3 children
 * and all leaves are at the same depth.
 * - 2-node: one key, two children
 * - 3-node: two keys, three children
 * All operations guaranteed O(log n).
 */

type Node<T> = {
  keys: T[];       // 1 or 2 keys
  children: Node<T>[]; // 0 or 2 or 3 children (0 = leaf)
  isLeaf: boolean;
};

function makeNode<T>(keys: T[], children: Node<T>[]): Node<T> {
  return { keys, children, isLeaf: children.length === 0 };
}

export class TwoThreeTree<T> {
  private root: Node<T> | null = null;
  private _size = 0;
  private cmp: (a: T, b: T) => number;

  constructor(cmp?: (a: T, b: T) => number) {
    this.cmp = cmp ?? ((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  size(): number { return this._size; }

  search(key: T): boolean {
    return this._search(this.root, key);
  }

  private _search(node: Node<T> | null, key: T): boolean {
    if (!node) return false;
    for (const k of node.keys) {
      const c = this.cmp(key, k);
      if (c === 0) return true;
    }
    if (node.isLeaf) return false;
    const idx = this.childIndex(node, key);
    return this._search(node.children[idx], key);
  }

  private childIndex(node: Node<T>, key: T): number {
    if (this.cmp(key, node.keys[0]) < 0) return 0;
    if (node.keys.length === 1 || this.cmp(key, node.keys[1]) < 0) return 1;
    return 2;
  }

  insert(key: T): void {
    if (!this.root) {
      this.root = makeNode([key], []);
      this._size++;
      return;
    }
    if (this.search(key)) return; // no duplicates

    const result = this._insert(this.root, key);
    if (result) {
      // Root was split
      this.root = makeNode([result.key], [result.left, result.right]);
    }
    this._size++;
  }

  private _insert(
    node: Node<T>,
    key: T
  ): { key: T; left: Node<T>; right: Node<T> } | null {
    if (node.isLeaf) {
      // Insert key into leaf
      node.keys.push(key);
      node.keys.sort(this.cmp);
      if (node.keys.length <= 2) return null;
      return this.splitNode(node);
    }

    const idx = this.childIndex(node, key);
    const result = this._insert(node.children[idx], key);

    if (!result) return null;

    // Absorb split child
    node.keys.splice(idx, 0, result.key);
    node.keys.sort(this.cmp);
    node.children.splice(idx, 1, result.left, result.right);

    if (node.keys.length <= 2) return null;
    return this.splitNode(node);
  }

  private splitNode(node: Node<T>): { key: T; left: Node<T>; right: Node<T> } {
    // node has 3 keys, split into two 2-nodes
    const mid = node.keys[1];
    const left = node.isLeaf
      ? makeNode([node.keys[0]], [])
      : makeNode([node.keys[0]], [node.children[0], node.children[1]]);
    const right = node.isLeaf
      ? makeNode([node.keys[2]], [])
      : makeNode([node.keys[2]], [node.children[2], node.children[3]]);
    left.isLeaf = node.isLeaf;
    right.isLeaf = node.isLeaf;
    return { key: mid, left, right };
  }

  toSortedArray(): T[] {
    const result: T[] = [];
    this._inorder(this.root, result);
    return result;
  }

  private _inorder(node: Node<T> | null, acc: T[]): void {
    if (!node) return;
    if (node.isLeaf) {
      for (const k of node.keys) acc.push(k);
      return;
    }
    this._inorder(node.children[0], acc);
    acc.push(node.keys[0]);
    this._inorder(node.children[1], acc);
    if (node.keys.length === 2) {
      acc.push(node.keys[1]);
      this._inorder(node.children[2], acc);
    }
  }

  min(): T | undefined {
    if (!this.root) return undefined;
    let n = this.root;
    while (!n.isLeaf) n = n.children[0];
    return n.keys[0];
  }

  max(): T | undefined {
    if (!this.root) return undefined;
    let n = this.root;
    while (!n.isLeaf) n = n.children[n.children.length - 1];
    return n.keys[n.keys.length - 1];
  }
}
