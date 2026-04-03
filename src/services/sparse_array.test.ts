import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SparseArray } from './sparse_array.ts';

describe('SparseArray', () => {
  it('returns undefined for unset indices', () => {
    const arr = new SparseArray<number>();
    assert.equal(arr.get(5), undefined);
  });

  it('returns default value for unset indices', () => {
    const arr = new SparseArray<number>(0);
    assert.equal(arr.get(100), 0);
  });

  it('stores and retrieves values', () => {
    const arr = new SparseArray<string>();
    arr.set(3, 'hello');
    assert.equal(arr.get(3), 'hello');
  });

  it('length tracks max index + 1', () => {
    const arr = new SparseArray<number>();
    arr.set(10, 99);
    assert.equal(arr.length, 11);
  });

  it('count reflects stored entries', () => {
    const arr = new SparseArray<number>();
    arr.set(1, 1);
    arr.set(100, 2);
    assert.equal(arr.count, 2);
  });

  it('has returns true only for set indices', () => {
    const arr = new SparseArray<number>();
    arr.set(5, 42);
    assert.equal(arr.has(5), true);
    assert.equal(arr.has(6), false);
  });

  it('delete removes entry', () => {
    const arr = new SparseArray<number>();
    arr.set(3, 10);
    arr.delete(3);
    assert.equal(arr.has(3), false);
    assert.equal(arr.count, 0);
  });

  it('indices returns sorted keys', () => {
    const arr = new SparseArray<number>();
    arr.set(5, 1);
    arr.set(2, 2);
    arr.set(8, 3);
    assert.deepEqual(arr.indices(), [2, 5, 8]);
  });

  it('toDense fills gaps with default', () => {
    const arr = new SparseArray<number>(0);
    arr.set(0, 1);
    arr.set(2, 3);
    assert.deepEqual(arr.toDense(), [1, 0, 3]);
  });

  it('clear resets everything', () => {
    const arr = new SparseArray<number>();
    arr.set(10, 1);
    arr.clear();
    assert.equal(arr.length, 0);
    assert.equal(arr.count, 0);
  });
});
