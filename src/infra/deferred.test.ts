/**
 * Deferred 测试
 *
 * 运行: npx tsx src/infra/deferred.test.ts
 */

import { Deferred } from './deferred.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testResolve() {
  const deferred = new Deferred<number>();

  setTimeout(() => deferred.resolve(42), 10);

  const result = await deferred.promise;
  assert(result === 42, 'should resolve with value');

  console.log('✓ testResolve');
}

async function testReject() {
  const deferred = new Deferred<number>();

  setTimeout(() => deferred.reject(new Error('fail')), 10);

  let threw = false;
  try {
    await deferred.promise;
  } catch (e: any) {
    threw = true;
    assert(e.message === 'fail', 'should reject with error');
  }

  assert(threw === true, 'should throw error');

  console.log('✓ testReject');
}

async function testMultipleAwaits() {
  const deferred = new Deferred<string>();

  const promise1 = deferred.promise;
  const promise2 = deferred.promise;

  deferred.resolve('success');

  const result1 = await promise1;
  const result2 = await promise2;

  assert(result1 === 'success', 'should resolve first await');
  assert(result2 === 'success', 'should resolve second await');

  console.log('✓ testMultipleAwaits');
}

async function testResolveBeforeAwait() {
  const deferred = new Deferred<number>();

  deferred.resolve(100);

  const result = await deferred.promise;
  assert(result === 100, 'should resolve even if resolved before await');

  console.log('✓ testResolveBeforeAwait');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testResolve();
    await testReject();
    await testMultipleAwaits();
    await testResolveBeforeAwait();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
