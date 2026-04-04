import { strict as assert } from 'assert';
import { test } from 'node:test';
import { ManacherPalindrome } from './manacher_palindrome.ts';

test('longest palindrome in simple string', () => {
  const m = new ManacherPalindrome('babad');
  const lp = m.longestPalindrome();
  assert.ok(lp === 'bab' || lp === 'aba');
});

test('entire string is palindrome', () => {
  const m = new ManacherPalindrome('racecar');
  assert.equal(m.longestPalindrome(), 'racecar');
});

test('even length palindrome', () => {
  const m = new ManacherPalindrome('abba');
  assert.equal(m.longestPalindrome(), 'abba');
});

test('single char', () => {
  const m = new ManacherPalindrome('a');
  assert.equal(m.longestPalindrome(), 'a');
});
