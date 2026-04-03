import { Functor } from './functor.js';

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
  await test('should create functor', () => {
    const f = Functor.of(42);
    assert(f.value() === 42, 'Should be 42');
  });

  await test('should map value', () => {
    const f = Functor.of(10);
    const result = f.map(x => x * 2);
    assert(result.value() === 20, 'Should be 20');
  });

  await test('should chain map', () => {
    const f = Functor.of(10);
    const result = f.map(x => x * 2).map(x => x + 5);
    assert(result.value() === 25, 'Should be 25');
  });

  await test('should contramap function', () => {
    const f = Functor.of((x: number) => x * 2);
    const result = f.contramap((s: string) => parseInt(s));
    assert(result.value()('10') === 20, 'Should be 20');
  });

  console.log('✅ All tests passed');
}

runTests();
