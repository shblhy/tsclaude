interface TreapNode<T> {
  value: T;
  priority: number;
  left: TreapNode<T> | null;
  right: TreapNode<T> | null;
}

function createNode<T>(value: T): TreapNode<T> {
  return { value, priority: Math.random(), left: null, right: null };
}

function rotateRight<T>(node: TreapNode<T>): TreapNode<T> {
  const left = node.left!;
  node.left = left.right;
  left.right = node;
  return left;
}

function rotateLeft<T>(node: TreapNode<T>): TreapNode<T> {
  const right = node.right!;
  node.right = right.left;
  right.left = node;
  return right;
}

function insert<T>(node: TreapNode<T> | null, value: T): TreapNode<T> {
  if (!node) return createNode(value);
  if (value < node.value) {
    node.left = insert(node.left, value);
    if (node.left.priority > node.priority) node = rotateRight(node);
  } else if (value > node.value) {
    node.right = insert(node.right, value);
    if (node.right.priority > node.priority) node = rotateLeft(node);
  }
  return node;
}

function remove<T>(node: TreapNode<T> | null, value: T): TreapNode<T> | null {
  if (!node) return null;
  if (value < node.value) {
    node.left = remove(node.left, value);
  } else if (value > node.value) {
    node.right = remove(node.right, value);
  } else {
    if (!node.left) return node.right;
    if (!node.right) return node.left;
    if (node.left.priority > node.right.priority) {
      node = rotateRight(node);
      node.right = remove(node.right, value);
    } else {
      node = rotateLeft(node);
      node.left = remove(node.left, value);
    }
  }
  return node;
}

function search<T>(node: TreapNode<T> | null, value: T): boolean {
  if (!node) return false;
  if (value === node.value) return true;
  if (value < node.value) return search(node.left, value);
  return search(node.right, value);
}

function inorder<T>(node: TreapNode<T> | null, result: T[]): void {
  if (!node) return;
  inorder(node.left, result);
  result.push(node.value);
  inorder(node.right, result);
}

function countNodes<T>(node: TreapNode<T> | null): number {
  if (!node) return 0;
  return 1 + countNodes(node.left) + countNodes(node.right);
}

export class Treap<T> {
  private root: TreapNode<T> | null = null;

  insert(value: T): void {
    this.root = insert(this.root, value);
  }

  delete(value: T): void {
    this.root = remove(this.root, value);
  }

  search(value: T): boolean {
    return search(this.root, value);
  }

  inorder(): T[] {
    const result: T[] = [];
    inorder(this.root, result);
    return result;
  }

  size(): number {
    return countNodes(this.root);
  }
}
