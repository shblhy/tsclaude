import { BloomFilter } from './bloom_filter.js';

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
  await test('should add and check items', () => {
    const bf = new BloomFilter(100, 3);
    bf.add('hello');
    bf.add('world');
    assert(bf.contains('hello') === true, 'Should contain hello');
    assert(bf.contains('world') === true, 'Should contain world');
  });

  await test('should return false for non-existent items', () => {
    const bf = new BloomFilter(100, 3);
    bf.add('hello');
    assert(bf.contains('goodbye') === false, 'Should not contain goodbye');
  });

  await test('should clear all items', () => {
    const bf = new BloomFilter(100, 3);
    bf.add('hello');
    bf.add('world');
    bf.clear();
    assert(bf.contains('hello') === false, 'Should not contain hello after clear');
    assert(bf.contains('world') === false, 'Should not contain world after clear');
  });

  await test('should handle multiple hash functions', () => {
    const bf = new BloomFilter(100, 5);
    bf.add('test');
    assert(bf.contains('test') === true, 'Should contain test with 5 hash functions');
  });

  console.log('✅ All tests passed');
}

runTests();
