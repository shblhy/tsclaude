import { CircularBuffer } from './circular_buffer.js';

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
  await test('should add items to buffer', () => {
    const buffer = new CircularBuffer<number>(3);
    buffer.add(1);
    buffer.add(2);
    assert(buffer.length() === 2, 'Length should be 2');
  });

  await test('should evict oldest item when full', () => {
    const buffer = new CircularBuffer<number>(3);
    buffer.add(1);
    buffer.add(2);
    buffer.add(3);
    buffer.add(4);
    const arr = buffer.toArray();
    assert(arr.length === 3, 'Should have 3 items');
    assert(arr[0] === 2 && arr[1] === 3 && arr[2] === 4, 'Should evict oldest');
  });

  await test('should add multiple items', () => {
    const buffer = new CircularBuffer<number>(5);
    buffer.addAll([1, 2, 3]);
    assert(buffer.length() === 3, 'Should have 3 items');
  });

  await test('should get recent items', () => {
    const buffer = new CircularBuffer<number>(5);
    buffer.addAll([1, 2, 3, 4, 5]);
    const recent = buffer.getRecent(3);
    assert(recent.length === 3, 'Should get 3 items');
    assert(recent[0] === 3 && recent[1] === 4 && recent[2] === 5, 'Should get most recent');
  });

  await test('should convert to array', () => {
    const buffer = new CircularBuffer<number>(3);
    buffer.add(1);
    buffer.add(2);
    const arr = buffer.toArray();
    assert(arr.length === 2, 'Array length should be 2');
    assert(arr[0] === 1 && arr[1] === 2, 'Array should match order');
  });

  await test('should clear buffer', () => {
    const buffer = new CircularBuffer<number>(3);
    buffer.add(1);
    buffer.add(2);
    buffer.clear();
    assert(buffer.length() === 0, 'Length should be 0');
  });

  console.log('✅ All tests passed');
}

runTests();
