/**
 * Category 测试
 *
 * 运行: npx tsx src/infra/category.test.ts
 */

import { Category } from './category.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testId() {
  const cat = Category.function<number>();
  const id = cat.id();
  assert(id(5) === 5, 'should return identity');
  assert(id(42) === 42, 'should return identity');
  console.log('✓ testId');
}

function testCompose() {
  const cat = Category.function<number>();
  const double = (x: number) => x * 2;
  const addOne = (x: number) => x + 1;
  const composed = cat.compose(double, addOne);
  assert(composed(5) === 11, 'should compose functions');
  console.log('✓ testCompose');
}

function testLeftIdentity() {
  const cat = Category.function<number>();
  const double = (x: number) => x * 2;
  const composed = cat.compose(cat.id(), double);
  assert(composed(5) === 10, 'should satisfy left identity');
  console.log('✓ testLeftIdentity');
}

function testRightIdentity() {
  const cat = Category.function<number>();
  const double = (x: number) => x * 2;
  const composed = cat.compose(double, cat.id());
  assert(composed(5) === 10, 'should satisfy right identity');
  console.log('✓ testRightIdentity');
}

console.log('Running Category tests...\n');
testId();
testCompose();
testLeftIdentity();
testRightIdentity();
console.log('\n✓ All tests passed');
