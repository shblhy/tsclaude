import { StreamBuffer } from './stream_buffer';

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
  await test('should buffer and flush data', async () => {
    const buffer = new StreamBuffer({ maxSize: 100 });
    const results: string[] = [];

    buffer.onFlush((data) => results.push(data));
    buffer.write('hello');
    buffer.write(' world');
    buffer.flush();

    assert(results.length === 1, 'Should have flushed once');
    assert(results[0] === 'hello world', 'Should have combined data');
  });

  await test('should auto-flush when full', async () => {
    const buffer = new StreamBuffer({ maxSize: 5 });
    const results: string[] = [];

    buffer.onFlush((data) => results.push(data));
    buffer.write('12345');

    assert(results.length === 1, 'Should have auto-flushed');
    assert(results[0] === '12345', 'Should have first chunk');

    buffer.write('67890');
    assert(results.length === 2, 'Should have flushed second chunk');
  });

  await test('should flush on interval', async () => {
    const buffer = new StreamBuffer({ maxSize: 100, flushInterval: 50 });
    const results: string[] = [];

    buffer.onFlush((data) => results.push(data));
    buffer.write('test');

    await new Promise(r => setTimeout(r, 70));
    assert(results.length === 1, 'Should have flushed on interval');
    buffer.close();
  });

  await test('should handle multiple flush listeners', async () => {
    const buffer = new StreamBuffer({ maxSize: 100 });
    const results1: string[] = [];
    const results2: string[] = [];

    buffer.onFlush((data) => results1.push(data));
    buffer.onFlush((data) => results2.push(data));
    buffer.write('test');
    buffer.flush();

    assert(results1.length === 1, 'First listener should receive');
    assert(results2.length === 1, 'Second listener should receive');
  });

  await test('should clear buffer after flush', async () => {
    const buffer = new StreamBuffer({ maxSize: 100 });
    const results: string[] = [];

    buffer.onFlush((data) => results.push(data));
    buffer.write('first');
    buffer.flush();
    buffer.write('second');
    buffer.flush();

    assert(results.length === 2, 'Should have two flushes');
    assert(results[0] === 'first', 'First flush');
    assert(results[1] === 'second', 'Second flush');
  });

  console.log('✅ All tests passed');
}

main();
