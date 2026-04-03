import { AtomicInteger } from './atomic_integer';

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
    const atomic = new AtomicInteger(42);
    if (atomic.get() !== 42) throw new Error('value should be 42');
  });

  await test('should set value', () => {
    const atomic = new AtomicInteger(0);
    atomic.set(100);
    if (atomic.get() !== 100) throw new Error('value should be 100');
  });

  await test('should increment and get', () => {
    const atomic = new AtomicInteger(5);
    const result = atomic.incrementAndGet();
    if (result !== 6) throw new Error('result should be 6');
    if (atomic.get() !== 6) throw new Error('value should be 6');
  });

  await test('should decrement and get', () => {
    const atomic = new AtomicInteger(10);
    const result = atomic.decrementAndGet();
    if (result !== 9) throw new Error('result should be 9');
    if (atomic.get() !== 9) throw new Error('value should be 9');
  });

  await test('should get and increment', () => {
    const atomic = new AtomicInteger(3);
    const result = atomic.getAndIncrement();
    if (result !== 3) throw new Error('result should be 3');
    if (atomic.get() !== 4) throw new Error('value should be 4');
  });

  await test('should get and decrement', () => {
    const atomic = new AtomicInteger(7);
    const result = atomic.getAndDecrement();
    if (result !== 7) throw new Error('result should be 7');
    if (atomic.get() !== 6) throw new Error('value should be 6');
  });

  await test('should add and get', () => {
    const atomic = new AtomicInteger(10);
    const result = atomic.addAndGet(5);
    if (result !== 15) throw new Error('result should be 15');
    if (atomic.get() !== 15) throw new Error('value should be 15');
  });

  await test('should get and add', () => {
    const atomic = new AtomicInteger(20);
    const result = atomic.getAndAdd(10);
    if (result !== 20) throw new Error('result should be 20');
    if (atomic.get() !== 30) throw new Error('value should be 30');
  });

  await test('should compare and set', () => {
    const atomic = new AtomicInteger(100);

    const success1 = atomic.compareAndSet(100, 200);
    if (!success1) throw new Error('should succeed');
    if (atomic.get() !== 200) throw new Error('value should be 200');

    const success2 = atomic.compareAndSet(100, 300);
    if (success2) throw new Error('should fail');
    if (atomic.get() !== 200) throw new Error('value should still be 200');
  });

  await test('should get and set', () => {
    const atomic = new AtomicInteger(50);
    const old = atomic.getAndSet(75);
    if (old !== 50) throw new Error('old should be 50');
    if (atomic.get() !== 75) throw new Error('value should be 75');
  });

  await test('should handle concurrent increments', async () => {
    const atomic = new AtomicInteger(0);
    const promises = [];

    for (let i = 0; i < 100; i++) {
      promises.push(Promise.resolve().then(() => atomic.incrementAndGet()));
    }

    await Promise.all(promises);
    if (atomic.get() !== 100) throw new Error('value should be 100');
  });

  console.log('✅ All tests passed');
}

main();
