/**
 * Scheduler 测试
 *
 * 运行: npx tsx src/infra/scheduler.test.ts
 */

import { Scheduler } from './scheduler.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testScheduleOnce() {
  const scheduler = new Scheduler();
  let executed = false;

  scheduler.schedule('task1', async () => {
    executed = true;
  }, { delayMs: 20 });

  assert(executed === false, 'should not execute immediately');

  await new Promise(r => setTimeout(r, 30));
  assert(executed === true, 'should execute after delay');

  scheduler.stop();
  console.log('✓ testScheduleOnce');
}

async function testScheduleInterval() {
  const scheduler = new Scheduler();
  let count = 0;

  scheduler.schedule('task1', async () => {
    count++;
  }, { intervalMs: 20 });

  await new Promise(r => setTimeout(r, 65));

  assert(count >= 3, 'should execute multiple times');

  scheduler.stop();
  console.log('✓ testScheduleInterval');
}

async function testCancel() {
  const scheduler = new Scheduler();
  let executed = false;

  scheduler.schedule('task1', async () => {
    executed = true;
  }, { delayMs: 50 });

  scheduler.cancel('task1');

  await new Promise(r => setTimeout(r, 60));
  assert(executed === false, 'should not execute after cancel');

  scheduler.stop();
  console.log('✓ testCancel');
}

async function testReschedule() {
  const scheduler = new Scheduler();
  let count = 0;

  scheduler.schedule('task1', async () => {
    count++;
  }, { delayMs: 20 });

  scheduler.schedule('task1', async () => {
    count += 10;
  }, { delayMs: 20 });

  await new Promise(r => setTimeout(r, 30));

  assert(count === 10, 'should replace previous task');

  scheduler.stop();
  console.log('✓ testReschedule');
}

async function testStop() {
  const scheduler = new Scheduler();
  let count = 0;

  scheduler.schedule('task1', async () => {
    count++;
  }, { intervalMs: 20 });

  await new Promise(r => setTimeout(r, 35));
  scheduler.stop();

  const countBeforeStop = count;
  await new Promise(r => setTimeout(r, 40));

  assert(count === countBeforeStop, 'should stop all tasks');

  console.log('✓ testStop');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testScheduleOnce();
    await testScheduleInterval();
    await testCancel();
    await testReschedule();
    await testStop();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
