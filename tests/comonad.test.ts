import { Comonad } from '../src/infra/comonad';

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
  await test('should create comonad', () => {
    const c = Comonad.of(42);
    if (c.extract() !== 42) throw new Error('extract should be 42');
  });

  await test('should extract value', () => {
    const c = Comonad.of('hello');
    if (c.extract() !== 'hello') throw new Error('extract should be hello');
  });

  await test('should map value', () => {
    const c = Comonad.of(10);
    const c2 = c.map(x => x * 2);
    if (c2.extract() !== 20) throw new Error('extract should be 20');
  });

  await test('should extend with function', () => {
    const c = Comonad.of(5);
    const c2 = c.extend(w => w.extract() * 3);
    if (c2.extract() !== 15) throw new Error('extract should be 15');
  });

  await test('should duplicate', () => {
    const c = Comonad.of(7);
    const c2 = c.duplicate();
    const inner = c2.extract();
    if (inner.extract() !== 7) throw new Error('inner extract should be 7');
  });

  await test('should chain operations', () => {
    const c = Comonad.of(3);
    const result = c
      .map(x => x + 1)
      .extend(w => w.extract() * 2)
      .extract();
    if (result !== 8) throw new Error('result should be 8');
  });

  console.log('✅ All tests passed');
}

main();
