import { ReadWriteLock } from './read_write_lock';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    throw e;
  }
}

async function main() {
  await test('should allow multiple readers', async () => {
    const lock = new ReadWriteLock();
    const results: number[] = [];

    const r1 = lock.readLock(async () => {
      results.push(1);
      await new Promise(r => setTimeout(r, 10));
      results.push(2);
    });

    const r2 = lock.readLock(async () => {
      results.push(3);
      await new Promise(r => setTimeout(r, 10));
      results.push(4);
    });

    await Promise.all([r1, r2]);

    if (results.length !== 4) throw new Error('should have 4 results');
  });

  await test('should block writer when readers active', async () => {
    const lock = new ReadWriteLock();
    let writerStarted = false;

    const reader = lock.readLock(async () => {
      await new Promise(r => setTimeout(r, 20));
    });

    const writer = lock.writeLock(async () => {
      writerStarted = true;
    });

    await new Promise(r => setTimeout(r, 10));
    if (writerStarted) throw new Error('writer should be blocked');

    await reader;
    await writer;
    if (!writerStarted) throw new Error('writer should have started');
  });

  await test('should block readers when writer active', async () => {
    const lock = new ReadWriteLock();
    let readerStarted = false;

    const writer = lock.writeLock(async () => {
      await new Promise(r => setTimeout(r, 20));
    });

    const reader = lock.readLock(async () => {
      readerStarted = true;
    });

    await new Promise(r => setTimeout(r, 10));
    if (readerStarted) throw new Error('reader should be blocked');

    await writer;
    await reader;
    if (!readerStarted) throw new Error('reader should have started');
  });

  await test('should allow only one writer', async () => {
    const lock = new ReadWriteLock();
    let activeWriters = 0;
    let maxWriters = 0;

    const w1 = lock.writeLock(async () => {
      activeWriters++;
      maxWriters = Math.max(maxWriters, activeWriters);
      await new Promise(r => setTimeout(r, 10));
      activeWriters--;
    });

    const w2 = lock.writeLock(async () => {
      activeWriters++;
      maxWriters = Math.max(maxWriters, activeWriters);
      await new Promise(r => setTimeout(r, 10));
      activeWriters--;
    });

    await Promise.all([w1, w2]);

    if (maxWriters !== 1) throw new Error('should have max 1 writer');
  });

  await test('should return value from locked function', async () => {
    const lock = new ReadWriteLock();

    const result = await lock.readLock(async () => {
      return 42;
    });

    if (result !== 42) throw new Error('should return 42');
  });

  await test('should handle errors in locked function', async () => {
    const lock = new ReadWriteLock();
    let caught = false;

    try {
      await lock.writeLock(async () => {
        throw new Error('test error');
      });
    } catch (err) {
      caught = true;
      if (!(err instanceof Error)) throw new Error('should be Error');
      if (err.message !== 'test error') throw new Error('wrong error message');
    }

    if (!caught) throw new Error('should catch error');

    await lock.readLock(async () => {
      return 'ok';
    });
  });

  console.log('✅ All tests passed');
}

main();
