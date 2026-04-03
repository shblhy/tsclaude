import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SkipList } from './skip_list.ts';

describe('SkipList', () => {
  it('starts empty', () => {
    const sl = new SkipList<string>();
    assert.equal(sl.size, 0);
  });

  it('inserts and searches', () => {
    const sl = new SkipList<string>();
    sl.insert(5, 'five');
    assert.equal(sl.search(5), 'five');
  });

  it('returns undefined for missing key', () => {
    const sl = new SkipList<string>();
    assert.equal(sl.search(99), undefined);
  });

  it('updates existing key', () => {
    const sl = new SkipList<string>();
    sl.insert(1, 'a');
    sl.insert(1, 'b');
    assert.equal(sl.search(1), 'b');
    assert.equal(sl.size, 1);
  });

  it('deletes key', () => {
    const sl = new SkipList<number>();
    sl.insert(3, 30);
    assert.equal(sl.delete(3), true);
    assert.equal(sl.search(3), undefined);
    assert.equal(sl.size, 0);
  });

  it('delete returns false for missing key', () => {
    const sl = new SkipList<number>();
    assert.equal(sl.delete(99), false);
  });

  it('keys returns sorted order', () => {
    const sl = new SkipList<number>();
    sl.insert(5, 0);
    sl.insert(1, 0);
    sl.insert(3, 0);
    assert.deepEqual(sl.keys(), [1, 3, 5]);
  });

  it('handles many insertions', () => {
    const sl = new SkipList<number>();
    for (let i = 10; i >= 1; i--) sl.insert(i, i * 10);
    assert.equal(sl.size, 10);
    assert.deepEqual(sl.keys(), [1,2,3,4,5,6,7,8,9,10]);
  });
});
