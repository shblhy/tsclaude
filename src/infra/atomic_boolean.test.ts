import { AtomicBoolean } from './atomic_boolean';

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
  await test('should initialize with value', () => {
    const atomic = new AtomicBoolean(true);
    if (!atomic.get()) throw new Error('value should be true');
  });

  await test('should default to false', () => {
    const atomic = new AtomicBoolean();
    if (atomic.get()) throw new Error('value should be false');
  });

  await test('should set value', () => {
    const atomic = new AtomicBoolean(false);
    atomic.set(true);
    if (!atomic.get()) throw new Error('value should be true');
  });

  await test('should get and set', () => {
    const atomic = new AtomicBoolean(true);
    const old = atomic.getAndSet(false);
    if (!old) throw new Error('old should be true');
    if (atomic.get()) throw new Error('value should be false');
  });

  await test('should compare and set', () => {
    const atomic = new AtomicBoolean(false);

    const success1 = atomic.compareAndSet(false, true);
    if (!success1) throw new Error('should succeed');
    if (!atomic.get()) throw new Error('value should be true');

    const success2 = atomic.compareAndSet(false, true);
    if (success2) throw new Error('should fail');
    if (!atomic.get()) throw new Error('value should still be true');
  });

  await test('should toggle value', () => {
    const atomic = new AtomicBoolean(false);

    atomic.toggle();
    if (!atomic.get()) throw new Error('value should be true');

    atomic.toggle();
    if (atomic.get()) throw new Error('value should be false');
  });

  await test('should get and toggle', () => {
    const atomic = new AtomicBoolean(true);

    const old1 = atomic.getAndToggle();
    if (!old1) throw new Error('old1 should be true');
    if (atomic.get()) throw new Error('value should be false');

    const old2 = atomic.getAndToggle();
    if (old2) throw new Error('old2 should be false');
    if (!atomic.get()) throw new Error('value should be true');
  });

  await test('should handle concurrent operations', async () => {
    const atomic = new AtomicBoolean(false);
    const results: boolean[] = [];

    const promises = [];
    for (let i = 0; i < 10; i++) {
      promises.push(
        Promise.resolve().then(() => {
          const success = atomic.compareAndSet(false, true);
          results.push(success);
        })
      );
    }

    await Promise.all(promises);

    const successCount = results.filter(r => r).length;
    if (successCount !== 1) throw new Error('only one should succeed');
    if (!atomic.get()) throw new Error('value should be true');
  });

  console.log('✅ All tests passed');
}

main();
