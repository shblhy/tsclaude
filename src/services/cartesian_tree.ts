/**
 * Cartesian Tree - a binary tree derived from a sequence that satisfies
 * both the min-heap property (by value) and BST property (by index).
 */
export interface CartesianTree {
  value: number;
  index: number;
  left: CartesianTree | null;
  right: CartesianTree | null;
}

/**
 * Build a Cartesian Tree from an array using a stack-based O(n) algorithm.
 */
export function buildCartesianTree(arr: number[]): CartesianTree | null {
  if (arr.length === 0) return null;

  const stack: CartesianTree[] = [];

  for (let i = 0; i < arr.length; i++) {
    const node: CartesianTree = { value: arr[i], index: i, left: null, right: null };
    let last: CartesianTree | null = null;

    while (stack.length > 0 && stack[stack.length - 1].value > node.value) {
      last = stack.pop()!;
    }

    node.left = last;
    if (stack.length > 0) {
      stack[stack.length - 1].right = node;
    }
    stack.push(node);
  }

  return stack[0];
}

/**
 * In-order traversal yields the original array order.
 */
export function inorder(tree: CartesianTree | null): number[] {
  if (!tree) return [];
  return [...inorder(tree.left), tree.value, ...inorder(tree.right)];
}
