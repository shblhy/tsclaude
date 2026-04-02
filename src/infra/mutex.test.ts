/**
 * Mutex 测试
 *
 * 运行: npx tsx src/infra/mutex.test.ts
 */

import { Mutex } from './mutex.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicLockUnlock() {
  const mutex = new Mutex();

  await mutex.lock();
  assert(mutex.isLocked() === true, 'should be locked');

  mutex.unlock();
  assert(mutex.isLocked() === false, 'should be unlocked');

  console.log('✓ testBasicLockUnlock');
}

async function testExclusiveAccess() {
  const mutex = new Mutex();
  let counter = 0;
  let maxConcurrent = 0;
  let currentConcurrent = 0;

  const task = async () => {
    await mutex.lock();
    currentConcurrent++;
    maxConcurrent = Math.max(maxConcurrent, currentConcurrent);

    const value = counter;
    await new Promise(r => setTimeout(r, 10));
    counter = value + 1;

    currentConcurrent--;
    mutex.unlock();
  };

  await Promise.all([task(), task(), task(), task()]);

  assert(counter === 4, 'should increment correctly');
  assert(maxConcurrent === 1, 'should allow only one at a time');

  console.log('✓ testExclusiveAccess');
}

async function testRunExclusive() {
  const mutex = new Mutex();
  let counter = 0;

  const task = async () => {
    return mutex.runExclusive(async () => {
      const value = counter;
      await new Promise(r => setTimeout(r, 10));
      counter = value + 1;
      return counter;
    });
  };

  const results = await Promise.all([task(), task(), task()]);

  assert(counter === 3, 'should increment correctly');
  assert(results.length === 3, 'should return all results');

  console.log('✓ testRunExclusive');
}

async function testTryLock() {
  const mutex = new Mutex();

  const result1 = mutex.tryLock();
  assert(result1 === true, 'should acquire lock');

  const result2 = mutex.tryLock();
  assert(result2 === false, 'should fail when locked');

  mutex.unlock();
  const result3 = mutex.tryLock();
  assert(result3 === true, 'should acquire after unlock');

  console.log('✓ testTryLock');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicLockUnlock();
    await testExclusiveAccess();
    await testRunExclusive();
    await testTryLock();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
