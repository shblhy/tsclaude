import { Backtracking } from './backtracking.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testPermutations() {
  const result = Backtracking.permutations([1, 2, 3]);
  assert(result.length === 6, 'should generate 6 permutations');
  assert(result[0].length === 3, 'each permutation should have 3 elements');
  console.log('✓ testPermutations');
}

function testCombinations() {
  const result = Backtracking.combinations([1, 2, 3, 4], 2);
  assert(result.length === 6, 'should generate 6 combinations');
  assert(result[0].length === 2, 'each combination should have 2 elements');
  console.log('✓ testCombinations');
}

function testPowerSet() {
  const result = Backtracking.powerSet([1, 2]);
  assert(result.length === 4, 'should generate 4 subsets');
  console.log('✓ testPowerSet');
}

testPermutations();
testCombinations();
testPowerSet();
console.log('✅ All tests passed');
