import { SkipList } from './skip_list.js';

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
  await test('should insert and search values', () => {
    const list = new SkipList<number>();
    list.insert(5);
    list.insert(3);
    list.insert(7);
    assert(list.search(5) === true, 'Should find 5');
    assert(list.search(3) === true, 'Should find 3');
    assert(list.search(99) === false, 'Should not find 99');
  });

  await test('should not insert duplicates', () => {
    const list = new SkipList<number>();
    list.insert(5);
    list.insert(5);
    const values: number[] = [];
    list.traverse((v) => values.push(v));
    assert(values.length === 1, 'Should have only one 5');
  });

  await test('should delete values', () => {
    const list = new SkipList<number>();
    list.insert(5);
    list.insert(3);
    list.insert(7);
    list.delete(3);
    assert(list.search(3) === false, 'Should not find deleted value');
    assert(list.search(5) === true, 'Should still find 5');
  });

  await test('should traverse in order', () => {
    const list = new SkipList<number>();
    list.insert(5);
    list.insert(3);
    list.insert(7);
    list.insert(1);
    const values: number[] = [];
    list.traverse((v) => values.push(v));
    assert(values.join(',') === '1,3,5,7', 'Should traverse in sorted order');
  });

  await test('should find min and max', () => {
    const list = new SkipList<number>();
    list.insert(5);
    list.insert(3);
    list.insert(7);
    list.insert(1);
    assert(list.findMin() === 1, 'Min should be 1');
    assert(list.findMax() === 7, 'Max should be 7');
  });

  console.log('✅ All tests passed');
}

runTests();
