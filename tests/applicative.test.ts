import { Applicative } from '../src/infra/applicative';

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
  await test('should create applicative', () => {
    const a = Applicative.of(42);
    if (a.value() !== 42) throw new Error('value should be 42');
  });

  await test('should map value', () => {
    const a = Applicative.of(10);
    const a2 = a.map(x => x * 2);
    if (a2.value() !== 20) throw new Error('value should be 20');
  });

  await test('should apply function', () => {
    const a = Applicative.of(5);
    const fn = Applicative.of((x: number) => x + 3);
    const result = a.ap(fn);
    if (result.value() !== 8) throw new Error('value should be 8');
  });

  await test('should lift2 two applicatives', () => {
    const a1 = Applicative.of(3);
    const a2 = Applicative.of(4);
    const result = Applicative.lift2((x, y) => x + y, a1, a2);
    if (result.value() !== 7) throw new Error('value should be 7');
  });

  await test('should sequence applicatives', () => {
    const apps = [Applicative.of(1), Applicative.of(2), Applicative.of(3)];
    const result = Applicative.sequence(apps);
    const arr = result.value();
    if (arr.length !== 3) throw new Error('length should be 3');
    if (arr[0] !== 1 || arr[1] !== 2 || arr[2] !== 3) {
      throw new Error('values should be [1, 2, 3]');
    }
  });

  console.log('✅ All tests passed');
}

main();
