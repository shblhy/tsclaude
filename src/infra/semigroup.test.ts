/**
 * Semigroup 测试
 *
 * 运行: npx tsx src/infra/semigroup.test.ts
 */

import { Semigroup } from './semigroup.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testStringCombine() {
  const stringSemigroup = Semigroup.string();
  assert(stringSemigroup.concat('hello', ' world') === 'hello world', 'should combine strings');
  console.log('✓ testStringCombine');
}

function testSumCombine() {
  const sumSemigroup = Semigroup.sum();
  assert(sumSemigroup.concat(5, 3) === 8, 'should combine numbers by addition');
  console.log('✓ testSumCombine');
}

function testProductCombine() {
  const productSemigroup = Semigroup.product();
  assert(productSemigroup.concat(5, 3) === 15, 'should combine numbers by multiplication');
  console.log('✓ testProductCombine');
}

function testArrayCombine() {
  const arraySemigroup = Semigroup.array<number>();
  const result = arraySemigroup.concat([1, 2], [3, 4]);
  assert(JSON.stringify(result) === JSON.stringify([1, 2, 3, 4]), 'should combine arrays');
  console.log('✓ testArrayCombine');
}

function testCustomCombine() {
  const maxSemigroup = Semigroup.create<number>((a, b) => Math.max(a, b));
  assert(maxSemigroup.concat(5, 3) === 5, 'should use custom combine function');
  assert(maxSemigroup.concat(2, 7) === 7, 'should use custom combine function');
  console.log('✓ testCustomCombine');
}

console.log('Running Semigroup tests...\n');
testStringCombine();
testSumCombine();
testProductCombine();
testArrayCombine();
testCustomCombine();
console.log('\n✓ All tests passed');
