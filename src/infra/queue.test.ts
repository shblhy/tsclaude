/**
 * Queue 测试
 *
 * 运行: npx tsx src/infra/queue.test.ts
 */

import { Queue } from './queue.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testEnqueueDequeue() {
  const queue = new Queue<number>();

  queue.enqueue(1);
  queue.enqueue(2);
  queue.enqueue(3);

  assert(queue.size() === 3, 'should have 3 items');
  assert(queue.dequeue() === 1, 'should dequeue in FIFO order');
  assert(queue.dequeue() === 2, 'should dequeue in FIFO order');
  assert(queue.size() === 1, 'should have 1 item left');

  console.log('✓ testEnqueueDequeue');
}

function testPeek() {
  const queue = new Queue<string>();

  queue.enqueue('a');
  queue.enqueue('b');

  assert(queue.peek() === 'a', 'should peek first item');
  assert(queue.size() === 2, 'should not remove item');

  console.log('✓ testPeek');
}

function testIsEmpty() {
  const queue = new Queue<number>();

  assert(queue.isEmpty() === true, 'should be empty initially');

  queue.enqueue(1);
  assert(queue.isEmpty() === false, 'should not be empty after enqueue');

  queue.dequeue();
  assert(queue.isEmpty() === true, 'should be empty after dequeue all');

  console.log('✓ testIsEmpty');
}

function testClear() {
  const queue = new Queue<number>();

  queue.enqueue(1);
  queue.enqueue(2);
  queue.enqueue(3);

  queue.clear();
  assert(queue.isEmpty() === true, 'should be empty after clear');
  assert(queue.size() === 0, 'should have size 0');

  console.log('✓ testClear');
}

function testDequeueEmpty() {
  const queue = new Queue<number>();

  assert(queue.dequeue() === undefined, 'should return undefined when empty');

  console.log('✓ testDequeueEmpty');
}

function testPeekEmpty() {
  const queue = new Queue<number>();

  assert(queue.peek() === undefined, 'should return undefined when empty');

  console.log('✓ testPeekEmpty');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testEnqueueDequeue();
    testPeek();
    testIsEmpty();
    testClear();
    testDequeueEmpty();
    testPeekEmpty();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
