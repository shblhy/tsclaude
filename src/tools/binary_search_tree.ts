class TreeNode<T> {
  constructor(
    public value: T,
    public left: TreeNode<T> | null = null,
    public right: TreeNode<T> | null = null
  ) {}
}

export class BinarySearchTree<T> {
  private root: TreeNode<T> | null = null;

  insert(value: T): void {
    this.root = this.insertHelper(this.root, value);
  }

  private insertHelper(node: TreeNode<T> | null, value: T): TreeNode<T> {
    if (!node) return new TreeNode(value);

    if (value < node.value) {
      node.left = this.insertHelper(node.left, value);
    } else if (value > node.value) {
      node.right = this.insertHelper(node.right, value);
    }

    return node;
  }

  search(value: T): boolean {
    return this.searchHelper(this.root, value);
  }

  private searchHelper(node: TreeNode<T> | null, value: T): boolean {
    if (!node) return false;
    if (value === node.value) return true;
    if (value < node.value) return this.searchHelper(node.left, value);
    return this.searchHelper(node.right, value);
  }

  delete(value: T): void {
    this.root = this.deleteHelper(this.root, value);
  }

  private deleteHelper(node: TreeNode<T> | null, value: T): TreeNode<T> | null {
    if (!node) return null;

    if (value < node.value) {
      node.left = this.deleteHelper(node.left, value);
    } else if (value > node.value) {
      node.right = this.deleteHelper(node.right, value);
    } else {
      if (!node.left) return node.right;
      if (!node.right) return node.left;

      const minRight = this.findMinNode(node.right);
      node.value = minRight.value;
      node.right = this.deleteHelper(node.right, minRight.value);
    }

    return node;
  }

  findMin(): T | undefined {
    return this.findMinNode(this.root)?.value;
  }

  private findMinNode(node: TreeNode<T> | null): TreeNode<T> | null {
    if (!node) return null;
    while (node.left) node = node.left;
    return node;
  }

  findMax(): T | undefined {
    let node = this.root;
    if (!node) return undefined;
    while (node.right) node = node.right;
    return node.value;
  }

  inOrder(callback: (value: T) => void): void {
    this.inOrderHelper(this.root, callback);
  }

  private inOrderHelper(node: TreeNode<T> | null, callback: (value: T) => void): void {
    if (!node) return;
    this.inOrderHelper(node.left, callback);
    callback(node.value);
    this.inOrderHelper(node.right, callback);
  }

  preOrder(callback: (value: T) => void): void {
    this.preOrderHelper(this.root, callback);
  }

  private preOrderHelper(node: TreeNode<T> | null, callback: (value: T) => void): void {
    if (!node) return;
    callback(node.value);
    this.preOrderHelper(node.left, callback);
    this.preOrderHelper(node.right, callback);
  }

  postOrder(callback: (value: T) => void): void {
    this.postOrderHelper(this.root, callback);
  }

  private postOrderHelper(node: TreeNode<T> | null, callback: (value: T) => void): void {
    if (!node) return;
    this.postOrderHelper(node.left, callback);
    this.postOrderHelper(node.right, callback);
    callback(node.value);
  }

  getHeight(): number {
    return this.getHeightHelper(this.root);
  }

  private getHeightHelper(node: TreeNode<T> | null): number {
    if (!node) return -1;
    return 1 + Math.max(this.getHeightHelper(node.left), this.getHeightHelper(node.right));
  }
}
