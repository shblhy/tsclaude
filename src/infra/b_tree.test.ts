import { describe, it } from 'node:test';
import assert from 'node:assert';
import { BTree } from './b_tree';

describe('BTree', () => {
  it('should insert and search values', () => {
    const tree = new BTree<number>(3);
    tree.insert(10);
    tree.insert(20);
    tree.insert(5);
    tree.insert(6);
    tree.insert(12);

    assert.strictEqual(tree.search(6), true);
    assert.strictEqual(tree.search(12), true);
    assert.strictEqual(tree.search(15), false);
  });

  it('should maintain sorted order', () => {
    const tree = new BTree<number>(3);
    tree.insert(10);
    tree.insert(20);
    tree.insert(5);
    tree.insert(6);
    tree.insert(12);
    tree.insert(30);
    tree.insert(7);
    tree.insert(17);

    const values = tree.traverse();
    assert.deepStrictEqual(values, [5, 6, 7, 10, 12, 17, 20, 30]);
  });

  it('should handle minimum degree 2', () => {
    const tree = new BTree<number>(2);
    for (let i = 1; i <= 10; i++) {
      tree.insert(i);
    }

    for (let i = 1; i <= 10; i++) {
      assert.strictEqual(tree.search(i), true);
    }
  });

  it('should handle empty tree', () => {
    const tree = new BTree<number>(3);
    assert.strictEqual(tree.search(1), false);
    assert.deepStrictEqual(tree.traverse(), []);
  });
});
