import { LRUCache } from './lru_cache';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(msg);
}

async function main() {
  await test('should store and retrieve values', () => {
    const cache = new LRUCache<string, number>({ maxSize: 3 });
    cache.set('a', 1);
    cache.set('b', 2);
    assert(cache.get('a') === 1, 'Should retrieve value');
    assert(cache.get('b') === 2, 'Should retrieve value');
  });

  await test('should evict least recently used', () => {
    const cache = new LRUCache<string, number>({ maxSize: 2 });
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    assert(cache.get('a') === undefined, 'Should evict oldest');
    assert(cache.get('b') === 2, 'Should keep recent');
    assert(cache.get('c') === 3, 'Should keep newest');
  });

  await test('should update access order on get', () => {
    const cache = new LRUCache<string, number>({ maxSize: 2 });
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('a');
    cache.set('c', 3);
    assert(cache.get('a') === 1, 'Should keep accessed item');
    assert(cache.get('b') === undefined, 'Should evict non-accessed');
  });

  await test('should update value without changing order', () => {
    const cache = new LRUCache<string, number>({ maxSize: 2 });
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('a', 10);
    assert(cache.get('a') === 10, 'Should update value');
    assert(cache.size() === 2, 'Should maintain size');
  });

  await test('should delete entries', () => {
    const cache = new LRUCache<string, number>({ maxSize: 3 });
    cache.set('a', 1);
    cache.set('b', 2);
    cache.delete('a');
    assert(cache.get('a') === undefined, 'Should delete entry');
    assert(cache.size() === 1, 'Should update size');
  });

  await test('should clear all entries', () => {
    const cache = new LRUCache<string, number>({ maxSize: 3 });
    cache.set('a', 1);
    cache.set('b', 2);
    cache.clear();
    assert(cache.size() === 0, 'Should be empty');
  });

  await test('should check if key exists', () => {
    const cache = new LRUCache<string, number>({ maxSize: 3 });
    cache.set('a', 1);
    assert(cache.has('a'), 'Should have key');
    assert(!cache.has('b'), 'Should not have key');
  });

  console.log('✅ All tests passed');
}

main();
