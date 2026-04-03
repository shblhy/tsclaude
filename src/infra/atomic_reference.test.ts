import { AtomicReference } from './atomic_reference';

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
    const atomic = new AtomicReference<string>('hello');
    if (atomic.get() !== 'hello') throw new Error('value should be hello');
  });

  await test('should default to null', () => {
    const atomic = new AtomicReference<number>();
    if (atomic.get() !== null) throw new Error('value should be null');
  });

  await test('should set value', () => {
    const atomic = new AtomicReference<string>('a');
    atomic.set('b');
    if (atomic.get() !== 'b') throw new Error('value should be b');
  });

  await test('should get and set', () => {
    const atomic = new AtomicReference<number>(10);
    const old = atomic.getAndSet(20);
    if (old !== 10) throw new Error('old should be 10');
    if (atomic.get() !== 20) throw new Error('value should be 20');
  });

  await test('should compare and set', () => {
    const atomic = new AtomicReference<string>('foo');

    const success1 = atomic.compareAndSet('foo', 'bar');
    if (!success1) throw new Error('should succeed');
    if (atomic.get() !== 'bar') throw new Error('value should be bar');

    const success2 = atomic.compareAndSet('foo', 'baz');
    if (success2) throw new Error('should fail');
    if (atomic.get() !== 'bar') throw new Error('value should still be bar');
  });

  await test('should work with objects', () => {
    const obj1 = { id: 1 };
    const obj2 = { id: 2 };
    const atomic = new AtomicReference(obj1);

    if (atomic.get() !== obj1) throw new Error('should be obj1');

    atomic.set(obj2);
    if (atomic.get() !== obj2) throw new Error('should be obj2');
  });

  await test('should compare by reference', () => {
    const obj1 = { value: 'test' };
    const obj2 = { value: 'test' };
    const atomic = new AtomicReference(obj1);

    const success = atomic.compareAndSet(obj2, obj1);
    if (success) throw new Error('should fail - different references');
    if (atomic.get() !== obj1) throw new Error('should still be obj1');
  });

  await test('should handle null values', () => {
    const atomic = new AtomicReference<string | null>('value');

    atomic.set(null);
    if (atomic.get() !== null) throw new Error('value should be null');

    const success = atomic.compareAndSet(null, 'new');
    if (!success) throw new Error('should succeed');
    if (atomic.get() !== 'new') throw new Error('value should be new');
  });

  await test('should handle concurrent updates', async () => {
    const atomic = new AtomicReference<number>(0);
    const results: boolean[] = [];

    const promises = [];
    for (let i = 1; i <= 10; i++) {
      const value = i;
      promises.push(
        Promise.resolve().then(() => {
          const success = atomic.compareAndSet(0, value);
          results.push(success);
        })
      );
    }

    await Promise.all(promises);

    const successCount = results.filter(r => r).length;
    if (successCount !== 1) throw new Error('only one should succeed');
    if (atomic.get() === 0) throw new Error('value should be updated');
  });

  console.log('✅ All tests passed');
}

main();
