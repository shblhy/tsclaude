import { Zipper } from '../src/infra/zipper';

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
  await test('should create from array', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    if (z.current() !== 1) throw new Error('current should be 1');
  });

  await test('should move next', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.next();
    if (!z2 || z2.current() !== 2) throw new Error('current should be 2');
  });

  await test('should move prev', () => {
    const z = Zipper.fromArray([1, 2, 3]).next()!;
    const z2 = z.prev();
    if (!z2 || z2.current() !== 1) throw new Error('current should be 1');
  });

  await test('should return null at boundaries', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    if (z.prev() !== null) throw new Error('prev should be null');

    const z2 = z.next()!.next()!;
    if (z2.next() !== null) throw new Error('next should be null');
  });

  await test('should update current', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.update(10);
    if (z2.current() !== 10) throw new Error('current should be 10');
    const arr = z2.toArray();
    if (arr[0] !== 10) throw new Error('first element should be 10');
  });

  await test('should insert after current', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.insert(99);
    const arr = z2.toArray();
    if (arr.length !== 4) throw new Error('length should be 4');
    if (arr[1] !== 99) throw new Error('second element should be 99');
  });

  await test('should delete current', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const z2 = z.delete();
    if (!z2 || z2.current() !== 2) throw new Error('current should be 2');
    const arr = z2.toArray();
    if (arr.length !== 2) throw new Error('length should be 2');
  });

  await test('should convert to array', () => {
    const z = Zipper.fromArray([1, 2, 3]);
    const arr = z.toArray();
    if (arr.length !== 3) throw new Error('length should be 3');
    if (arr[0] !== 1 || arr[1] !== 2 || arr[2] !== 3) {
      throw new Error('array should be [1, 2, 3]');
    }
  });

  console.log('✅ All tests passed');
}

main();
