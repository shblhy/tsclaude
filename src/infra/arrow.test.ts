/**
 * Arrow 测试
 *
 * 运行: npx tsx src/infra/arrow.test.ts
 */

import { Arrow } from './arrow.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testArr() {
  const arrow = Arrow.function<number, number>();
  const fn = arrow.arr((x: number) => x * 2);
  assert(fn(5) === 10, 'should lift function');
  console.log('✓ testArr');
}

function testCompose() {
  const arrow = Arrow.function<number, number>();
  const double = (x: number) => x * 2;
  const addOne = (x: number) => x + 1;
  const composed = arrow.compose(double, addOne);
  assert(composed(5) === 11, 'should compose arrows');
  console.log('✓ testCompose');
}

function testFirst() {
  const arrow = Arrow.function<number, number>();
  const double = (x: number) => x * 2;
  const result = arrow.first(double);
  assert(result([5, 'test'])[0] === 10, 'should apply to first element');
  assert(result([5, 'test'])[1] === 'test', 'should keep second element');
  console.log('✓ testFirst');
}

function testSecond() {
  const arrow = Arrow.function<number, number>();
  const double = (x: number) => x * 2;
  const result = arrow.second(double);
  assert(result(['test', 5])[0] === 'test', 'should keep first element');
  assert(result(['test', 5])[1] === 10, 'should apply to second element');
  console.log('✓ testSecond');
}

console.log('Running Arrow tests...\n');
testArr();
testCompose();
testFirst();
testSecond();
console.log('\n✓ All tests passed');
