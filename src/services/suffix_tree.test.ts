import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SuffixTree } from './suffix_tree.js';

describe('SuffixTree', () => {
  it('contains all suffixes', () => {
    const st = new SuffixTree('banana');
    assert.equal(st.contains('banana'), true);
    assert.equal(st.contains('anana'), true);
    assert.equal(st.contains('nana'), true);
    assert.equal(st.contains('ana'), true);
    assert.equal(st.contains('na'), true);
    assert.equal(st.contains('a'), true);
  });

  it('search finds substring occurrences', () => {
    const st = new SuffixTree('banana');
    const positions = st.search('ana');
    assert.ok(positions.length >= 2);
    assert.ok(positions.includes(1));
    assert.ok(positions.includes(3));
  });

  it('returns empty for non-existent pattern', () => {
    const st = new SuffixTree('banana');
    assert.deepEqual(st.search('xyz'), []);
  });

  it('longestRepeatedSubstring finds LRS', () => {
    const st = new SuffixTree('banana');
    const lrs = st.longestRepeatedSubstring();
    assert.ok(lrs.length >= 2);
    assert.ok('banana'.includes(lrs));
  });

  it('handles single character string', () => {
    const st = new SuffixTree('a');
    assert.equal(st.contains('a'), true);
    assert.equal(st.contains('b'), false);
  });
});
