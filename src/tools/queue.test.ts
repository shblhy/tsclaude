import { Queue } from './queue.js';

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
  await test('should start empty', () => {
    const queue = new Queue<number>();
    assert(queue.isEmpty() === true, 'Queue should be empty');
    assert(queue.size() === 0, 'Size should be 0');
  });

  await test('should enqueue items', () => {
    const queue = new Queue<number>();
    queue.enqueue(1);
    queue.enqueue(2);
    assert(queue.size() === 2, 'Size should be 2');
    assert(queue.isEmpty() === false, 'Queue should not be empty');
  });

  await test('should dequeue items in FIFO order', () => {
    const queue = new Queue<number>();
    queue.enqueue(1);
    queue.enqueue(2);
    queue.enqueue(3);
    assert(queue.dequeue() === 1, 'First item should be 1');
    assert(queue.dequeue() === 2, 'Second item should be 2');
    assert(queue.dequeue() === 3, 'Third item should be 3');
  });

  await test('should return undefined when dequeuing empty queue', () => {
    const queue = new Queue<number>();
    assert(queue.dequeue() === undefined, 'Should return undefined');
  });

  await test('should peek at front item without removing', () => {
    const queue = new Queue<number>();
    queue.enqueue(1);
    queue.enqueue(2);
    assert(queue.peek() === 1, 'Peek should return 1');
    assert(queue.size() === 2, 'Size should still be 2');
  });

  await test('should clear all items', () => {
    const queue = new Queue<number>();
    queue.enqueue(1);
    queue.enqueue(2);
    queue.clear();
    assert(queue.isEmpty() === true, 'Queue should be empty');
    assert(queue.size() === 0, 'Size should be 0');
  });

  await test('should convert to array', () => {
    const queue = new Queue<number>();
    queue.enqueue(1);
    queue.enqueue(2);
    queue.enqueue(3);
    const arr = queue.toArray();
    assert(arr.length === 3, 'Array length should be 3');
    assert(arr[0] === 1 && arr[1] === 2 && arr[2] === 3, 'Array should match queue order');
  });

  console.log('✅ All tests passed');
}

runTests();
