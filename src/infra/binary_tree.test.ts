import { describe, it } from 'node:test';
import assert from 'node:assert';
import { BinaryTree } from './binary_tree.js';

describe('BinaryTree', () => {
  it('should insert values', () => {
    const tree = new BinaryTree<number>();

    tree.insert(5);
    tree.insert(3);
    tree.insert(7);

    assert.strictEqual(tree.contains(5), true);
    assert.strictEqual(tree.contains(3), true);
    assert.strictEqual(tree.contains(7), true);
  });

  it('should check contains', () => {
    const tree = new BinaryTree<number>();

    tree.insert(10);
    tree.insert(5);
    tree.insert(15);

    assert.strictEqual(tree.contains(10), true);
    assert.strictEqual(tree.contains(5), true);
    assert.strictEqual(tree.contains(20), false);
  });

  it('should traverse in order', () => {
    const tree = new BinaryTree<number>();

    tree.insert(5);
    tree.insert(3);
    tree.insert(7);
    tree.insert(1);
    tree.insert(9);

    const result = tree.inOrder();

    assert.strictEqual(result.length, 5);
    assert.strictEqual(result[0], 1);
    assert.strictEqual(result[4], 9);
  });

  it('should track size', () => {
    const tree = new BinaryTree<number>();

    assert.strictEqual(tree.size(), 0);

    tree.insert(1);
    tree.insert(2);
    tree.insert(3);

    assert.strictEqual(tree.size(), 3);
  });

  it('should handle empty tree', () => {
    const tree = new BinaryTree<number>();

    assert.strictEqual(tree.contains(1), false);
    assert.strictEqual(tree.inOrder().length, 0);
  });
});
