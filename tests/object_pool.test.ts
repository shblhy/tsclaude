import { ObjectPool } from '../src/infra/object_pool';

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
  await test('should create pool with initial objects', () => {
    const pool = new ObjectPool(() => ({ value: 0 }), 3);
    if (pool.available() !== 3) throw new Error('available should be 3');
    if (pool.size() !== 3) throw new Error('size should be 3');
  });

  await test('should acquire and release objects', () => {
    const pool = new ObjectPool(() => ({ value: 0 }), 2);
    const obj1 = pool.acquire();
    if (!obj1) throw new Error('obj1 should be defined');
    if (pool.available() !== 1) throw new Error('available should be 1');

    pool.release(obj1);
    if (pool.available() !== 2) throw new Error('available should be 2');
  });

  await test('should return undefined when pool is empty', () => {
    const pool = new ObjectPool(() => ({ value: 0 }), 1);
    pool.acquire();
    const obj = pool.acquire();
    if (obj !== undefined) throw new Error('obj should be undefined');
  });

  await test('should reset object on release', () => {
    const pool = new ObjectPool(
      () => ({ value: 0 }),
      2,
      (obj) => { obj.value = 0; }
    );
    const obj = pool.acquire()!;
    obj.value = 42;
    pool.release(obj);

    const reused = pool.acquire()!;
    if (reused.value !== 0) throw new Error('value should be reset to 0');
  });

  await test('should ignore release of non-acquired object', () => {
    const pool = new ObjectPool(() => ({ value: 0 }), 2);
    const external = { value: 99 };
    pool.release(external);
    if (pool.available() !== 2) throw new Error('available should be 2');
  });

  console.log('✅ All tests passed');
}

main();
