import { LinkedList } from './linked_list.js';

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
    const list = new LinkedList<number>();
    assert(list.isEmpty() === true, 'List should be empty');
    assert(list.size() === 0, 'Size should be 0');
  });

  await test('should append items', () => {
    const list = new LinkedList<number>();
    list.append(1);
    list.append(2);
    assert(list.size() === 2, 'Size should be 2');
    assert(list.toArray()[0] === 1 && list.toArray()[1] === 2, 'Items should be in order');
  });

  await test('should prepend items', () => {
    const list = new LinkedList<number>();
    list.append(2);
    list.prepend(1);
    assert(list.toArray()[0] === 1 && list.toArray()[1] === 2, 'Items should be in order');
  });

  await test('should insert at index', () => {
    const list = new LinkedList<number>();
    list.append(1);
    list.append(3);
    list.insertAt(1, 2);
    const arr = list.toArray();
    assert(arr[0] === 1 && arr[1] === 2 && arr[2] === 3, 'Items should be in order');
  });

  await test('should remove by value', () => {
    const list = new LinkedList<number>();
    list.append(1);
    list.append(2);
    list.append(3);
    list.remove(2);
    const arr = list.toArray();
    assert(arr.length === 2 && arr[0] === 1 && arr[1] === 3, 'Item should be removed');
  });

  await test('should remove at index', () => {
    const list = new LinkedList<number>();
    list.append(1);
    list.append(2);
    list.append(3);
    list.removeAt(1);
    const arr = list.toArray();
    assert(arr.length === 2 && arr[0] === 1 && arr[1] === 3, 'Item should be removed');
  });

  await test('should find value', () => {
    const list = new LinkedList<number>();
    list.append(1);
    list.append(2);
    assert(list.find(2) === 2, 'Should find value');
    assert(list.find(99) === undefined, 'Should return undefined for missing value');
  });

  await test('should clear all items', () => {
    const list = new LinkedList<number>();
    list.append(1);
    list.append(2);
    list.clear();
    assert(list.isEmpty() === true, 'List should be empty');
    assert(list.size() === 0, 'Size should be 0');
  });

  console.log('✅ All tests passed');
}

runTests();
