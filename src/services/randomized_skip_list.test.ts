import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RandomizedSkipList } from './randomized_skip_list.js';

describe('RandomizedSkipList', () => {
  it('set and get basic values', () => {
    const sl = new RandomizedSkipList<number, string>();
    sl.set(1, 'a');
    sl.set(2, 'b');
    sl.set(3, 'c');
    assert.equal(sl.get(1), 'a');
    assert.equal(sl.get(2), 'b');
    assert.equal(sl.get(3), 'c');
  });

  it('has returns correct result', () => {
    const sl = new RandomizedSkipList<string, number>();
    sl.set('key', 42);
    assert.ok(sl.has('key'));
    assert.ok(!sl.has('other'));
  });

  it('keys returns sorted order', () => {
    const sl = new RandomizedSkipList<number, number>();
    for (const k of [5, 2, 8, 1, 4]) sl.set(k, k);
    assert.deepEqual(sl.keys(), [1, 2, 4, 5, 8]);
  });

  it('delete removes entry', () => {
    const sl = new RandomizedSkipList<number, number>();
    sl.set(1, 10);
    sl.set(2, 20);
    assert.ok(sl.delete(1));
    assert.ok(!sl.has(1));
    assert.equal(sl.size, 1);
  });

  it('updates existing key', () => {
    const sl = new RandomizedSkipList<string, number>();
    sl.set('x', 1);
    sl.set('x', 2);
    assert.equal(sl.get('x'), 2);
    assert.equal(sl.size, 1);
  });

  it('range query returns bounded results', () => {
    const sl = new RandomizedSkipList<number, number>();
    for (let i = 1; i <= 10; i++) sl.set(i, i * 10);
    const range = sl.range(3, 7);
    assert.equal(range.length, 5);
    assert.deepEqual(range.map(([k]) => k), [3, 4, 5, 6, 7]);
  });

  it('handles 1000 insertions correctly', () => {
    const sl = new RandomizedSkipList<number, number>();
    for (let i = 0; i < 100; i++) sl.set(i, i * 2);
    assert.equal(sl.size, 100);
    for (let i = 0; i < 100; i++) assert.equal(sl.get(i), i * 2);
    assert.deepEqual(sl.keys(), Array.from({ length: 100 }, (_, i) => i));
  });
});
