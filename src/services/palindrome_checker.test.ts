import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isPalindrome, longestPalindrome, countPalindromes } from './palindrome_checker.js';

describe('palindromeChecker', () => {
  describe('isPalindrome', () => {
    it('returns true for single char', () => {
      assert.equal(isPalindrome('a'), true);
    });

    it('returns true for empty string', () => {
      assert.equal(isPalindrome(''), true);
    });

    it('detects palindrome', () => {
      assert.equal(isPalindrome('racecar'), true);
      assert.equal(isPalindrome('madam'), true);
      assert.equal(isPalindrome('abba'), true);
    });

    it('rejects non-palindrome', () => {
      assert.equal(isPalindrome('hello'), false);
    });

    it('ignores case when option set', () => {
      assert.equal(isPalindrome('Racecar', { ignoreCase: true }), true);
    });

    it('ignores spaces and punctuation when option set', () => {
      assert.equal(isPalindrome('A man a plan a canal Panama', { ignoreCase: true, ignoreSpaces: true }), true);
    });
  });

  describe('longestPalindrome', () => {
    it('finds longest palindromic substring', () => {
      assert.equal(longestPalindrome('babad'), 'bab');
    });

    it('handles all same chars', () => {
      assert.equal(longestPalindrome('aaaa'), 'aaaa');
    });

    it('handles single char', () => {
      assert.equal(longestPalindrome('a'), 'a');
    });

    it('finds even-length palindrome', () => {
      assert.equal(longestPalindrome('cbbd'), 'bb');
    });
  });

  describe('countPalindromes', () => {
    it('counts all palindromic substrings', () => {
      assert.equal(countPalindromes('aaa'), 6);
    });

    it('counts single chars as palindromes', () => {
      assert.equal(countPalindromes('abc'), 3);
    });
  });
});
