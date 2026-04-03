import { Heap } from './heap.js';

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
  await test('should create min heap', () => {
    const heap = new Heap<number>((a, b) => a - b);
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    heap.insert(1);
    assert(heap.peek() === 1, 'Min should be 1');
  });

  await test('should extract min from min heap', () => {
    const heap = new Heap<number>((a, b) => a - b);
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    heap.insert(1);
    assert(heap.extract() === 1, 'Should extract 1');
    assert(heap.extract() === 3, 'Should extract 3');
    assert(heap.extract() === 5, 'Should extract 5');
    assert(heap.extract() === 7, 'Should extract 7');
  });

  await test('should create max heap', () => {
    const heap = new Heap<number>((a, b) => b - a);
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    heap.insert(1);
    assert(heap.peek() === 7, 'Max should be 7');
  });

  await test('should extract max from max heap', () => {
    const heap = new Heap<number>((a, b) => b - a);
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    heap.insert(1);
    assert(heap.extract() === 7, 'Should extract 7');
    assert(heap.extract() === 5, 'Should extract 5');
    assert(heap.extract() === 3, 'Should extract 3');
    assert(heap.extract() === 1, 'Should extract 1');
  });

  await test('should check size and empty', () => {
    const heap = new Heap<number>((a, b) => a - b);
    assert(heap.isEmpty() === true, 'Should be empty');
    heap.insert(1);
    heap.insert(2);
    assert(heap.size() === 2, 'Size should be 2');
    assert(heap.isEmpty() === false, 'Should not be empty');
  });

  await test('should return undefined when extracting from empty heap', () => {
    const heap = new Heap<number>((a, b) => a - b);
    assert(heap.extract() === undefined, 'Should return undefined');
  });

  console.log('✅ All tests passed');
}

runTests();
