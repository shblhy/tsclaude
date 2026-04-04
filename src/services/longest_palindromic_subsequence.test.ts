import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { lps, lpsLength } from './longest_palindromic_subsequence.js';

describe('lpsLength', () => {
  it('returns correct length for basic string', () => {
    assert.equal(lpsLength('bbbab'), 4);
  });

  it('returns 1 for single character', () => {
    assert.equal(lpsLength('a'), 1);
  });

  it('returns full length for palindrome', () => {
    assert.equal(lpsLength('racecar'), 7);
  });

  it('returns 1 for all distinct characters', () => {
    assert.equal(lpsLength('abcd'), 1);
  });

  it('handles empty string', () => {
    assert.equal(lpsLength(''), 0);
  });

  it('returns correct for cbbd', () => {
    assert.equal(lpsLength('cbbd'), 2);
  });
});

describe('lps', () => {
  it('returns a palindromic subsequence of max length', () => {
    const result = lps('bbbab');
    assert.equal(result.length, 4);
    // Verify it is a palindrome
    assert.equal(result, result.split('').reverse().join(''));
  });

  it('returns entire string when it is a palindrome', () => {
    assert.equal(lps('racecar'), 'racecar');
  });

  it('returns single char for all distinct', () => {
    assert.equal(lps('abcd').length, 1);
  });
});
