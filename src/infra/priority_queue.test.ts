import { PriorityQueue } from './priority_queue.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testEnqueueDequeue() {
  const pq = new PriorityQueue<string>();
  pq.enqueue('low', 1);
  pq.enqueue('high', 10);
  pq.enqueue('mid', 5);

  assert(pq.dequeue() === 'high', 'should dequeue highest priority');
  assert(pq.dequeue() === 'mid', 'should dequeue mid priority');
  assert(pq.dequeue() === 'low', 'should dequeue lowest priority');
  console.log('✓ testEnqueueDequeue');
}

function testPeek() {
  const pq = new PriorityQueue<number>();
  pq.enqueue(1, 1);
  pq.enqueue(2, 5);

  assert(pq.peek() === 2, 'should peek highest priority');
  assert(pq.size() === 2, 'should not remove item');
  console.log('✓ testPeek');
}

function testIsEmpty() {
  const pq = new PriorityQueue<string>();
  assert(pq.isEmpty() === true, 'should be empty initially');
  pq.enqueue('test', 1);
  assert(pq.isEmpty() === false, 'should not be empty after enqueue');
  console.log('✓ testIsEmpty');
}

testEnqueueDequeue();
testPeek();
testIsEmpty();
console.log('✅ All tests passed');
