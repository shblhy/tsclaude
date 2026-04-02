/**
 * Lazy 测试
 *
 * 运行: npx tsx src/infra/lazy.test.ts
 */

import { lazy } from './lazy.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testLazyEvaluation() {
  let callCount = 0;
  const getValue = lazy(() => {
    callCount++;
    return 42;
  });

  assert(callCount === 0, 'should not call factory immediately');

  const value1 = getValue();
  assert(value1 === 42, 'should return correct value');
  assert(callCount === 1, 'should call factory once');

  const value2 = getValue();
  assert(value2 === 42, 'should return same value');
  assert(callCount === 1, 'should not call factory again');

  console.log('✓ testLazyEvaluation');
}

function testLazyWithObject() {
  let callCount = 0;
  const getConfig = lazy(() => {
    callCount++;
    return { name: 'test', value: 100 };
  });

  assert(callCount === 0, 'should not call factory immediately');

  const config1 = getConfig();
  assert(config1.name === 'test', 'should return correct object');
  assert(callCount === 1, 'should call factory once');

  const config2 = getConfig();
  assert(config1 === config2, 'should return same object reference');
  assert(callCount === 1, 'should not call factory again');

  console.log('✓ testLazyWithObject');
}

function testLazyWithExpensiveComputation() {
  let computed = false;
  const getExpensive = lazy(() => {
    computed = true;
    let sum = 0;
    for (let i = 0; i < 1000; i++) {
      sum += i;
    }
    return sum;
  });

  assert(computed === false, 'should not compute immediately');

  const result = getExpensive();
  assert(computed === true, 'should compute on first access');
  assert(result === 499500, 'should return correct result');

  console.log('✓ testLazyWithExpensiveComputation');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testLazyEvaluation();
    testLazyWithObject();
    testLazyWithExpensiveComputation();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
