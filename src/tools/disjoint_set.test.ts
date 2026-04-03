import { DisjointSet } from './disjoint_set.js';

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
  await test('should initialize with separate components', () => {
    const ds = new DisjointSet(5);
    assert(ds.getComponentCount() === 5, 'Should have 5 components');
    assert(ds.isConnected(0, 1) === false, 'Should not be connected');
  });

  await test('should union two elements', () => {
    const ds = new DisjointSet(5);
    ds.union(0, 1);
    assert(ds.isConnected(0, 1) === true, 'Should be connected after union');
    assert(ds.getComponentCount() === 4, 'Should have 4 components');
  });

  await test('should handle transitive connections', () => {
    const ds = new DisjointSet(5);
    ds.union(0, 1);
    ds.union(1, 2);
    assert(ds.isConnected(0, 2) === true, 'Should be transitively connected');
    assert(ds.getComponentCount() === 3, 'Should have 3 components');
  });

  await test('should find root correctly', () => {
    const ds = new DisjointSet(5);
    ds.union(0, 1);
    ds.union(1, 2);
    const root0 = ds.find(0);
    const root1 = ds.find(1);
    const root2 = ds.find(2);
    assert(root0 === root1 && root1 === root2, 'All should have same root');
  });

  await test('should not change count on redundant union', () => {
    const ds = new DisjointSet(5);
    ds.union(0, 1);
    const count = ds.getComponentCount();
    ds.union(0, 1);
    assert(ds.getComponentCount() === count, 'Count should not change');
  });

  console.log('✅ All tests passed');
}

runTests();
