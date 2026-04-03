class AVLNode<T> {
  value: T;
  left: AVLNode<T> | null = null;
  right: AVLNode<T> | null = null;
  height = 1;

  constructor(value: T) {
    this.value = value;
  }
}

export class AVLTree<T> {
  private root: AVLNode<T> | null = null;
  private compare: (a: T, b: T) => number;

  constructor(comparator?: (a: T, b: T) => number) {
    this.compare = comparator || ((a: any, b: any) => a - b);
  }

  private height(node: AVLNode<T> | null): number {
    return node ? node.height : 0;
  }

  private balance(node: AVLNode<T> | null): number {
    return node ? this.height(node.left) - this.height(node.right) : 0;
  }

  private rotateRight(y: AVLNode<T>): AVLNode<T> {
    const x = y.left!;
    y.left = x.right;
    x.right = y;
    y.height = Math.max(this.height(y.left), this.height(y.right)) + 1;
    x.height = Math.max(this.height(x.left), this.height(x.right)) + 1;
    return x;
  }

  private rotateLeft(x: AVLNode<T>): AVLNode<T> {
    const y = x.right!;
    x.right = y.left;
    y.left = x;
    x.height = Math.max(this.height(x.left), this.height(x.right)) + 1;
    y.height = Math.max(this.height(y.left), this.height(y.right)) + 1;
    return y;
  }

  insert(value: T): void {
    this.root = this.insertNode(this.root, value);
  }

  private insertNode(node: AVLNode<T> | null, value: T): AVLNode<T> {
    if (!node) return new AVLNode(value);

    const cmp = this.compare(value, node.value);
    if (cmp < 0) {
      node.left = this.insertNode(node.left, value);
    } else if (cmp > 0) {
      node.right = this.insertNode(node.right, value);
    } else {
      return node;
    }

    node.height = Math.max(this.height(node.left), this.height(node.right)) + 1;
    const balance = this.balance(node);

    if (balance > 1 && this.compare(value, node.left!.value) < 0) {
      return this.rotateRight(node);
    }
    if (balance < -1 && this.compare(value, node.right!.value) > 0) {
      return this.rotateLeft(node);
    }
    if (balance > 1 && this.compare(value, node.left!.value) > 0) {
      node.left = this.rotateLeft(node.left!);
      return this.rotateRight(node);
    }
    if (balance < -1 && this.compare(value, node.right!.value) < 0) {
      node.right = this.rotateRight(node.right!);
      return this.rotateLeft(node);
    }

    return node;
  }

  search(value: T): boolean {
    return this.searchNode(this.root, value);
  }

  private searchNode(node: AVLNode<T> | null, value: T): boolean {
    if (!node) return false;
    const cmp = this.compare(value, node.value);
    if (cmp === 0) return true;
    return cmp < 0 ? this.searchNode(node.left, value) : this.searchNode(node.right, value);
  }

  delete(value: T): void {
    this.root = this.deleteNode(this.root, value);
  }

  private deleteNode(node: AVLNode<T> | null, value: T): AVLNode<T> | null {
    if (!node) return null;

    const cmp = this.compare(value, node.value);
    if (cmp < 0) {
      node.left = this.deleteNode(node.left, value);
    } else if (cmp > 0) {
      node.right = this.deleteNode(node.right, value);
    } else {
      if (!node.left || !node.right) {
        return node.left || node.right;
      }
      const minNode = this.findMin(node.right);
      node.value = minNode.value;
      node.right = this.deleteNode(node.right, minNode.value);
    }

    node.height = Math.max(this.height(node.left), this.height(node.right)) + 1;
    const balance = this.balance(node);

    if (balance > 1 && this.balance(node.left) >= 0) {
      return this.rotateRight(node);
    }
    if (balance > 1 && this.balance(node.left) < 0) {
      node.left = this.rotateLeft(node.left!);
      return this.rotateRight(node);
    }
    if (balance < -1 && this.balance(node.right) <= 0) {
      return this.rotateLeft(node);
    }
    if (balance < -1 && this.balance(node.right) > 0) {
      node.right = this.rotateRight(node.right!);
      return this.rotateLeft(node);
    }

    return node;
  }

  inorder(): T[] {
    const result: T[] = [];
    this.inorderTraversal(this.root, result);
    return result;
  }

  private inorderTraversal(node: AVLNode<T> | null, result: T[]): void {
    if (!node) return;
    this.inorderTraversal(node.left, result);
    result.push(node.value);
    this.inorderTraversal(node.right, result);
  }

  min(): T | undefined {
    const node = this.findMin(this.root);
    return node?.value;
  }

  max(): T | undefined {
    const node = this.findMax(this.root);
    return node?.value;
  }

  private findMin(node: AVLNode<T> | null): AVLNode<T> {
    while (node?.left) node = node.left;
    return node!;
  }

  private findMax(node: AVLNode<T> | null): AVLNode<T> {
    while (node?.right) node = node.right;
    return node!;
  }
}
