/**
 * Foldable 测试
 *
 * 运行: npx tsx src/infra/foldable.test.ts
 */

import { Foldable } from './foldable.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testFoldLeft() {
  const foldable = Foldable.array<number>();
  const result = foldable.foldLeft([1, 2, 3, 4], 0, (acc, x) => acc + x);
  assert(result === 10, 'should fold left');
  console.log('✓ testFoldLeft');
}

function testFoldRight() {
  const foldable = Foldable.array<number>();
  const result = foldable.foldRight([1, 2, 3, 4], 0, (x, acc) => x + acc);
  assert(result === 10, 'should fold right');
  console.log('✓ testFoldRight');
}

function testFoldMap() {
  const foldable = Foldable.array<number>();
  const result = foldable.foldMap([1, 2, 3], x => x * 2, (a, b) => a + b, 0);
  assert(result === 12, 'should fold map');
  console.log('✓ testFoldMap');
}

function testLength() {
  const foldable = Foldable.array<string>();
  assert(foldable.length(['a', 'b', 'c']) === 3, 'should calculate length');
  assert(foldable.length([]) === 0, 'should handle empty array');
  console.log('✓ testLength');
}

function testToArray() {
  const foldable = Foldable.array<number>();
  const result = foldable.toArray([1, 2, 3]);
  assert(JSON.stringify(result) === '[1,2,3]', 'should convert to array');
  console.log('✓ testToArray');
}

console.log('Running Foldable tests...\n');
testFoldLeft();
testFoldRight();
testFoldMap();
testLength();
testToArray();
console.log('\n✓ All tests passed');
