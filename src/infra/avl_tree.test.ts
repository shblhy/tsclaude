import { describe, it } from 'node:test';
import assert from 'node:assert';
import { AVLTree } from './avl_tree';

describe('AVLTree', () => {
  it('should insert and search values', () => {
    const tree = new AVLTree<number>();
    tree.insert(5);
    tree.insert(3);
    tree.insert(7);

    assert.strictEqual(tree.search(3), true);
    assert.strictEqual(tree.search(5), true);
    assert.strictEqual(tree.search(7), true);
    assert.strictEqual(tree.search(1), false);
  });

  it('should maintain balance after insertions', () => {
    const tree = new AVLTree<number>();
    tree.insert(1);
    tree.insert(2);
    tree.insert(3);
    tree.insert(4);
    tree.insert(5);

    const values = tree.inorder();
    assert.deepStrictEqual(values, [1, 2, 3, 4, 5]);
  });

  it('should delete values', () => {
    const tree = new AVLTree<number>();
    tree.insert(5);
    tree.insert(3);
    tree.insert(7);

    tree.delete(3);
    assert.strictEqual(tree.search(3), false);
    assert.strictEqual(tree.search(5), true);
  });

  it('should handle empty tree', () => {
    const tree = new AVLTree<number>();
    assert.strictEqual(tree.search(1), false);
    assert.deepStrictEqual(tree.inorder(), []);
  });

  it('should find min and max', () => {
    const tree = new AVLTree<number>();
    tree.insert(5);
    tree.insert(3);
    tree.insert(7);
    tree.insert(1);
    tree.insert(9);

    assert.strictEqual(tree.min(), 1);
    assert.strictEqual(tree.max(), 9);
  });
});
