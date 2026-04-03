import { describe, it } from 'node:test';
import assert from 'node:assert';
import { SuffixArray } from './suffix_array';

describe('SuffixArray', () => {
  it('should build suffix array', () => {
    const sa = new SuffixArray('banana');
    const suffixes = sa.getSuffixArray();

    assert.strictEqual(suffixes.length, 6);
    assert.strictEqual(suffixes[0], 5);
    assert.strictEqual(suffixes[1], 3);
  });

  it('should search pattern', () => {
    const sa = new SuffixArray('banana');

    assert.strictEqual(sa.search('ana'), true);
    assert.strictEqual(sa.search('nan'), true);
    assert.strictEqual(sa.search('ban'), true);
    assert.strictEqual(sa.search('xyz'), false);
  });

  it('should find all occurrences', () => {
    const sa = new SuffixArray('banana');
    const positions = sa.findAll('ana');

    assert.strictEqual(positions.length, 2);
    assert.strictEqual(positions.includes(1), true);
    assert.strictEqual(positions.includes(3), true);
  });

  it('should handle single character', () => {
    const sa = new SuffixArray('a');
    assert.strictEqual(sa.search('a'), true);
    assert.strictEqual(sa.search('b'), false);
  });

  it('should handle repeated characters', () => {
    const sa = new SuffixArray('aaaa');
    const positions = sa.findAll('aa');
    assert.strictEqual(positions.length, 3);
  });
});
