import { strict as assert } from 'assert';
import { test } from 'node:test';
import { SuffixAutomaton } from './suffix_automaton.ts';

test('contains substring', () => {
  const sam = new SuffixAutomaton();
  for (const c of 'abcabc') sam.addChar(c);
  assert.equal(sam.contains('abc'), true);
  assert.equal(sam.contains('cab'), true);
  assert.equal(sam.contains('xyz'), false);
});

test('does not contain non-substring', () => {
  const sam = new SuffixAutomaton();
  for (const c of 'hello') sam.addChar(c);
  assert.equal(sam.contains('world'), false);
  assert.equal(sam.contains('ell'), true);
});

test('count distinct substrings', () => {
  const sam = new SuffixAutomaton();
  for (const c of 'aab') sam.addChar(c);
  // Distinct substrings of "aab": a, aa, aab, ab, b => 5
  assert.equal(sam.countDistinctSubstrings(), 5);
});

test('empty string contains empty', () => {
  const sam = new SuffixAutomaton();
  assert.equal(sam.contains(''), true);
});
