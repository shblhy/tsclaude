/**
 * Traversable 测试
 *
 * 运行: npx tsx src/infra/traversable.test.ts
 */

import { Traversable } from './traversable.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testTraverseArray() {
  const traversable = Traversable.array<number>();
  const result = traversable.traverse(
    [1, 2, 3],
    x => ({ value: x * 2, valid: true }),
    results => ({ value: results.map(r => r.value), valid: results.every(r => r.valid) })
  );
  assert(JSON.stringify(result.value) === '[2,4,6]', 'should traverse array');
  assert(result.valid === true, 'should be valid');
  console.log('✓ testTraverseArray');
}

function testSequenceArray() {
  const traversable = Traversable.array<{ value: number; valid: boolean }>();
  const input = [
    { value: 1, valid: true },
    { value: 2, valid: true },
    { value: 3, valid: true }
  ];
  const result = traversable.sequence(
    input,
    results => ({ value: results.map(r => r.value), valid: results.every(r => r.valid) })
  );
  assert(JSON.stringify(result.value) === '[1,2,3]', 'should sequence array');
  console.log('✓ testSequenceArray');
}

function testTraverseWithFailure() {
  const traversable = Traversable.array<number>();
  const result = traversable.traverse(
    [1, 2, 3],
    x => ({ value: x * 2, valid: x !== 2 }),
    results => ({ value: results.map(r => r.value), valid: results.every(r => r.valid) })
  );
  assert(result.valid === false, 'should detect failure');
  console.log('✓ testTraverseWithFailure');
}

console.log('Running Traversable tests...\n');
testTraverseArray();
testSequenceArray();
testTraverseWithFailure();
console.log('\n✓ All tests passed');
