import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { kmpSearch, kmpBuildFailure, kmpFindAll } from './kmp.ts';

describe('kmpBuildFailure', () => {
  it('builds failure function for simple pattern', () => {
    const f = kmpBuildFailure('abab');
    assert.deepEqual(f, [0, 0, 1, 2]);
  });

  it('builds failure function for repeated chars', () => {
    const f = kmpBuildFailure('aaaa');
    assert.deepEqual(f, [0, 1, 2, 3]);
  });

  it('handles single char pattern', () => {
    const f = kmpBuildFailure('a');
    assert.deepEqual(f, [0]);
  });
});

describe('kmpSearch', () => {
  it('finds first occurrence', () => {
    assert.equal(kmpSearch('abcabcabc', 'abc'), 0);
  });

  it('finds occurrence not at start', () => {
    assert.equal(kmpSearch('xyzabcxyz', 'abc'), 3);
  });

  it('returns -1 when not found', () => {
    assert.equal(kmpSearch('hello world', 'xyz'), -1);
  });

  it('handles empty pattern', () => {
    assert.equal(kmpSearch('hello', ''), 0);
  });

  it('handles pattern longer than text', () => {
    assert.equal(kmpSearch('ab', 'abcde'), -1);
  });
});

describe('kmpFindAll', () => {
  it('finds all occurrences', () => {
    assert.deepEqual(kmpFindAll('ababab', 'ab'), [0, 2, 4]);
  });

  it('finds overlapping matches', () => {
    assert.deepEqual(kmpFindAll('aaa', 'aa'), [0, 1]);
  });

  it('returns empty array when no match', () => {
    assert.deepEqual(kmpFindAll('hello', 'xyz'), []);
  });

  it('finds single match', () => {
    assert.deepEqual(kmpFindAll('hello world', 'world'), [6]);
  });
});
