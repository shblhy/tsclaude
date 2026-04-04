/**
 * RedBlackTreeChecker - 红黑树验证器
 *
 * 验证二叉树是否满足红黑树性质：
 * 1. 根节点为黑色
 * 2. 红色节点的子节点必须为黑色
 * 3. 所有路径的黑色节点数相同
 */

export enum RBColor {
  Red = "red",
  Black = "black",
}

export interface RBNode {
  value: number;
  color: RBColor;
  left: RBNode | null;
  right: RBNode | null;
}

export class RedBlackTreeChecker {
  isValid(root: RBNode | null): boolean {
    if (root === null) return true;
    if (root.color !== RBColor.Black) return false;
    return this.checkNode(root) !== -1;
  }

  /** Returns black height, or -1 if invalid */
  private checkNode(node: RBNode | null): number {
    if (node === null) return 1;

    // Red node must not have red children
    if (node.color === RBColor.Red) {
      if (node.left?.color === RBColor.Red || node.right?.color === RBColor.Red) {
        return -1;
      }
    }

    const leftBH = this.checkNode(node.left);
    const rightBH = this.checkNode(node.right);

    if (leftBH === -1 || rightBH === -1 || leftBH !== rightBH) return -1;

    return leftBH + (node.color === RBColor.Black ? 1 : 0);
  }

  blackHeight(root: RBNode | null): number {
    if (root === null) return 1;
    const h = this.checkNode(root);
    return h === -1 ? -1 : h;
  }
}
