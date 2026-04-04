import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { manacher, longestPalindrome, countPalindromes } from './manacher.ts';

describe('manacher', () => {
  it('computes palindrome radii for simple string', () => {
    const radii = manacher('abacaba');
    // center at index 3 ('c') has radius 4 (full string: abacaba)
    assert.equal(radii[3], 4);
  });

  it('handles all same characters', () => {
    const radii = manacher('aaaa');
    assert.equal(radii[0], 1);
    assert.equal(radii[1], 2);
    assert.equal(radii[2], 2);
    assert.equal(radii[3], 1);
  });

  it('handles single character', () => {
    const radii = manacher('a');
    assert.deepEqual(radii, [1]);
  });
});

describe('longestPalindrome', () => {
  it('finds longest palindrome in string', () => {
    assert.equal(longestPalindrome('babad'), 'bab');
  });

  it('handles even length palindrome', () => {
    assert.equal(longestPalindrome('cbbd'), 'bb');
  });

  it('handles single character', () => {
    assert.equal(longestPalindrome('a'), 'a');
  });

  it('handles full palindrome', () => {
    assert.equal(longestPalindrome('racecar'), 'racecar');
  });

  it('handles all same chars', () => {
    assert.equal(longestPalindrome('aaaa'), 'aaaa');
  });
});

describe('countPalindromes', () => {
  it('counts all palindromic substrings', () => {
    assert.equal(countPalindromes('aaa'), 6); // a, a, a, aa, aa, aaa
  });

  it('counts for abc', () => {
    assert.equal(countPalindromes('abc'), 3); // a, b, c
  });

  it('counts for abba', () => {
    assert.equal(countPalindromes('abba'), 6); // a, b, b, a, bb, abba
  });
});
