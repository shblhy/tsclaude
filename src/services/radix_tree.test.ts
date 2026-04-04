import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RadixTree } from './radix_tree.js';

describe('RadixTree', () => {
  it('inserts and searches strings', () => {
    const t = new RadixTree();
    t.insert('apple');
    t.insert('app');
    t.insert('banana');
    assert.equal(t.search('apple'), true);
    assert.equal(t.search('app'), true);
    assert.equal(t.search('banana'), true);
    assert.equal(t.search('ap'), false);
    assert.equal(t.search('banan'), false);
  });

  it('deletes strings', () => {
    const t = new RadixTree();
    t.insert('apple');
    t.insert('app');
    t.delete('apple');
    assert.equal(t.search('apple'), false);
    assert.equal(t.search('app'), true);
  });

  it('finds all strings with prefix', () => {
    const t = new RadixTree();
    ['apple', 'app', 'application', 'apply', 'banana'].forEach(s => t.insert(s));
    const results = t.startsWith('app').sort();
    assert.deepEqual(results, ['app', 'apple', 'application', 'apply']);
  });

  it('returns empty array for unknown prefix', () => {
    const t = new RadixTree();
    t.insert('hello');
    assert.deepEqual(t.startsWith('xyz'), []);
  });

  it('handles empty string', () => {
    const t = new RadixTree();
    t.insert('');
    assert.equal(t.search(''), true);
    t.delete('');
    assert.equal(t.search(''), false);
  });

  it('size tracks correctly', () => {
    const t = new RadixTree();
    assert.equal(t.size(), 0);
    t.insert('a');
    t.insert('b');
    assert.equal(t.size(), 2);
    t.delete('a');
    assert.equal(t.size(), 1);
  });
});
