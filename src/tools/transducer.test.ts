import { Transducer } from './transducer.js';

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

function arrayEqual<T>(a: T[], b: T[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

async function runTests() {
  await test('should map values', () => {
    const xf = Transducer.map<number, number>(x => x * 2);
    const result = Transducer.transduce(
      xf,
      (acc, x) => [...acc, x],
      [] as number[],
      [1, 2, 3]
    );
    assert(arrayEqual(result, [2, 4, 6]), 'Should be [2, 4, 6]');
  });

  await test('should filter values', () => {
    const xf = Transducer.filter<number>(x => x % 2 === 0);
    const result = Transducer.transduce(
      xf,
      (acc, x) => [...acc, x],
      [] as number[],
      [1, 2, 3, 4, 5]
    );
    assert(arrayEqual(result, [2, 4]), 'Should be [2, 4]');
  });

  await test('should take n values', () => {
    const xf = Transducer.take<number>(3);
    const result = Transducer.transduce(
      xf,
      (acc, x) => [...acc, x],
      [] as number[],
      [1, 2, 3, 4, 5]
    );
    assert(arrayEqual(result, [1, 2, 3]), 'Should be [1, 2, 3]');
  });

  await test('should compose transducers', () => {
    const xf = Transducer.compose(
      Transducer.filter<number>(x => x % 2 === 0),
      Transducer.map<number, number>(x => x * 2)
    );
    const result = Transducer.transduce(
      xf,
      (acc, x) => [...acc, x],
      [] as number[],
      [1, 2, 3, 4, 5]
    );
    assert(arrayEqual(result, [4, 8]), 'Should be [4, 8]');
  });

  await test('should use into helper', () => {
    const xf = Transducer.map<number, number>(x => x * 2);
    const result = Transducer.into([], xf, [1, 2, 3]);
    assert(arrayEqual(result, [2, 4, 6]), 'Should be [2, 4, 6]');
  });

  console.log('✅ All tests passed');
}

runTests();
