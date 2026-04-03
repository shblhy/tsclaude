import { Monad } from './monad.js';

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
  await test('should create monad', () => {
    const m = Monad.of(42);
    assert(m.value() === 42, 'Should be 42');
  });

  await test('should map value', () => {
    const m = Monad.of(10);
    const result = m.map(x => x * 2);
    assert(result.value() === 20, 'Should be 20');
  });

  await test('should chain map', () => {
    const m = Monad.of(10);
    const result = m.map(x => x * 2).map(x => x + 5);
    assert(result.value() === 25, 'Should be 25');
  });

  await test('should flatMap', () => {
    const m = Monad.of(10);
    const result = m.flatMap(x => Monad.of(x * 2));
    assert(result.value() === 20, 'Should be 20');
  });

  await test('should chain flatMap', () => {
    const m = Monad.of(10);
    const result = m
      .flatMap(x => Monad.of(x * 2))
      .flatMap(x => Monad.of(x + 5));
    assert(result.value() === 25, 'Should be 25');
  });

  await test('should apply function', () => {
    const m = Monad.of(10);
    const fn = Monad.of((x: number) => x * 2);
    const result = m.ap(fn);
    assert(result.value() === 20, 'Should be 20');
  });

  await test('should join nested monad', () => {
    const nested = Monad.of(Monad.of(42));
    const result = nested.join();
    assert(result.value() === 42, 'Should be 42');
  });

  console.log('✅ All tests passed');
}

runTests();
