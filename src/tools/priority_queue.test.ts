import { PriorityQueue } from './priority_queue.js';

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
    const pq = new PriorityQueue<string>();
    assert(pq.isEmpty() === true, 'Queue should be empty');
    assert(pq.size() === 0, 'Size should be 0');
  });

  await test('should enqueue items by priority', () => {
    const pq = new PriorityQueue<string>();
    pq.enqueue('low', 1);
    pq.enqueue('high', 10);
    pq.enqueue('medium', 5);
    assert(pq.size() === 3, 'Size should be 3');
  });

  await test('should dequeue highest priority first', () => {
    const pq = new PriorityQueue<string>();
    pq.enqueue('low', 1);
    pq.enqueue('high', 10);
    pq.enqueue('medium', 5);
    assert(pq.dequeue() === 'high', 'Should dequeue high priority first');
    assert(pq.dequeue() === 'medium', 'Should dequeue medium priority second');
    assert(pq.dequeue() === 'low', 'Should dequeue low priority last');
  });

  await test('should peek at highest priority without removing', () => {
    const pq = new PriorityQueue<string>();
    pq.enqueue('low', 1);
    pq.enqueue('high', 10);
    assert(pq.peek() === 'high', 'Peek should return high priority');
    assert(pq.size() === 2, 'Size should still be 2');
  });

  await test('should return undefined when dequeuing empty queue', () => {
    const pq = new PriorityQueue<string>();
    assert(pq.dequeue() === undefined, 'Should return undefined');
  });

  await test('should clear all items', () => {
    const pq = new PriorityQueue<string>();
    pq.enqueue('item1', 5);
    pq.enqueue('item2', 10);
    pq.clear();
    assert(pq.isEmpty() === true, 'Queue should be empty');
    assert(pq.size() === 0, 'Size should be 0');
  });

  console.log('✅ All tests passed');
}

runTests();
