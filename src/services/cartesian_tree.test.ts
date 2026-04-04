import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CartesianTree, buildCartesianTree } from './cartesian_tree.js';

describe('CartesianTree', () => {
  it('builds a valid cartesian tree (min-heap + BST)', () => {
    const arr = [3, 2, 6, 1, 9];
    const tree = buildCartesianTree(arr);
    // Root should be min element: 1 at index 3
    assert.equal(tree?.value, 1);
    assert.equal(tree?.index, 3);
  });

  it('root is global minimum', () => {
    const arr = [5, 10, 40, 30, 28];
    const tree = buildCartesianTree(arr);
    assert.equal(tree?.value, 5);
  });

  it('satisfies heap property', () => {
    const arr = [3, 2, 6, 1, 9];
    const tree = buildCartesianTree(arr);
    const checkHeap = (node: CartesianTree | null): boolean => {
      if (!node) return true;
      if (node.left && node.left.value < node.value) return false;
      if (node.right && node.right.value < node.value) return false;
      return checkHeap(node.left) && checkHeap(node.right);
    };
    assert.equal(checkHeap(tree), true);
  });

  it('satisfies BST property by index', () => {
    const arr = [3, 2, 6, 1, 9];
    const tree = buildCartesianTree(arr);
    const checkBST = (node: CartesianTree | null, min: number, max: number): boolean => {
      if (!node) return true;
      if (node.index <= min || node.index >= max) return false;
      return checkBST(node.left, min, node.index) && checkBST(node.right, node.index, max);
    };
    assert.equal(checkBST(tree, -1, arr.length), true);
  });

  it('handles single element', () => {
    const tree = buildCartesianTree([42]);
    assert.equal(tree?.value, 42);
    assert.equal(tree?.left, null);
    assert.equal(tree?.right, null);
  });

  it('handles empty array', () => {
    assert.equal(buildCartesianTree([]), null);
  });
});
