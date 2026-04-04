import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PalindromeTree } from './palindrome_tree.ts';

describe('PalindromeTree', () => {
  it('counts distinct palindromic substrings', () => {
    const pt = new PalindromeTree();
    for (const c of 'abaab') pt.addChar(c);
    // distinct palindromes: a, b, aba, aa, baab
    assert.equal(pt.distinctCount(), 5);
  });

  it('handles all same characters', () => {
    const pt = new PalindromeTree();
    for (const c of 'aaaa') pt.addChar(c);
    // distinct palindromes: a, aa, aaa, aaaa
    assert.equal(pt.distinctCount(), 4);
  });

  it('handles single character', () => {
    const pt = new PalindromeTree();
    pt.addChar('x');
    assert.equal(pt.distinctCount(), 1);
  });

  it('handles no repeats', () => {
    const pt = new PalindromeTree();
    for (const c of 'abcde') pt.addChar(c);
    // only single chars: a, b, c, d, e
    assert.equal(pt.distinctCount(), 5);
  });

  it('counts total palindromic substrings', () => {
    const pt = new PalindromeTree();
    for (const c of 'aaa') pt.addChar(c);
    // a occurs at 3 positions, aa at 2, aaa at 1 => total 6
    assert.equal(pt.totalCount(), 6);
  });

  it('returns palindromes list', () => {
    const pt = new PalindromeTree();
    for (const c of 'abba') pt.addChar(c);
    const pals = pt.getPalindromes();
    assert.ok(pals.length >= 4); // at least a, b, bb, abba
  });
});
