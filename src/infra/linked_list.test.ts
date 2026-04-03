import { describe, it } from 'node:test';
import assert from 'node:assert';
import { LinkedList } from './linked_list.js';

describe('LinkedList', () => {
  it('should append items', () => {
    const list = new LinkedList<number>();

    list.append(1);
    list.append(2);
    list.append(3);

    assert.strictEqual(list.size(), 3);
    assert.strictEqual(list.get(0), 1);
    assert.strictEqual(list.get(2), 3);
  });

  it('should prepend items', () => {
    const list = new LinkedList<number>();

    list.prepend(1);
    list.prepend(2);

    assert.strictEqual(list.get(0), 2);
    assert.strictEqual(list.get(1), 1);
  });

  it('should remove items', () => {
    const list = new LinkedList<number>();

    list.append(1);
    list.append(2);
    list.append(3);
    list.remove(1);

    assert.strictEqual(list.size(), 2);
    assert.strictEqual(list.get(1), 3);
  });

  it('should clear list', () => {
    const list = new LinkedList<number>();

    list.append(1);
    list.append(2);
    list.clear();

    assert.strictEqual(list.size(), 0);
  });

  it('should convert to array', () => {
    const list = new LinkedList<number>();

    list.append(1);
    list.append(2);
    list.append(3);

    const arr = list.toArray();
    assert.strictEqual(arr.length, 3);
    assert.strictEqual(arr[0], 1);
    assert.strictEqual(arr[2], 3);
  });
});
