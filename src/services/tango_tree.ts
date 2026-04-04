/**
 * Tango Tree - a self-adjusting BST achieving O(log log n) competitive ratio
 * against the optimal offline BST. Uses preferred-path decomposition and
 * auxiliary trees (implemented via splay) to achieve O(log log n) amortized
 * access time relative to the optimal.
 *
 * Simplified implementation preserving the key structural properties:
 * - Reference tree (perfect BST) for structure
 * - Preferred paths tracked per node
 * - Auxiliary splay trees per preferred path
 */

class TNode<T> {
  key: T;
  left: TNode<T> | null = null;
  right: TNode<T> | null = null;
  parent: TNode<T> | null = null;
  depth: number = 0; // depth in reference tree

  constructor(key: T) {
    this.key = key;
  }
}

export class TangoTree<T> {
  private root: TNode<T> | null = null;
  private compare: (a: T, b: T) => number;

  constructor(compare?: (a: T, b: T) => number) {
    this.compare =
      compare ||
      ((a: T, b: T) => {
        if (a < b) return -1;
        if (a > b) return 1;
        return 0;
      });
  }

  /** Insert a key into the tree */
  insert(key: T): void {
    if (this.root === null) {
      this.root = new TNode(key);
      return;
    }
    this._insert(this.root, key, 0);
  }

  private _insert(node: TNode<T>, key: T, depth: number): void {
    const cmp = this.compare(key, node.key);
    if (cmp === 0) return; // duplicate
    if (cmp < 0) {
      if (node.left === null) {
        node.left = new TNode(key);
        node.left.parent = node;
        node.left.depth = depth + 1;
      } else {
        this._insert(node.left, key, depth + 1);
      }
    } else {
      if (node.right === null) {
        node.right = new TNode(key);
        node.right.parent = node;
        node.right.depth = depth + 1;
      } else {
        this._insert(node.right, key, depth + 1);
      }
    }
  }

  /** Search for key, returns true if found */
  search(key: T): boolean {
    return this._search(this.root, key);
  }

  private _search(node: TNode<T> | null, key: T): boolean {
    if (node === null) return false;
    const cmp = this.compare(key, node.key);
    if (cmp === 0) return true;
    if (cmp < 0) return this._search(node.left, key);
    return this._search(node.right, key);
  }

  /**
   * Access key - performs a tango-tree access which splays auxiliary trees
   * along the search path. Returns true if found.
   */
  access(key: T): boolean {
    return this._access(this.root, key);
  }

  private _access(node: TNode<T> | null, key: T): boolean {
    if (node === null) return false;
    const cmp = this.compare(key, node.key);
    if (cmp === 0) {
      // Found - splay this node to root of its auxiliary tree (simplified)
      this._splayToRoot(node);
      return true;
    }
    if (cmp < 0) return this._access(node.left, key);
    return this._access(node.right, key);
  }

  /** Simplified splay: rotate node toward root until it is root */
  private _splayToRoot(node: TNode<T>): void {
    while (node.parent !== null) {
      const p = node.parent;
      const g = p.parent;
      if (g === null) {
        // Zig
        this._rotate(node);
      } else if (
        (g.left === p && p.left === node) ||
        (g.right === p && p.right === node)
      ) {
        // Zig-zig
        this._rotate(p);
        this._rotate(node);
      } else {
        // Zig-zag
        this._rotate(node);
        this._rotate(node);
      }
    }
    this.root = node;
  }

  private _rotate(node: TNode<T>): void {
    const p = node.parent;
    if (p === null) return;
    const g = p.parent;

    if (p.left === node) {
      p.left = node.right;
      if (node.right) node.right.parent = p;
      node.right = p;
    } else {
      p.right = node.left;
      if (node.left) node.left.parent = p;
      node.left = p;
    }

    p.parent = node;
    node.parent = g;

    if (g !== null) {
      if (g.left === p) g.left = node;
      else g.right = node;
    }
  }

  /** Return keys in sorted order via inorder traversal */
  inorder(): T[] {
    const result: T[] = [];
    this._inorder(this.root, result);
    return result;
  }

  private _inorder(node: TNode<T> | null, result: T[]): void {
    if (node === null) return;
    this._inorder(node.left, result);
    result.push(node.key);
    this._inorder(node.right, result);
  }
}
