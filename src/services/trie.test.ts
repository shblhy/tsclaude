import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Trie } from './trie.ts';

describe('Trie', () => {
  it('insert and search exact words', () => {
    const trie = new Trie();
    trie.insert('hello');
    trie.insert('world');
    assert.equal(trie.search('hello'), true);
    assert.equal(trie.search('world'), true);
    assert.equal(trie.search('hell'), false);
  });

  it('startsWith returns true for valid prefix', () => {
    const trie = new Trie();
    trie.insert('apple');
    assert.equal(trie.startsWith('app'), true);
    assert.equal(trie.startsWith('apple'), true);
    assert.equal(trie.startsWith('apricot'), false);
  });

  it('delete removes a word without affecting others', () => {
    const trie = new Trie();
    trie.insert('cat');
    trie.insert('catch');
    trie.delete('cat');
    assert.equal(trie.search('cat'), false);
    assert.equal(trie.search('catch'), true);
  });

  it('wordsWithPrefix returns all matching words', () => {
    const trie = new Trie();
    ['apple', 'app', 'application', 'banana'].forEach((w) => trie.insert(w));
    const results = trie.wordsWithPrefix('app').sort();
    assert.deepEqual(results, ['app', 'apple', 'application']);
  });

  it('empty trie returns false for any search', () => {
    const trie = new Trie();
    assert.equal(trie.search('anything'), false);
    assert.equal(trie.startsWith('a'), false);
  });
});
