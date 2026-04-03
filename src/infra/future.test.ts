/**
 * Future 测试
 *
 * 运行: npx tsx src/infra/future.test.ts
 */

import { Future } from './future.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function testResolve() {
  const future = new Future<number>();
  assert(future.isPending() === true, 'should start as pending');

  future.resolve(42);
  const result = await future.get();

  assert(result === 42, 'should resolve with value');
  assert(future.isResolved() === true, 'should be resolved');
  assert(future.isPending() === false, 'should not be pending');
  console.log('✓ testResolve');
}

async function testReject() {
  const future = new Future<number>();
  assert(future.isPending() === true, 'should start as pending');

  future.reject(new Error('test error'));

  let caught = false;
  try {
    await future.get();
  } catch (e) {
    caught = true;
    assert((e as Error).message === 'test error', 'should have error message');
  }

  assert(caught === true, 'should reject');
  assert(future.isRejected() === true, 'should be rejected');
  assert(future.isPending() === false, 'should not be pending');
  console.log('✓ testReject');
}

async function testGet() {
  const future = new Future<string>();

  setTimeout(() => future.resolve('done'), 10);

  const result = await future.get();
  assert(result === 'done', 'should get resolved value');
  console.log('✓ testGet');
}

async function testMultipleResolve() {
  const future = new Future<number>();

  future.resolve(42);
  future.resolve(100); // Should be ignored

  const result = await future.get();
  assert(result === 42, 'should only resolve once');
  console.log('✓ testMultipleResolve');
}

async function testMultipleReject() {
  const future = new Future<number>();

  future.reject(new Error('first'));
  future.reject(new Error('second')); // Should be ignored

  let errorMessage = '';
  try {
    await future.get();
  } catch (e) {
    errorMessage = (e as Error).message;
  }

  assert(errorMessage === 'first', 'should only reject once');
  console.log('✓ testMultipleReject');
}

async function testStateTransitions() {
  const future = new Future<number>();

  assert(future.isPending() === true, 'should start pending');
  assert(future.isResolved() === false, 'should not be resolved');
  assert(future.isRejected() === false, 'should not be rejected');

  future.resolve(42);
  await future.get();

  assert(future.isPending() === false, 'should not be pending after resolve');
  assert(future.isResolved() === true, 'should be resolved');
  assert(future.isRejected() === false, 'should not be rejected');
  console.log('✓ testStateTransitions');
}

(async () => {
  await testResolve();
  await testReject();
  await testGet();
  await testMultipleResolve();
  await testMultipleReject();
  await testStateTransitions();

  console.log('✅ All tests passed');
})();
