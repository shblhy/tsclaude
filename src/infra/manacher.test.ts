import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Manacher } from './manacher';

describe('Manacher', () => {
  it('should find longest palindrome', () => {
    const m = new Manacher('babad');
    assert.strictEqual(m.longestPalindrome(), 'bab');
  });

  it('should handle even length palindrome', () => {
    const m = new Manacher('cbbd');
    assert.strictEqual(m.longestPalindrome(), 'bb');
  });

  it('should handle single character', () => {
    const m = new Manacher('a');
    assert.strictEqual(m.longestPalindrome(), 'a');
  });

  it('should handle entire string as palindrome', () => {
    const m = new Manacher('racecar');
    assert.strictEqual(m.longestPalindrome(), 'racecar');
  });

  it('should handle no palindrome longer than 1', () => {
    const m = new Manacher('abcdef');
    const result = m.longestPalindrome();
    assert.strictEqual(result.length, 1);
  });

  it('should find all palindromes', () => {
    const m = new Manacher('abacabad');
    const palindromes = m.allPalindromes();
    assert.strictEqual(palindromes.includes('aba'), true);
    assert.strictEqual(palindromes.includes('aca'), true);
    assert.strictEqual(palindromes.includes('abad'), false);
  });
});
