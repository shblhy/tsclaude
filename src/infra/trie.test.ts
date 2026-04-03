import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Trie } from './trie.js';

describe('Trie', () => {
  it('should insert words', () => {
    const trie = new Trie();

    trie.insert('hello');
    trie.insert('world');

    assert.strictEqual(trie.search('hello'), true);
    assert.strictEqual(trie.search('world'), true);
  });

  it('should search words', () => {
    const trie = new Trie();

    trie.insert('apple');

    assert.strictEqual(trie.search('apple'), true);
    assert.strictEqual(trie.search('app'), false);
    assert.strictEqual(trie.search('banana'), false);
  });

  it('should check prefix', () => {
    const trie = new Trie();

    trie.insert('apple');
    trie.insert('application');

    assert.strictEqual(trie.startsWith('app'), true);
    assert.strictEqual(trie.startsWith('appl'), true);
    assert.strictEqual(trie.startsWith('ban'), false);
  });

  it('should handle empty trie', () => {
    const trie = new Trie();

    assert.strictEqual(trie.search('test'), false);
    assert.strictEqual(trie.startsWith('test'), false);
  });

  it('should handle single character', () => {
    const trie = new Trie();

    trie.insert('a');

    assert.strictEqual(trie.search('a'), true);
    assert.strictEqual(trie.startsWith('a'), true);
  });
});
