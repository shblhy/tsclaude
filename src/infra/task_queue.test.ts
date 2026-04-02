/**
 * TaskQueue 测试
 *
 * 运行: npx tsx src/infra/task_queue.test.ts
 */

import { TaskQueue } from './task_queue.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicExecution() {
  const queue = new TaskQueue({ concurrency: 1 });
  const results: number[] = [];

  queue.add(async () => { results.push(1); });
  queue.add(async () => { results.push(2); });
  queue.add(async () => { results.push(3); });

  await queue.drain();

  assert(results.length === 3, 'should execute all tasks');
  assert(results[0] === 1 && results[2] === 3, 'should execute in order');

  console.log('✓ testBasicExecution');
}

async function testConcurrency() {
  const queue = new TaskQueue({ concurrency: 2 });
  let running = 0;
  let maxRunning = 0;

  const task = async () => {
    running++;
    maxRunning = Math.max(maxRunning, running);
    await new Promise(r => setTimeout(r, 20));
    running--;
  };

  queue.add(task);
  queue.add(task);
  queue.add(task);
  queue.add(task);

  await queue.drain();

  assert(maxRunning === 2, 'should limit concurrency to 2');

  console.log('✓ testConcurrency');
}

async function testReturnValues() {
  const queue = new TaskQueue({ concurrency: 1 });

  const promise1 = queue.add(async () => 42);
  const promise2 = queue.add(async () => 'hello');

  const result1 = await promise1;
  const result2 = await promise2;

  assert(result1 === 42, 'should return first result');
  assert(result2 === 'hello', 'should return second result');

  console.log('✓ testReturnValues');
}

async function testErrorHandling() {
  const queue = new TaskQueue({ concurrency: 1 });

  const promise = queue.add(async () => {
    throw new Error('task failed');
  });

  let threw = false;
  try {
    await promise;
  } catch (e: any) {
    threw = true;
    assert(e.message === 'task failed', 'should propagate error');
  }

  assert(threw === true, 'should throw error');

  console.log('✓ testErrorHandling');
}

async function testPause() {
  const queue = new TaskQueue({ concurrency: 1 });
  const results: number[] = [];

  queue.add(async () => { results.push(1); });
  queue.pause();
  queue.add(async () => { results.push(2); });

  await new Promise(r => setTimeout(r, 20));
  assert(results.length === 1, 'should pause execution');

  queue.resume();
  await queue.drain();
  assert(results.length === 2, 'should resume execution');

  console.log('✓ testPause');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicExecution();
    await testConcurrency();
    await testReturnValues();
    await testErrorHandling();
    await testPause();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
