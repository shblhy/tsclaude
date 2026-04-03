import { PatternMatching } from './pattern_matching.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function arraysEqual(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function testKmpSearch() {
  assert(arraysEqual(PatternMatching.kmpSearch('ababcababa', 'aba'), [0, 5, 7]), 'should find pattern');
  assert(arraysEqual(PatternMatching.kmpSearch('hello', 'xyz'), []), 'should return empty for no match');
  assert(arraysEqual(PatternMatching.kmpSearch('aaa', 'a'), [0, 1, 2]), 'should handle single char');
  console.log('✓ testKmpSearch');
}

function testWildcardMatching() {
  assert(PatternMatching.wildcardMatching('abc', 'a?c') === true, 'should match with ?');
  assert(PatternMatching.wildcardMatching('abcdef', 'a*f') === true, 'should match with *');
  assert(PatternMatching.wildcardMatching('abc', 'xyz') === false, 'should not match');
  console.log('✓ testWildcardMatching');
}

testKmpSearch();
testWildcardMatching();
console.log('✅ All tests passed');
