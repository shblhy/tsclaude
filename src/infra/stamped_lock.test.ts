import { StampedLock } from './stamped_lock';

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
  await test('should acquire and release read lock', async () => {
    const lock = new StampedLock();

    const stamp = await lock.readLock();
    lock.unlockRead(stamp);
  });

  await test('should acquire and release write lock', async () => {
    const lock = new StampedLock();

    const stamp = await lock.writeLock();
    lock.unlockWrite(stamp);
  });

  await test('should allow multiple readers', async () => {
    const lock = new StampedLock();
    const results: number[] = [];

    const r1 = lock.readLock().then(s => { results.push(1); return s; });
    const r2 = lock.readLock().then(s => { results.push(2); return s; });

    const [s1, s2] = await Promise.all([r1, r2]);

    if (results.length !== 2) throw new Error('should have 2 readers');

    lock.unlockRead(s1);
    lock.unlockRead(s2);
  });

  await test('should block writer when readers active', async () => {
    const lock = new StampedLock();
    let writerStarted = false;

    const rs = await lock.readLock();

    const writer = lock.writeLock().then(s => {
      writerStarted = true;
      return s;
    });

    await new Promise(r => setTimeout(r, 10));
    if (writerStarted) throw new Error('writer should be blocked');

    lock.unlockRead(rs);
    const ws = await writer;
    if (!writerStarted) throw new Error('writer should have started');

    lock.unlockWrite(ws);
  });

  await test('should try optimistic read', async () => {
    const lock = new StampedLock();

    const stamp = lock.tryOptimisticRead();
    if (stamp === 0) throw new Error('should get optimistic stamp');

    const valid = lock.validate(stamp);
    if (!valid) throw new Error('stamp should be valid');
  });

  await test('should invalidate optimistic read on write', async () => {
    const lock = new StampedLock();

    const optStamp = lock.tryOptimisticRead();

    const writeStamp = await lock.writeLock();
    lock.unlockWrite(writeStamp);

    const valid = lock.validate(optStamp);
    if (valid) throw new Error('stamp should be invalid after write');
  });

  await test('should convert read to write lock', async () => {
    const lock = new StampedLock();

    const readStamp = await lock.readLock();

    const writeStamp = await lock.tryConvertToWriteLock(readStamp);
    if (writeStamp === 0) throw new Error('should convert to write lock');

    lock.unlockWrite(writeStamp);
  });

  await test('should fail to convert when other readers exist', async () => {
    const lock = new StampedLock();

    const rs1 = await lock.readLock();
    const rs2 = await lock.readLock();

    const ws = await lock.tryConvertToWriteLock(rs1);
    if (ws !== 0) throw new Error('should not convert with other readers');

    lock.unlockRead(rs1);
    lock.unlockRead(rs2);
  });

  await test('should handle multiple lock cycles', async () => {
    const lock = new StampedLock();

    for (let i = 0; i < 3; i++) {
      const rs = await lock.readLock();
      lock.unlockRead(rs);

      const ws = await lock.writeLock();
      lock.unlockWrite(ws);
    }
  });

  console.log('✅ All tests passed');
}

main();
