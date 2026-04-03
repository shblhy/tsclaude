import { describe, it } from 'node:test';
import assert from 'node:assert';
import { SkipList } from './skip_list';

describe('SkipList', () => {
  it('should insert and search values', () => {
    const list = new SkipList<number>();
    list.insert(5);
    list.insert(3);
    list.insert(7);

    assert.strictEqual(list.search(3), true);
    assert.strictEqual(list.search(5), true);
    assert.strictEqual(list.search(7), true);
    assert.strictEqual(list.search(1), false);
  });

  it('should delete values', () => {
    const list = new SkipList<number>();
    list.insert(5);
    list.insert(3);
    list.insert(7);

    assert.strictEqual(list.delete(3), true);
    assert.strictEqual(list.search(3), false);
    assert.strictEqual(list.delete(3), false);
  });

  it('should maintain sorted order', () => {
    const list = new SkipList<number>();
    list.insert(5);
    list.insert(1);
    list.insert(9);
    list.insert(3);

    const values = list.toArray();
    assert.deepStrictEqual(values, [1, 3, 5, 9]);
  });

  it('should handle duplicates', () => {
    const list = new SkipList<number>();
    list.insert(5);
    list.insert(5);

    assert.strictEqual(list.search(5), true);
    list.delete(5);
    assert.strictEqual(list.search(5), true);
    list.delete(5);
    assert.strictEqual(list.search(5), false);
  });

  it('should handle empty list', () => {
    const list = new SkipList<number>();
    assert.strictEqual(list.search(1), false);
    assert.strictEqual(list.delete(1), false);
    assert.deepStrictEqual(list.toArray(), []);
  });
});
