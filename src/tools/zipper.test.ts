import { Zipper } from './zipper.js';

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
  await test('should create zipper from array', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    assert(z.current() === 1, 'Should be 1');
  });

  await test('should move next', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.next();
    assert(z2 !== null, 'Should not be null');
    assert(z2!.current() === 2, 'Should be 2');
  });

  await test('should move prev', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.next()!.prev();
    assert(z2 !== null, 'Should not be null');
    assert(z2!.current() === 1, 'Should be 1');
  });

  await test('should return null when moving next at end', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.next()!.next()!.next();
    assert(z2 === null, 'Should be null');
  });

  await test('should return null when moving prev at start', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.prev();
    assert(z2 === null, 'Should be null');
  });

  await test('should update current value', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.update(10);
    assert(z2.current() === 10, 'Should be 10');
    assert(arrayEqual(z2.toArray(), [10, 2, 3]), 'Should be [10, 2, 3]');
  });

  await test('should insert value', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.insert(10);
    assert(arrayEqual(z2.toArray(), [1, 10, 2, 3]), 'Should be [1, 10, 2, 3]');
  });

  await test('should delete current value', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.delete();
    assert(z2 !== null, 'Should not be null');
    assert(z2!.current() === 2, 'Should be 2');
    assert(arrayEqual(z2!.toArray(), [2, 3]), 'Should be [2, 3]');
  });

  await test('should convert to array', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    assert(arrayEqual(z.toArray(), [1, 2, 3]), 'Should be [1, 2, 3]');
  });

  console.log('✅ All tests passed');
}

runTests();
