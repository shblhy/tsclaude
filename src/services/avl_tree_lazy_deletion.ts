interface AVLNode<T> {
  value: T;
  deleted: boolean;
  height: number;
  left: AVLNode<T> | null;
  right: AVLNode<T> | null;
}

export class AVLTreeLazyDeletion<T> {
  private root: AVLNode<T> | null = null;
  private activeCount = 0;

  private height(node: AVLNode<T> | null): number {
    return node ? node.height : 0;
  }

  private updateHeight(node: AVLNode<T>): void {
    node.height = 1 + Math.max(this.height(node.left), this.height(node.right));
  }

  private balance(node: AVLNode<T>): number {
    return this.height(node.left) - this.height(node.right);
  }

  private rotateRight(y: AVLNode<T>): AVLNode<T> {
    const x = y.left!;
    y.left = x.right;
    x.right = y;
    this.updateHeight(y);
    this.updateHeight(x);
    return x;
  }

  private rotateLeft(x: AVLNode<T>): AVLNode<T> {
    const y = x.right!;
    x.right = y.left;
    y.left = x;
    this.updateHeight(x);
    this.updateHeight(y);
    return y;
  }

  private rebalance(node: AVLNode<T>): AVLNode<T> {
    this.updateHeight(node);
    const bf = this.balance(node);
    if (bf > 1) {
      if (this.balance(node.left!) < 0) node.left = this.rotateLeft(node.left!);
      return this.rotateRight(node);
    }
    if (bf < -1) {
      if (this.balance(node.right!) > 0) node.right = this.rotateRight(node.right!);
      return this.rotateLeft(node);
    }
    return node;
  }

  private insertNode(node: AVLNode<T> | null, value: T): AVLNode<T> {
    if (!node) return { value, deleted: false, height: 1, left: null, right: null };
    if (value < node.value) node.left = this.insertNode(node.left, value);
    else if (value > node.value) node.right = this.insertNode(node.right, value);
    return this.rebalance(node);
  }

  insert(value: T): void {
    this.root = this.insertNode(this.root, value);
    this.activeCount++;
  }

  delete(value: T): void {
    const node = this.findNode(this.root, value);
    if (node && !node.deleted) {
      node.deleted = true;
      this.activeCount--;
    }
  }

  private findNode(node: AVLNode<T> | null, value: T): AVLNode<T> | null {
    if (!node) return null;
    if (value === node.value) return node;
    if (value < node.value) return this.findNode(node.left, value);
    return this.findNode(node.right, value);
  }

  search(value: T): boolean {
    const node = this.findNode(this.root, value);
    return node !== null && !node.deleted;
  }

  size(): number {
    return this.activeCount;
  }

  toSortedArray(): T[] {
    const result: T[] = [];
    const inorder = (node: AVLNode<T> | null) => {
      if (!node) return;
      inorder(node.left);
      if (!node.deleted) result.push(node.value);
      inorder(node.right);
    };
    inorder(this.root);
    return result;
  }
}
