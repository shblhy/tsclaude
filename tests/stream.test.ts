import { Stream } from '../src/infra/stream';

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
  await test('should create stream', () => {
    const s = Stream.of([1, 2, 3]);
    const arr = s.toArray();
    if (arr.length !== 3) throw new Error('length should be 3');
  });

  await test('should map values', () => {
    const s = Stream.of([1, 2, 3]);
    const s2 = s.map(x => x * 2);
    const arr = s2.toArray();
    if (arr[0] !== 2 || arr[1] !== 4 || arr[2] !== 6) {
      throw new Error('values should be [2, 4, 6]');
    }
  });

  await test('should filter values', () => {
    const s = Stream.of([1, 2, 3, 4, 5]);
    const s2 = s.filter(x => x % 2 === 0);
    const arr = s2.toArray();
    if (arr.length !== 2) throw new Error('length should be 2');
    if (arr[0] !== 2 || arr[1] !== 4) throw new Error('values should be [2, 4]');
  });

  await test('should reduce values', () => {
    const s = Stream.of([1, 2, 3, 4]);
    const sum = s.reduce((acc, x) => acc + x, 0);
    if (sum !== 10) throw new Error('sum should be 10');
  });

  await test('should take n items', () => {
    const s = Stream.of([1, 2, 3, 4, 5]);
    const s2 = s.take(3);
    const arr = s2.toArray();
    if (arr.length !== 3) throw new Error('length should be 3');
  });

  await test('should skip n items', () => {
    const s = Stream.of([1, 2, 3, 4, 5]);
    const s2 = s.skip(2);
    const arr = s2.toArray();
    if (arr.length !== 3) throw new Error('length should be 3');
    if (arr[0] !== 3) throw new Error('first should be 3');
  });

  await test('should chain operations', () => {
    const s = Stream.of([1, 2, 3, 4, 5, 6]);
    const result = s
      .filter(x => x % 2 === 0)
      .map(x => x * 2)
      .take(2)
      .toArray();
    if (result.length !== 2) throw new Error('length should be 2');
    if (result[0] !== 4 || result[1] !== 8) throw new Error('values should be [4, 8]');
  });

  console.log('✅ All tests passed');
}

main();
