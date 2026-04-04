import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { wordBreak, wordBreakAll } from './word_break.js';

describe('wordBreak', () => {
  it('returns true when string can be segmented', () => {
    assert.equal(wordBreak('leetcode', ['leet', 'code']), true);
  });

  it('returns false when string cannot be segmented', () => {
    assert.equal(wordBreak('catsandog', ['cats', 'dog', 'sand', 'and', 'cat']), false);
  });

  it('returns true for catsanddog', () => {
    assert.equal(wordBreak('catsanddog', ['cat', 'cats', 'and', 'sand', 'dog']), true);
  });

  it('handles empty string', () => {
    assert.equal(wordBreak('', ['a', 'b']), true);
  });

  it('handles single word match', () => {
    assert.equal(wordBreak('apple', ['apple']), true);
  });

  it('handles empty dict', () => {
    assert.equal(wordBreak('hello', []), false);
  });
});

describe('wordBreakAll', () => {
  it('returns all valid segmentations', () => {
    const results = wordBreakAll('catsanddog', ['cat', 'cats', 'and', 'sand', 'dog']);
    assert.ok(results.includes('cat sand dog'));
    assert.ok(results.includes('cats and dog'));
    assert.equal(results.length, 2);
  });

  it('returns empty array when no segmentation', () => {
    assert.deepEqual(wordBreakAll('abc', ['a', 'b']), []);
  });

  it('handles empty string', () => {
    assert.deepEqual(wordBreakAll('', ['a']), ['']);
  });
});
