import { LRUCache } from './lru_cache.js';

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
  await test('should set and get values', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    assert(cache.get('a') === 1, 'Should get value 1');
    assert(cache.get('b') === 2, 'Should get value 2');
  });

  await test('should evict least recently used item', () => {
    const cache = new LRUCache<string, number>(2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    assert(cache.has('a') === false, 'Should evict a');
    assert(cache.has('b') === true, 'Should keep b');
    assert(cache.has('c') === true, 'Should keep c');
  });

  await test('should update access order on get', () => {
    const cache = new LRUCache<string, number>(2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('a');
    cache.set('c', 3);
    assert(cache.has('a') === true, 'Should keep a (recently accessed)');
    assert(cache.has('b') === false, 'Should evict b');
  });

  await test('should update existing key', () => {
    const cache = new LRUCache<string, number>(2);
    cache.set('a', 1);
    cache.set('a', 10);
    assert(cache.get('a') === 10, 'Should update value');
  });

  await test('should clear all items', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.clear();
    assert(cache.has('a') === false, 'Should not have a');
    assert(cache.has('b') === false, 'Should not have b');
  });

  await test('should return undefined for missing key', () => {
    const cache = new LRUCache<string, number>(3);
    assert(cache.get('missing') === undefined, 'Should return undefined');
  });

  console.log('✅ All tests passed');
}

runTests();
