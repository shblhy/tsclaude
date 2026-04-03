import { BinarySearchTree } from './binary_search_tree.js';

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
    const bst = new BinarySearchTree<number>();
    bst.insert(5);
    bst.insert(3);
    bst.insert(7);
    assert(bst.search(5) === true, 'Should find 5');
    assert(bst.search(3) === true, 'Should find 3');
    assert(bst.search(7) === true, 'Should find 7');
    assert(bst.search(99) === false, 'Should not find 99');
  });

  await test('should find min and max', () => {
    const bst = new BinarySearchTree<number>();
    bst.insert(5);
    bst.insert(3);
    bst.insert(7);
    bst.insert(1);
    bst.insert(9);
    assert(bst.findMin() === 1, 'Min should be 1');
    assert(bst.findMax() === 9, 'Max should be 9');
  });

  await test('should delete values', () => {
    const bst = new BinarySearchTree<number>();
    bst.insert(5);
    bst.insert(3);
    bst.insert(7);
    bst.delete(3);
    assert(bst.search(3) === false, 'Should not find deleted value');
    assert(bst.search(5) === true, 'Should still find 5');
  });

  await test('should traverse in order', () => {
    const bst = new BinarySearchTree<number>();
    bst.insert(5);
    bst.insert(3);
    bst.insert(7);
    bst.insert(1);
    const result: number[] = [];
    bst.inOrder((v) => result.push(v));
    assert(result.join(',') === '1,3,5,7', 'In-order should be sorted');
  });

  await test('should traverse pre order', () => {
    const bst = new BinarySearchTree<number>();
    bst.insert(5);
    bst.insert(3);
    bst.insert(7);
    const result: number[] = [];
    bst.preOrder((v) => result.push(v));
    assert(result.join(',') === '5,3,7', 'Pre-order should visit root first');
  });

  await test('should traverse post order', () => {
    const bst = new BinarySearchTree<number>();
    bst.insert(5);
    bst.insert(3);
    bst.insert(7);
    const result: number[] = [];
    bst.postOrder((v) => result.push(v));
    assert(result.join(',') === '3,7,5', 'Post-order should visit root last');
  });

  await test('should calculate height', () => {
    const bst = new BinarySearchTree<number>();
    bst.insert(5);
    bst.insert(3);
    bst.insert(7);
    bst.insert(1);
    assert(bst.getHeight() === 2, 'Height should be 2');
  });

  console.log('✅ All tests passed');
}

runTests();
