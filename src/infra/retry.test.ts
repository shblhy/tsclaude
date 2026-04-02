/**
 * Retry 测试
 *
 * 运行: npx tsx src/infra/retry.test.ts
 */

import { retry } from './retry.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testSuccessFirstTry() {
  let attempts = 0;
  const fn = async () => {
    attempts++;
    return 'success';
  };

  const result = await retry(fn, { maxAttempts: 3, delayMs: 10 });
  assert(result === 'success', 'should return result');
  assert(attempts === 1, 'should succeed on first try');

  console.log('✓ testSuccessFirstTry');
}

async function testRetryOnFailure() {
  let attempts = 0;
  const fn = async () => {
    attempts++;
    if (attempts < 3) {
      throw new Error('fail');
    }
    return 'success';
  };

  const result = await retry(fn, { maxAttempts: 3, delayMs: 10 });
  assert(result === 'success', 'should return result after retries');
  assert(attempts === 3, 'should retry until success');

  console.log('✓ testRetryOnFailure');
}

async function testMaxAttemptsExceeded() {
  let attempts = 0;
  const fn = async () => {
    attempts++;
    throw new Error('always fail');
  };

  let threw = false;
  try {
    await retry(fn, { maxAttempts: 3, delayMs: 10 });
  } catch (e) {
    threw = true;
  }

  assert(threw === true, 'should throw after max attempts');
  assert(attempts === 3, 'should try max attempts');

  console.log('✓ testMaxAttemptsExceeded');
}

async function testOnRetryCallback() {
  let retryCount = 0;
  let attempts = 0;
  const fn = async () => {
    attempts++;
    if (attempts < 3) {
      throw new Error('fail');
    }
    return 'success';
  };

  await retry(fn, {
    maxAttempts: 3,
    delayMs: 10,
    onRetry: () => { retryCount++; },
  });

  assert(retryCount === 2, 'should call onRetry for each retry');

  console.log('✓ testOnRetryCallback');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testSuccessFirstTry();
    await testRetryOnFailure();
    await testMaxAttemptsExceeded();
    await testOnRetryCallback();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
