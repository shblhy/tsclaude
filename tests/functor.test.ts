import { Functor } from '../src/infra/functor';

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
  await test('should create functor', () => {
    const f = Functor.of(42);
    if (f.value() !== 42) throw new Error('value should be 42');
  });

  await test('should map value', () => {
    const f = Functor.of(10);
    const f2 = f.map(x => x * 2);
    if (f2.value() !== 20) throw new Error('value should be 20');
  });

  await test('should chain map operations', () => {
    const f = Functor.of(5);
    const result = f
      .map(x => x + 1)
      .map(x => x * 3)
      .value();
    if (result !== 18) throw new Error('result should be 18');
  });

  await test('should map with different types', () => {
    const f = Functor.of('hello');
    const f2 = f.map(s => s.length);
    if (f2.value() !== 5) throw new Error('value should be 5');
  });

  console.log('✅ All tests passed');
}

main();
