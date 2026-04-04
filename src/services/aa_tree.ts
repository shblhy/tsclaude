/**
 * AA Tree: A balanced BST that is a simplified variant of Red-Black trees.
 * Maintains the invariant that only right children can be red (horizontal links),
 * making it easier to implement than Red-Black trees.
 * Named after its inventor Arne Andersson.
 */

interface AANode<K> {
  key: K;
  level: number;
  left: AANode<K> | null;
  right: AANode<K> | null;
}

const NIL: AANode<any> = { key: null as any, level: 0, left: null, right: null };
NIL.left = NIL;
NIL.right = NIL;

function newNode<K>(key: K): AANode<K> {
  return { key, level: 1, left: NIL, right: NIL };
}

/** Skew: rotate right to fix left horizontal links */
function skew<K>(node: AANode<K>): AANode<K> {
  if (node === NIL) return NIL;
  if (node.left.level === node.level) {
    const l = node.left;
    node.left = l.right;
    l.right = node;
    return l;
  }
  return node;
}

/** Split: rotate left and promote to fix two consecutive right horizontal links */
function split<K>(node: AANode<K>): AANode<K> {
  if (node === NIL) return NIL;
  if (node.right.right.level === node.level) {
    const r = node.right;
    node.right = r.left;
    r.left = node;
    r.level++;
    return r;
  }
  return node;
}

function insert<K>(node: AANode<K>, key: K): AANode<K> {
  if (node === NIL) return newNode(key);
  if (key < node.key) node.left = insert(node.left, key);
  else if (key > node.key) node.right = insert(node.right, key);
  else return node; // duplicate
  return split(skew(node));
}

function minNode<K>(node: AANode<K>): AANode<K> {
  while (node.left !== NIL) node = node.left;
  return node;
}

function maxNode<K>(node: AANode<K>): AANode<K> {
  while (node.right !== NIL) node = node.right;
  return node;
}

function decreaseLevel<K>(node: AANode<K>): AANode<K> {
  const shouldBe = Math.min(node.left.level, node.right.level) + 1;
  if (shouldBe < node.level) {
    node.level = shouldBe;
    if (shouldBe < node.right.level) node.right.level = shouldBe;
  }
  return node;
}

function remove<K>(node: AANode<K>, key: K): AANode<K> {
  if (node === NIL) return NIL;
  if (key < node.key) {
    node.left = remove(node.left, key);
  } else if (key > node.key) {
    node.right = remove(node.right, key);
  } else {
    if (node.left === NIL && node.right === NIL) return NIL;
    if (node.left === NIL) {
      const succ = minNode(node.right);
      node.right = remove(node.right, succ.key);
      node.key = succ.key;
    } else {
      const pred = maxNode(node.left);
      node.left = remove(node.left, pred.key);
      node.key = pred.key;
    }
  }

  node = decreaseLevel(node);
  node = skew(node);
  node.right = skew(node.right);
  if (node.right !== NIL) node.right.right = skew(node.right.right);
  node = split(node);
  node.right = split(node.right);
  return node;
}

function search<K>(node: AANode<K>, key: K): boolean {
  if (node === NIL) return false;
  if (key === node.key) return true;
  if (key < node.key) return search(node.left, key);
  return search(node.right, key);
}

function inorder<K>(node: AANode<K>, arr: K[]): void {
  if (node === NIL) return;
  inorder(node.left, arr);
  arr.push(node.key);
  inorder(node.right, arr);
}

export class AATree<K> {
  private root: AANode<K> = NIL;
  private _size = 0;

  insert(key: K): void {
    if (this.contains(key)) return;
    this.root = insert(this.root, key);
    this._size++;
  }

  delete(key: K): void {
    if (!this.contains(key)) return;
    this.root = remove(this.root, key);
    this._size--;
  }

  contains(key: K): boolean {
    return search(this.root, key);
  }

  min(): K | null {
    if (this.root === NIL) return null;
    return minNode(this.root).key;
  }

  max(): K | null {
    if (this.root === NIL) return null;
    return maxNode(this.root).key;
  }

  size(): number {
    return this._size;
  }

  toSortedArray(): K[] {
    const arr: K[] = [];
    inorder(this.root, arr);
    return arr;
  }
}
