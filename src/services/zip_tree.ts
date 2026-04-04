/**
 * Zip Tree: A randomized BST that uses geometric rank distribution.
 * Achieves O(log n) expected height and simpler implementation than treap.
 * Uses "zip" and "unzip" operations instead of rotations.
 * Reference: "Zip Trees" by Tarjan, Levy, and Timmel (2021).
 */

interface ZipNode<K> {
  key: K;
  rank: number;
  left: ZipNode<K> | null;
  right: ZipNode<K> | null;
}

function geometricRank(): number {
  let rank = 0;
  while (Math.random() < 0.5) rank++;
  return rank;
}

function newNode<K>(key: K): ZipNode<K> {
  return { key, rank: geometricRank(), left: null, right: null };
}

function unzip<K>(node: ZipNode<K> | null, key: K): [ZipNode<K> | null, ZipNode<K> | null] {
  if (!node) return [null, null];
  if (key < node.key) {
    const [l, r] = unzip(node.left, key);
    node.left = r;
    return [l, node];
  } else {
    const [l, r] = unzip(node.right, key);
    node.right = l;
    return [node, r];
  }
}

function zip<K>(x: ZipNode<K> | null, y: ZipNode<K> | null): ZipNode<K> | null {
  if (!x) return y;
  if (!y) return x;
  if (x.rank >= y.rank) {
    x.right = zip(x.right, y);
    return x;
  } else {
    y.left = zip(x, y.left);
    return y;
  }
}

function insertNode<K>(root: ZipNode<K> | null, node: ZipNode<K>): ZipNode<K> {
  const [l, r] = unzip(root, node.key);
  node.left = l;
  node.right = r;
  return node;
}

function deleteNode<K>(root: ZipNode<K> | null, key: K): ZipNode<K> | null {
  if (!root) return null;
  if (key < root.key) {
    root.left = deleteNode(root.left, key);
  } else if (key > root.key) {
    root.right = deleteNode(root.right, key);
  } else {
    return zip(root.left, root.right);
  }
  return root;
}

function search<K>(root: ZipNode<K> | null, key: K): boolean {
  if (!root) return false;
  if (key === root.key) return true;
  if (key < root.key) return search(root.left, key);
  return search(root.right, key);
}

function minNode<K>(root: ZipNode<K> | null): K | null {
  if (!root) return null;
  return root.left ? minNode(root.left) : root.key;
}

function maxNode<K>(root: ZipNode<K> | null): K | null {
  if (!root) return null;
  return root.right ? maxNode(root.right) : root.key;
}

function inorder<K>(root: ZipNode<K> | null, arr: K[]): void {
  if (!root) return;
  inorder(root.left, arr);
  arr.push(root.key);
  inorder(root.right, arr);
}

function predNode<K>(root: ZipNode<K> | null, key: K): K | null {
  let pred: K | null = null;
  let cur = root;
  while (cur) {
    if (cur.key < key) {
      pred = cur.key;
      cur = cur.right;
    } else {
      cur = cur.left;
    }
  }
  return pred;
}

function succNode<K>(root: ZipNode<K> | null, key: K): K | null {
  let succ: K | null = null;
  let cur = root;
  while (cur) {
    if (cur.key > key) {
      succ = cur.key;
      cur = cur.left;
    } else {
      cur = cur.right;
    }
  }
  return succ;
}

export class ZipTree<K> {
  private root: ZipNode<K> | null = null;
  private _size = 0;

  insert(key: K): void {
    if (this.contains(key)) return;
    this.root = insertNode(this.root, newNode(key));
    this._size++;
  }

  delete(key: K): void {
    if (!this.contains(key)) return;
    this.root = deleteNode(this.root, key);
    this._size--;
  }

  contains(key: K): boolean {
    return search(this.root, key);
  }

  min(): K | null {
    return minNode(this.root);
  }

  max(): K | null {
    return maxNode(this.root);
  }

  size(): number {
    return this._size;
  }

  toSortedArray(): K[] {
    const arr: K[] = [];
    inorder(this.root, arr);
    return arr;
  }

  predecessor(key: K): K | null {
    return predNode(this.root, key);
  }

  successor(key: K): K | null {
    return succNode(this.root, key);
  }
}
