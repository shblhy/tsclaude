import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildSuffixArray, lcpArray, countOccurrences } from './suffix_array_sa_is.js';

describe('SuffixArraySaIs', () => {
  it('builds suffix array for banana', () => {
    const sa = buildSuffixArray('banana');
    // Suffixes sorted: a, ana, anana, banana, na, nana
    // Indices:        5, 3,   1,     0,      4,  2
    assert.deepEqual(sa, [5, 3, 1, 0, 4, 2]);
  });

  it('builds suffix array for single char', () => {
    const sa = buildSuffixArray('a');
    assert.deepEqual(sa, [0]);
  });

  it('computes LCP array', () => {
    const sa = buildSuffixArray('banana');
    const lcp = lcpArray('banana', sa);
    assert.equal(lcp[0], 0); // first always 0
    // lcp between 'a' and 'ana' = 1
    assert.equal(lcp[1], 1);
  });

  it('counts pattern occurrences', () => {
    const text = 'banana';
    const sa = buildSuffixArray(text);
    assert.equal(countOccurrences(text, sa, 'an'), 2);
    assert.equal(countOccurrences(text, sa, 'na'), 2);
    assert.equal(countOccurrences(text, sa, 'x'), 0);
  });

  it('counts occurrences in longer text', () => {
    const text = 'mississippi';
    const sa = buildSuffixArray(text);
    assert.equal(countOccurrences(text, sa, 'ss'), 2);
    assert.equal(countOccurrences(text, sa, 'i'), 4);
  });
});
