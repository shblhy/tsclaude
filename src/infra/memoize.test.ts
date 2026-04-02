/**
 * Memoize 测试
 *
 * 运行: npx tsx src/infra/memoize.test.ts
 */

import { memoize } from './memoize.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicMemoization() {
  let callCount = 0;
  const fn = memoize((x: number) => {
    callCount++;
    return x * 2;
  });

  assert(fn(5) === 10, 'should return correct value');
  assert(callCount === 1, 'should call function once');

  assert(fn(5) === 10, 'should return cached value');
  assert(callCount === 1, 'should not call function again');

  assert(fn(10) === 20, 'should compute new value');
  assert(callCount === 2, 'should call function for new argument');

  console.log('✓ testBasicMemoization');
}

function testMultipleArguments() {
  let callCount = 0;
  const fn = memoize((a: number, b: number) => {
    callCount++;
    return a + b;
  });

  assert(fn(1, 2) === 3, 'should return correct value');
  assert(callCount === 1, 'should call function once');

  assert(fn(1, 2) === 3, 'should return cached value');
  assert(callCount === 1, 'should not call function again');

  assert(fn(2, 3) === 5, 'should compute new value');
  assert(callCount === 2, 'should call function for new arguments');

  console.log('✓ testMultipleArguments');
}

function testObjectArguments() {
  let callCount = 0;
  const fn = memoize((obj: { x: number }) => {
    callCount++;
    return obj.x * 2;
  });

  const obj1 = { x: 5 };
  const obj2 = { x: 10 };

  assert(fn(obj1) === 10, 'should return correct value');
  assert(callCount === 1, 'should call function once');

  assert(fn(obj1) === 10, 'should return cached value for same args');
  assert(callCount === 1, 'should not call function again');

  assert(fn(obj2) === 20, 'should compute for different args');
  assert(callCount === 2, 'should call function for different object');

  console.log('✓ testObjectArguments');
}

function testClear() {
  let callCount = 0;
  const fn = memoize((x: number) => {
    callCount++;
    return x * 2;
  });

  fn(5);
  assert(callCount === 1, 'should call function once');

  fn.clear();
  fn(5);
  assert(callCount === 2, 'should call function again after clear');

  console.log('✓ testClear');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBasicMemoization();
    testMultipleArguments();
    testObjectArguments();
    testClear();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
