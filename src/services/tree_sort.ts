/**
 * Tree Sort - BST-based sorting algorithm
 * Inserts all elements into a BST then performs in-order traversal.
 * Time: O(n log n) average, O(n^2) worst (unbalanced), Space: O(n)
 */

interface BSTNode {
  value: number;
  count: number;
  left: BSTNode | null;
  right: BSTNode | null;
}

function bstInsert(root: BSTNode | null, value: number): BSTNode {
  if (root === null) return { value, count: 1, left: null, right: null };
  if (value < root.value) root.left = bstInsert(root.left, value);
  else if (value > root.value) root.right = bstInsert(root.right, value);
  else root.count++;
  return root;
}

function inorder(node: BSTNode | null, result: number[]): void {
  if (node === null) return;
  inorder(node.left, result);
  for (let i = 0; i < node.count; i++) result.push(node.value);
  inorder(node.right, result);
}

export function treeSort(arr: number[]): number[] {
  if (arr.length === 0) return [];
  let root: BSTNode | null = null;
  for (const v of arr) root = bstInsert(root, v);
  const result: number[] = [];
  inorder(root, result);
  return result;
}
