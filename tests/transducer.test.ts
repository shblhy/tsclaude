import { Transducer } from '../src/infra/transducer';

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
  await test('should map values', () => {
    const xf = Transducer.map((x: number) => x * 2);
    const result = Transducer.transduce(xf, (acc, x) => acc + x, 0, [1, 2, 3]);
    if (result !== 12) throw new Error('result should be 12');
  });

  await test('should filter values', () => {
    const xf = Transducer.filter((x: number) => x % 2 === 0);
    const result = Transducer.transduce(xf, (acc, x) => acc + x, 0, [1, 2, 3, 4]);
    if (result !== 6) throw new Error('result should be 6');
  });

  await test('should take n values', () => {
    const xf = Transducer.take<number>(2);
    const result = Transducer.transduce(xf, (acc, x) => acc + x, 0, [1, 2, 3, 4]);
    if (result !== 3) throw new Error('result should be 3');
  });

  await test('should compose transducers', () => {
    const xf = Transducer.compose(
      Transducer.map((x: number) => x * 2),
      Transducer.filter((x: number) => x > 4)
    );
    const result = Transducer.transduce(xf, (acc, x) => acc + x, 0, [1, 2, 3, 4]);
    if (result !== 14) throw new Error('result should be 14');
  });

  await test('should use into helper', () => {
    const xf = Transducer.map((x: number) => x * 2);
    const result = Transducer.into([], xf, [1, 2, 3]);
    if (result.length !== 3) throw new Error('length should be 3');
    if (result[0] !== 2 || result[1] !== 4 || result[2] !== 6) {
      throw new Error('values should be [2, 4, 6]');
    }
  });

  console.log('✅ All tests passed');
}

main();
