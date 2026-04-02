/**
 * Task 测试
 *
 * 运行: npx tsx src/infra/task.test.ts
 */

import { Task } from './task.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function testOf() {
  const task = Task.of(42);
  const result = await task.run();
  assert(result === 42, 'should create resolved task');
  console.log('✓ testOf');
}

async function testRejected() {
  const task = Task.rejected<number>(new Error('test error'));
  let caught = false;
  try {
    await task.run();
  } catch (e) {
    caught = true;
    assert((e as Error).message === 'test error', 'should have error message');
  }
  assert(caught === true, 'should reject');
  console.log('✓ testRejected');
}

async function testRun() {
  let executed = false;
  const task = new Task(async () => {
    executed = true;
    return 'done';
  });
  assert(executed === false, 'should not execute before run');
  const result = await task.run();
  assert(executed === true, 'should execute on run');
  assert(result === 'done', 'should return result');
  console.log('✓ testRun');
}

async function testMap() {
  const task = Task.of(10);
  const mapped = task.map(x => x * 2);
  const result = await mapped.run();
  assert(result === 20, 'should transform value');
  console.log('✓ testMap');
}

async function testMapAsync() {
  const task = Task.of(10);
  const mapped = task.map(async x => x * 2);
  const result = await mapped.run();
  assert(result === 20, 'should transform with async function');
  console.log('✓ testMapAsync');
}

async function testFlatMap() {
  const task = Task.of(10);
  const result = task.flatMap(x => Task.of(x * 2));
  const value = await result.run();
  assert(value === 20, 'should chain tasks');
  console.log('✓ testFlatMap');
}

async function testFork() {
  const task = Task.of(42);
  let resolved = false;
  let value = 0;

  await new Promise<void>(resolve => {
    task.fork(
      () => {},
      v => {
        resolved = true;
        value = v;
        resolve();
      }
    );
  });

  assert(resolved === true, 'should call onResolve');
  assert(value === 42, 'should pass value to onResolve');
  console.log('✓ testFork');
}

async function testForkError() {
  const task = Task.rejected<number>(new Error('test'));
  let rejected = false;
  let error: Error | null = null;

  await new Promise<void>(resolve => {
    task.fork(
      e => {
        rejected = true;
        error = e;
        resolve();
      },
      () => {}
    );
  });

  assert(rejected === true, 'should call onReject');
  assert(error?.message === 'test', 'should pass error to onReject');
  console.log('✓ testForkError');
}

(async () => {
  await testOf();
  await testRejected();
  await testRun();
  await testMap();
  await testMapAsync();
  await testFlatMap();
  await testFork();
  await testForkError();

  console.log('✅ All tests passed');
})();
