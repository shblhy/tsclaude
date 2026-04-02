/**
 * Semaphore 测试
 *
 * 运行: npx tsx src/infra/semaphore.test.ts
 */

import { Semaphore } from './semaphore.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicAcquireRelease() {
  const sem = new Semaphore(2);

  await sem.acquire();
  await sem.acquire();

  assert(sem.available() === 0, 'should have no permits available');

  sem.release();
  assert(sem.available() === 1, 'should have one permit available');

  console.log('✓ testBasicAcquireRelease');
}

async function testWaitForPermit() {
  const sem = new Semaphore(1);

  await sem.acquire();

  let acquired = false;
  const promise = sem.acquire().then(() => { acquired = true; });

  await new Promise(r => setTimeout(r, 10));
  assert(acquired === false, 'should wait for permit');

  sem.release();
  await promise;
  assert(acquired === true, 'should acquire after release');

  console.log('✓ testWaitForPermit');
}

async function testConcurrentAccess() {
  const sem = new Semaphore(2);
  let running = 0;
  let maxRunning = 0;

  const task = async (id: number) => {
    await sem.acquire();
    running++;
    maxRunning = Math.max(maxRunning, running);
    await new Promise(r => setTimeout(r, 20));
    running--;
    sem.release();
  };

  await Promise.all([task(1), task(2), task(3), task(4)]);

  assert(maxRunning === 2, 'should limit concurrent access to 2');

  console.log('✓ testConcurrentAccess');
}

async function testTryAcquire() {
  const sem = new Semaphore(1);

  const result1 = sem.tryAcquire();
  assert(result1 === true, 'should acquire when available');

  const result2 = sem.tryAcquire();
  assert(result2 === false, 'should fail when no permits');

  sem.release();
  const result3 = sem.tryAcquire();
  assert(result3 === true, 'should acquire after release');

  console.log('✓ testTryAcquire');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicAcquireRelease();
    await testWaitForPermit();
    await testConcurrentAccess();
    await testTryAcquire();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
