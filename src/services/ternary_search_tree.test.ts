import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TernarySearchTree } from './ternary_search_tree.js';

describe('TernarySearchTree', () => {
  it('set and get basic values', () => {
    const tst = new TernarySearchTree<number>();
    tst.set('hello', 1);
    tst.set('world', 2);
    assert.equal(tst.get('hello'), 1);
    assert.equal(tst.get('world'), 2);
  });

  it('has returns correct result', () => {
    const tst = new TernarySearchTree<string>();
    tst.set('abc', 'val');
    assert.ok(tst.has('abc'));
    assert.ok(!tst.has('ab'));
    assert.ok(!tst.has('abcd'));
  });

  it('updates existing key', () => {
    const tst = new TernarySearchTree<number>();
    tst.set('key', 1);
    tst.set('key', 2);
    assert.equal(tst.get('key'), 2);
    assert.equal(tst.size, 1);
  });

  it('keysWithPrefix finds all matching keys', () => {
    const tst = new TernarySearchTree<number>();
    for (const w of ['app', 'apple', 'apply', 'apt', 'api', 'cat']) {
      tst.set(w, 1);
    }
    const keys = tst.keysWithPrefix('ap');
    assert.ok(keys.includes('app'));
    assert.ok(keys.includes('apple'));
    assert.ok(keys.includes('apply'));
    assert.ok(keys.includes('apt'));
    assert.ok(keys.includes('api'));
    assert.ok(!keys.includes('cat'));
  });

  it('get returns undefined for missing key', () => {
    const tst = new TernarySearchTree<number>();
    assert.equal(tst.get('missing'), undefined);
  });

  it('keys returns all stored keys', () => {
    const tst = new TernarySearchTree<number>();
    const words = ['banana', 'apple', 'cherry'];
    for (const w of words) tst.set(w, 1);
    const keys = tst.keys();
    assert.deepEqual(keys.sort(), ['apple', 'banana', 'cherry']);
  });

  it('handles common prefix correctly', () => {
    const tst = new TernarySearchTree<boolean>();
    tst.set('a', true);
    tst.set('ab', true);
    tst.set('abc', true);
    assert.ok(tst.has('a'));
    assert.ok(tst.has('ab'));
    assert.ok(tst.has('abc'));
    assert.ok(!tst.has('abcd'));
  });
});
