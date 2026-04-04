import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PersistentTrie } from './persistent_trie.ts';

describe('PersistentTrie', () => {
  it('inserts and searches in version 0', () => {
    const pt = new PersistentTrie();
    const v1 = pt.insert(0, 'apple');
    assert.equal(pt.search(v1, 'apple'), true);
    assert.equal(pt.search(v1, 'app'), false);
  });

  it('preserves old versions after insert', () => {
    const pt = new PersistentTrie();
    const v1 = pt.insert(0, 'cat');
    const v2 = pt.insert(v1, 'car');
    // v1 should not have 'car'
    assert.equal(pt.search(v1, 'car'), false);
    assert.equal(pt.search(v2, 'car'), true);
    assert.equal(pt.search(v2, 'cat'), true);
  });

  it('supports multiple versions independently', () => {
    const pt = new PersistentTrie();
    const v1 = pt.insert(0, 'a');
    const v2 = pt.insert(v1, 'b');
    const v3 = pt.insert(v2, 'c');
    assert.equal(pt.search(v1, 'a'), true);
    assert.equal(pt.search(v1, 'b'), false);
    assert.equal(pt.search(v3, 'a'), true);
    assert.equal(pt.search(v3, 'b'), true);
    assert.equal(pt.search(v3, 'c'), true);
  });

  it('counts words in a version', () => {
    const pt = new PersistentTrie();
    const v1 = pt.insert(0, 'hello');
    const v2 = pt.insert(v1, 'world');
    assert.equal(pt.wordCount(v1), 1);
    assert.equal(pt.wordCount(v2), 2);
  });

  it('handles empty string', () => {
    const pt = new PersistentTrie();
    const v1 = pt.insert(0, '');
    assert.equal(pt.search(v1, ''), true);
    assert.equal(pt.search(0, ''), false);
  });
});
