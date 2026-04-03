import { Task } from './task.js';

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
  await test('should create task with value', async () => {
    const task = Task.of(42);
    const result = await task.run();
    assert(result === 42, 'Should be 42');
  });

  await test('should create rejected task', async () => {
    const error = new Error('test error');
    const task = Task.rejected<number>(error);
    try {
      await task.run();
      throw new Error('Should have thrown');
    } catch (e: any) {
      assert(e.message === 'test error', 'Should have error message');
    }
  });

  await test('should map value', async () => {
    const task = Task.of(10);
    const mapped = task.map(x => x * 2);
    const result = await mapped.run();
    assert(result === 20, 'Should be 20');
  });

  await test('should map with async function', async () => {
    const task = Task.of(10);
    const mapped = task.map(async x => {
      await new Promise(resolve => setTimeout(resolve, 10));
      return x * 2;
    });
    const result = await mapped.run();
    assert(result === 20, 'Should be 20');
  });

  await test('should flatMap', async () => {
    const task = Task.of(5);
    const flatMapped = task.flatMap(x => Task.of(x * 3));
    const result = await flatMapped.run();
    assert(result === 15, 'Should be 15');
  });

  await test('should defer computation', async () => {
    let executed = false;
    const task = new Task(async () => {
      executed = true;
      return 42;
    });
    assert(!executed, 'Should not execute yet');
    await task.run();
    assert(executed, 'Should execute after run');
  });

  await test('should fork with callbacks', async () => {
    const task = Task.of(42);
    let result: number | null = null;

    await new Promise<void>(resolve => {
      task.fork(
        error => { throw error; },
        value => {
          result = value;
          resolve();
        }
      );
    });

    assert(result === 42, 'Should be 42');
  });

  await test('should fork with error', async () => {
    const error = new Error('test error');
    const task = Task.rejected<number>(error);
    let caughtError: Error | null = null;

    await new Promise<void>(resolve => {
      task.fork(
        err => {
          caughtError = err;
          resolve();
        },
        value => { throw new Error('Should not resolve'); }
      );
    });

    assert(caughtError?.message === 'test error', 'Should catch error');
  });

  console.log('✅ All tests passed');
}

runTests();
