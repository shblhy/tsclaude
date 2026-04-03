import { Const } from '../src/infra/const';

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
  await test('should create const', () => {
    const c = Const.of<number, string>(42);
    if (c.value() !== 42) throw new Error('value should be 42');
  });

  await test('should extract value', () => {
    const c = Const.of<string>( 'hello');
    if (c.extract() !== 'hello') throw new Error('extract should be hello');
  });

  await test('should map without changing value', () => {
    const c = Const.of<number, string>(42);
    const c2 = c.map(s => s.length);
    if (c2.value() !== 42) throw new Error('value should still be 42');
  });

  await test('should append arrays', () => {
    const c1 = Const.of<number[], string>([1, 2]);
    const c2 = Const.of<number[], string>([3, 4]);
    const c3 = c1.append(c2);
    const val = c3.value();
    if (val.length !== 4) throw new Error('length should be 4');
    if (val[0] !== 1 || val[3] !== 4) throw new Error('values should be [1,2,3,4]');
  });

  await test('should not append non-arrays', () => {
    const c1 = Const.of<number>(42);
    const c2 = Const.of<number>(99);
    const c3 = c1.append(c2);
    if (c3.value() !== 42) throw new Error('value should remain 42');
  });

  console.log('✅ All tests passed');
}

main();
