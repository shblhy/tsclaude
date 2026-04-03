import { Stack } from './stack.js';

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
    const stack = new Stack<number>();
    assert(stack.isEmpty() === true, 'Stack should be empty');
    assert(stack.size() === 0, 'Size should be 0');
  });

  await test('should push items', () => {
    const stack = new Stack<number>();
    stack.push(1);
    stack.push(2);
    assert(stack.size() === 2, 'Size should be 2');
    assert(stack.isEmpty() === false, 'Stack should not be empty');
  });

  await test('should pop items in LIFO order', () => {
    const stack = new Stack<number>();
    stack.push(1);
    stack.push(2);
    stack.push(3);
    assert(stack.pop() === 3, 'Last item should be 3');
    assert(stack.pop() === 2, 'Second item should be 2');
    assert(stack.pop() === 1, 'First item should be 1');
  });

  await test('should return undefined when popping empty stack', () => {
    const stack = new Stack<number>();
    assert(stack.pop() === undefined, 'Should return undefined');
  });

  await test('should peek at top item without removing', () => {
    const stack = new Stack<number>();
    stack.push(1);
    stack.push(2);
    assert(stack.peek() === 2, 'Peek should return 2');
    assert(stack.size() === 2, 'Size should still be 2');
  });

  await test('should clear all items', () => {
    const stack = new Stack<number>();
    stack.push(1);
    stack.push(2);
    stack.clear();
    assert(stack.isEmpty() === true, 'Stack should be empty');
    assert(stack.size() === 0, 'Size should be 0');
  });

  await test('should convert to array', () => {
    const stack = new Stack<number>();
    stack.push(1);
    stack.push(2);
    stack.push(3);
    const arr = stack.toArray();
    assert(arr.length === 3, 'Array length should be 3');
    assert(arr[0] === 1 && arr[1] === 2 && arr[2] === 3, 'Array should match stack order');
  });

  console.log('✅ All tests passed');
}

runTests();
