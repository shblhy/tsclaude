import { Stream } from './stream.js';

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
  await test('should create stream', () => {
    const stream = Stream.of([1, 2, 3]);
    const arr = stream.toArray();
    assert(arr.length === 3, 'Should have 3 items');
  });

  await test('should map values', () => {
    const stream = Stream.of([1, 2, 3]);
    const result = stream.map(x => x * 2).toArray();
    assert(result[0] === 2, 'Should be 2');
    assert(result[1] === 4, 'Should be 4');
    assert(result[2] === 6, 'Should be 6');
  });

  await test('should filter values', () => {
    const stream = Stream.of([1, 2, 3, 4]);
    const result = stream.filter(x => x % 2 === 0).toArray();
    assert(result.length === 2, 'Should have 2 items');
    assert(result[0] === 2, 'Should be 2');
    assert(result[1] === 4, 'Should be 4');
  });

  await test('should reduce values', () => {
    const stream = Stream.of([1, 2, 3, 4]);
    const result = stream.reduce((acc, x) => acc + x, 0);
    assert(result === 10, 'Should be 10');
  });

  await test('should take n items', () => {
    const stream = Stream.of([1, 2, 3, 4, 5]);
    const result = stream.take(3).toArray();
    assert(result.length === 3, 'Should have 3 items');
    assert(result[0] === 1, 'Should be 1');
    assert(result[2] === 3, 'Should be 3');
  });

  await test('should skip n items', () => {
    const stream = Stream.of([1, 2, 3, 4, 5]);
    const result = stream.skip(2).toArray();
    assert(result.length === 3, 'Should have 3 items');
    assert(result[0] === 3, 'Should be 3');
    assert(result[2] === 5, 'Should be 5');
  });

  await test('should chain operations', () => {
    const stream = Stream.of([1, 2, 3, 4, 5, 6]);
    const result = stream
      .filter(x => x % 2 === 0)
      .map(x => x * 2)
      .take(2)
      .toArray();
    assert(result.length === 2, 'Should have 2 items');
    assert(result[0] === 4, 'Should be 4');
    assert(result[1] === 8, 'Should be 8');
  });

  await test('should forEach', () => {
    const stream = Stream.of([1, 2, 3]);
    let sum = 0;
    stream.forEach(x => sum += x);
    assert(sum === 6, 'Should be 6');
  });

  console.log('✅ All tests passed');
}

runTests();
