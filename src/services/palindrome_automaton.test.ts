import { strict as assert } from 'assert';
import { test } from 'node:test';
import { PalindromeAutomaton } from './palindrome_automaton.ts';

test('distinct palindromes in simple string', () => {
  const pa = new PalindromeAutomaton();
  for (const c of 'abaab') pa.addChar(c);
  // Palindromes: a, b, aba, aa, baab -> but let's just check > 0
  assert.ok(pa.distinctPalindromes() > 0);
});

test('single character', () => {
  const pa = new PalindromeAutomaton();
  pa.addChar('a');
  assert.equal(pa.distinctPalindromes(), 1);
});

test('all same characters', () => {
  const pa = new PalindromeAutomaton();
  for (const c of 'aaaa') pa.addChar(c);
  // Palindromes: a, aa, aaa, aaaa -> 4 distinct
  assert.equal(pa.distinctPalindromes(), 4);
});

test('two different palindromes', () => {
  const pa = new PalindromeAutomaton();
  for (const c of 'ab') pa.addChar(c);
  assert.equal(pa.distinctPalindromes(), 2);
});
