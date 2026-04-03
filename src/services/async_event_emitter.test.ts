import { AsyncEventEmitter } from './async_event_emitter';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(msg);
}

async function main() {
  await test('should emit and await async listeners', async () => {
    const emitter = new AsyncEventEmitter<{ test: [string] }>();
    let result = '';

    emitter.on('test', async (msg) => {
      await new Promise(r => setTimeout(r, 10));
      result = msg;
    });

    await emitter.emit('test', 'hello');
    assert(result === 'hello', 'Should have received message');
  });

  await test('should handle multiple async listeners', async () => {
    const emitter = new AsyncEventEmitter<{ test: [] }>();
    const results: number[] = [];

    emitter.on('test', async () => {
      await new Promise(r => setTimeout(r, 20));
      results.push(1);
    });

    emitter.on('test', async () => {
      await new Promise(r => setTimeout(r, 10));
      results.push(2);
    });

    await emitter.emit('test');
    assert(results.length === 2, 'Should have 2 results');
    assert(results.includes(1) && results.includes(2), 'Should have both results');
  });

  await test('should support once for async listeners', async () => {
    const emitter = new AsyncEventEmitter<{ test: [number] }>();
    let count = 0;

    emitter.once('test', async (n) => {
      count += n;
    });

    await emitter.emit('test', 1);
    await emitter.emit('test', 1);
    assert(count === 1, 'Should only fire once');
  });

  await test('should remove listeners', async () => {
    const emitter = new AsyncEventEmitter<{ test: [] }>();
    let called = false;

    const listener = async () => { called = true; };
    emitter.on('test', listener);
    emitter.off('test', listener);

    await emitter.emit('test');
    assert(!called, 'Should not be called after removal');
  });

  await test('should handle errors in listeners', async () => {
    const emitter = new AsyncEventEmitter<{ test: [] }>();
    const results: string[] = [];

    emitter.on('test', async () => {
      throw new Error('fail');
    });

    emitter.on('test', async () => {
      results.push('ok');
    });

    await emitter.emit('test');
    assert(results.includes('ok'), 'Should continue after error');
  });

  console.log('✅ All tests passed');
}

main();
