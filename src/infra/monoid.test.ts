/**
 * Monoid 测试
 *
 * 运行: npx tsx src/infra/monoid.test.ts
 */

import { Monoid } from './monoid.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testStringMonoid() {
  const stringMonoid = Monoid.string();
  assert(stringMonoid.empty() === '', 'should have empty string as identity');
  assert(stringMonoid.concat('hello', stringMonoid.empty()) === 'hello', 'should satisfy identity law');
  assert(stringMonoid.concat(stringMonoid.empty(), 'world') === 'world', 'should satisfy identity law');
  console.log('✓ testStringMonoid');
}

function testSumMonoid() {
  const sumMonoid = Monoid.sum();
  assert(sumMonoid.empty() === 0, 'should have 0 as identity');
  assert(sumMonoid.concat(5, sumMonoid.empty()) === 5, 'should satisfy identity law');
  assert(sumMonoid.concat(sumMonoid.empty(), 3) === 3, 'should satisfy identity law');
  console.log('✓ testSumMonoid');
}

function testProductMonoid() {
  const productMonoid = Monoid.product();
  assert(productMonoid.empty() === 1, 'should have 1 as identity');
  assert(productMonoid.concat(5, productMonoid.empty()) === 5, 'should satisfy identity law');
  console.log('✓ testProductMonoid');
}

function testArrayMonoid() {
  const arrayMonoid = Monoid.array<number>();
  assert(JSON.stringify(arrayMonoid.empty()) === '[]', 'should have empty array as identity');
  assert(JSON.stringify(arrayMonoid.concat([1, 2], arrayMonoid.empty())) === '[1,2]', 'should satisfy identity law');
  console.log('✓ testArrayMonoid');
}

function testConcatAll() {
  const sumMonoid = Monoid.sum();
  assert(sumMonoid.concatAll([1, 2, 3, 4]) === 10, 'should concat all values');
  assert(sumMonoid.concatAll([]) === 0, 'should return identity for empty array');
  console.log('✓ testConcatAll');
}

console.log('Running Monoid tests...\n');
testStringMonoid();
testSumMonoid();
testProductMonoid();
testArrayMonoid();
testConcatAll();
console.log('\n✓ All tests passed');
