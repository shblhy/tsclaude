import { Memoizer } from './memoizer.js';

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
  await test('should memoize function calls', () => {
    let callCount = 0;
    const fn = (x: number) => {
      callCount++;
      return x * 2;
    };

    const memoized = Memoizer.memoize(fn);
    assert(memoized(5) === 10, 'Expected 10');
    assert(callCount === 1, 'Expected 1 call');
    assert(memoized(5) === 10, 'Expected 10');
    assert(callCount === 1, 'Expected still 1 call');
    assert(memoized(3) === 6, 'Expected 6');
    assert(callCount === 2, 'Expected 2 calls');
  });

  await test('should memoize with custom key function', () => {
    let callCount = 0;
    const fn = (obj: { id: number; name: string }) => {
      callCount++;
      return obj.id * 2;
    };

    const memoized = Memoizer.memoizeWith(fn, (obj) => String(obj.id));
    assert(memoized({ id: 5, name: 'a' }) === 10, 'Expected 10');
    assert(callCount === 1, 'Expected 1 call');
    assert(memoized({ id: 5, name: 'b' }) === 10, 'Expected 10');
    assert(callCount === 1, 'Expected still 1 call');
  });

  await test('should memoize async functions', async () => {
    let callCount = 0;
    const fn = async (x: number) => {
      callCount++;
      await new Promise((resolve) => setTimeout(resolve, 10));
      return x * 2;
    };

    const memoized = Memoizer.memoizeAsync(fn);
    assert((await memoized(5)) === 10, 'Expected 10');
    assert(callCount === 1, 'Expected 1 call');
    assert((await memoized(5)) === 10, 'Expected 10');
    assert(callCount === 1, 'Expected still 1 call');
  });

  await test('should clear memoized cache', () => {
    let callCount = 0;
    const fn = (x: number) => {
      callCount++;
      return x * 2;
    };

    const memoized = Memoizer.memoize(fn);
    memoized(5);
    assert(callCount === 1, 'Expected 1 call');
    memoized(5);
    assert(callCount === 1, 'Expected still 1 call');

    Memoizer.clear(memoized);
    memoized(5);
    assert(callCount === 2, 'Expected 2 calls after clear');
  });

  console.log('所有测试通过！');
}

runTests();
