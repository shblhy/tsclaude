interface SplayNode<T> {
  value: T;
  left: SplayNode<T> | null;
  right: SplayNode<T> | null;
}

function makeNode<T>(value: T): SplayNode<T> {
  return { value, left: null, right: null };
}

function rotateRight<T>(x: SplayNode<T>): SplayNode<T> {
  const y = x.left!;
  x.left = y.right;
  y.right = x;
  return y;
}

function rotateLeft<T>(x: SplayNode<T>): SplayNode<T> {
  const y = x.right!;
  x.right = y.left;
  y.left = x;
  return y;
}

function splay<T>(root: SplayNode<T> | null, value: T): SplayNode<T> | null {
  if (!root || root.value === value) return root;

  if (value < root.value) {
    if (!root.left) return root;
    if (value < root.left.value) {
      root.left.left = splay(root.left.left, value);
      root = rotateRight(root);
    } else if (value > root.left.value) {
      root.left.right = splay(root.left.right, value);
      if (root.left.right) root.left = rotateLeft(root.left);
    }
    return root.left ? rotateRight(root) : root;
  } else {
    if (!root.right) return root;
    if (value > root.right.value) {
      root.right.right = splay(root.right.right, value);
      root = rotateLeft(root);
    } else if (value < root.right.value) {
      root.right.left = splay(root.right.left, value);
      if (root.right.left) root.right = rotateRight(root.right);
    }
    return root.right ? rotateLeft(root) : root;
  }
}

function insertNode<T>(root: SplayNode<T> | null, value: T): SplayNode<T> {
  if (!root) return makeNode(value);
  root = splay(root, value)!;
  if (root.value === value) return root;
  const node = makeNode(value);
  if (value < root.value) {
    node.right = root;
    node.left = root.left;
    root.left = null;
  } else {
    node.left = root;
    node.right = root.right;
    root.right = null;
  }
  return node;
}

function removeNode<T>(root: SplayNode<T> | null, value: T): SplayNode<T> | null {
  if (!root) return null;
  root = splay(root, value)!;
  if (root.value !== value) return root;
  if (!root.left) return root.right;
  const right = root.right;
  root = splay(root.left, value)!;
  root.right = right;
  return root;
}

function inorderTraversal<T>(node: SplayNode<T> | null, result: T[]): void {
  if (!node) return;
  inorderTraversal(node.left, result);
  result.push(node.value);
  inorderTraversal(node.right, result);
}

function countSize<T>(node: SplayNode<T> | null): number {
  if (!node) return 0;
  return 1 + countSize(node.left) + countSize(node.right);
}

export class SplayTree<T> {
  private root: SplayNode<T> | null = null;

  insert(value: T): void {
    this.root = insertNode(this.root, value);
  }

  remove(value: T): void {
    this.root = removeNode(this.root, value);
  }

  contains(value: T): boolean {
    if (!this.root) return false;
    this.root = splay(this.root, value)!;
    return this.root.value === value;
  }

  getRootValue(): T | undefined {
    return this.root?.value;
  }

  inorder(): T[] {
    const result: T[] = [];
    inorderTraversal(this.root, result);
    return result;
  }

  size(): number {
    return countSize(this.root);
  }
}
