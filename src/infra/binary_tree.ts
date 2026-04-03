/**
 * BinaryTree - Binary search tree
 */

class TreeNode<T> {
  constructor(
    public value: T,
    public left: TreeNode<T> | null = null,
    public right: TreeNode<T> | null = null,
  ) {}
}

export class BinaryTree<T> {
  private root: TreeNode<T> | null = null;
  private count = 0;

  insert(value: T): void {
    this.root = this.insertNode(this.root, value);
    this.count++;
  }

  private insertNode(node: TreeNode<T> | null, value: T): TreeNode<T> {
    if (node === null) {
      return new TreeNode(value);
    }

    if (value < node.value) {
      node.left = this.insertNode(node.left, value);
    } else {
      node.right = this.insertNode(node.right, value);
    }

    return node;
  }

  contains(value: T): boolean {
    return this.search(this.root, value);
  }

  private search(node: TreeNode<T> | null, value: T): boolean {
    if (node === null) return false;
    if (value === node.value) return true;
    if (value < node.value) return this.search(node.left, value);
    return this.search(node.right, value);
  }

  inOrder(): T[] {
    const result: T[] = [];
    this.inOrderTraversal(this.root, result);
    return result;
  }

  private inOrderTraversal(node: TreeNode<T> | null, result: T[]): void {
    if (node === null) return;
    this.inOrderTraversal(node.left, result);
    result.push(node.value);
    this.inOrderTraversal(node.right, result);
  }

  size(): number {
    return this.count;
  }
}
