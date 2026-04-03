import { Future } from './future.js';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

async function runTests() {
  await test('should start in pending state', () => {
    const future = new Future<number>();
    assert(future.isPending(), 'Should be pending');
    assert(!future.isResolved(), 'Should not be resolved');
    assert(!future.isRejected(), 'Should not be rejected');
  });

  await test('should resolve with value', async () => {
    const future = new Future<number>();
    future.resolve(42);

    const value = await future.get();
    assert(value === 42, 'Should be 42');
    assert(future.isResolved(), 'Should be resolved');
  });

  await test('should reject with error', async () => {
    const future = new Future<number>();
    const error = new Error('test error');
    future.reject(error);

    try {
      await future.get();
      throw new Error('Should have thrown');
    } catch (e: any) {
      assert(e.message === 'test error', 'Should have error message');
    }
    assert(future.isRejected(), 'Should be rejected');
  });

  await test('should not resolve twice', async () => {
    const future = new Future<number>();
    future.resolve(42);
    future.resolve(100);

    const value = await future.get();
    assert(value === 42, 'Should be 42');
  });

  await test('should not reject after resolve', async () => {
    const future = new Future<number>();
    future.resolve(42);
    future.reject(new Error('should not reject'));

    const value = await future.get();
    assert(value === 42, 'Should be 42');
  });

  await test('should not resolve after reject', async () => {
    const future = new Future<number>();
    const error = new Error('test error');
    future.reject(error);
    future.resolve(42);

    try {
      await future.get();
      throw new Error('Should have thrown');
    } catch (e: any) {
      assert(e.message === 'test error', 'Should have error message');
    }
  });

  console.log('✅ All tests passed');
}

runTests();
