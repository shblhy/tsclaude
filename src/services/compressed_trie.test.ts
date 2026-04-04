import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CompressedTrie } from './compressed_trie.ts';

describe('CompressedTrie', () => {
  it('inserts and searches words', () => {
    const trie = new CompressedTrie();
    trie.insert('apple');
    trie.insert('app');
    assert.equal(trie.search('apple'), true);
    assert.equal(trie.search('app'), true);
    assert.equal(trie.search('ap'), false);
  });

  it('returns false for non-existent words', () => {
    const trie = new CompressedTrie();
    trie.insert('hello');
    assert.equal(trie.search('hell'), false);
    assert.equal(trie.search('helloo'), false);
  });

  it('checks prefix existence', () => {
    const trie = new CompressedTrie();
    trie.insert('interview');
    assert.equal(trie.startsWith('inter'), true);
    assert.equal(trie.startsWith('xyz'), false);
  });

  it('deletes words', () => {
    const trie = new CompressedTrie();
    trie.insert('test');
    trie.insert('testing');
    trie.delete('test');
    assert.equal(trie.search('test'), false);
    assert.equal(trie.search('testing'), true);
  });

  it('handles common prefix compression', () => {
    const trie = new CompressedTrie();
    trie.insert('abc');
    trie.insert('abd');
    trie.insert('abcd');
    assert.equal(trie.search('abc'), true);
    assert.equal(trie.search('abd'), true);
    assert.equal(trie.search('abcd'), true);
    assert.equal(trie.search('ab'), false);
  });

  it('gets all words with prefix', () => {
    const trie = new CompressedTrie();
    ['car', 'card', 'care', 'cart', 'cat'].forEach(w => trie.insert(w));
    const words = trie.getWordsWithPrefix('car').sort();
    assert.deepEqual(words, ['car', 'card', 'care', 'cart']);
  });

  it('handles empty string', () => {
    const trie = new CompressedTrie();
    trie.insert('');
    assert.equal(trie.search(''), true);
  });
});
