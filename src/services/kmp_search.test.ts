import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { kmpSearch, kmpContains, kmpReplace, buildFailureFunction } from './kmp_search.ts';

describe('buildFailureFunction', () => {
  it('computes LPS for ababac', () => {
    assert.deepEqual(buildFailureFunction('ababac'), [0, 0, 1, 2, 3, 0]);
  });

  it('no repeating prefix returns all zeros', () => {
    assert.deepEqual(buildFailureFunction('abcde'), [0, 0, 0, 0, 0]);
  });
});

describe('kmpSearch', () => {
  it('finds all occurrences', () => {
    const matches = kmpSearch('aabaabaabaab', 'aab');
    assert.deepEqual(matches, [0, 3, 6, 9]);
  });

  it('returns empty for no match', () => {
    assert.deepEqual(kmpSearch('hello', 'xyz'), []);
  });

  it('returns empty for empty pattern', () => {
    assert.deepEqual(kmpSearch('hello', ''), []);
  });

  it('finds single match', () => {
    assert.deepEqual(kmpSearch('abcabc', 'abc'), [0, 3]);
  });
});

describe('kmpContains', () => {
  it('returns true when pattern found', () => {
    assert.equal(kmpContains('hello world', 'world'), true);
  });

  it('returns false when not found', () => {
    assert.equal(kmpContains('hello', 'xyz'), false);
  });
});

describe('kmpReplace', () => {
  it('replaces all occurrences', () => {
    assert.equal(kmpReplace('aababab', 'ab', 'X'), 'aXXX');
  });

  it('no match returns original', () => {
    assert.equal(kmpReplace('hello', 'xyz', 'Z'), 'hello');
  });
});
