import { Cache } from './cache.js';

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
    const cache = new Cache<string, number>();
    cache.set('key1', 100);
    assert(cache.get('key1') === 100, 'Expected 100');
  });

  await test('should return undefined for non-existent keys', () => {
    const cache = new Cache<string, number>();
    assert(cache.get('nonexistent') === undefined, 'Expected undefined');
  });

  await test('should check if key exists', () => {
    const cache = new Cache<string, number>();
    cache.set('key1', 100);
    assert(cache.has('key1') === true, 'Expected true');
    assert(cache.has('key2') === false, 'Expected false');
  });

  await test('should delete keys', () => {
    const cache = new Cache<string, number>();
    cache.set('key1', 100);
    cache.delete('key1');
    assert(cache.get('key1') === undefined, 'Expected undefined');
  });

  await test('should clear all entries', () => {
    const cache = new Cache<string, number>();
    cache.set('key1', 100);
    cache.set('key2', 200);
    cache.clear();
    assert(cache.size() === 0, 'Expected size 0');
  });

  await test('should respect TTL', async () => {
    const ttlCache = new Cache<string, number>({ ttl: 100 });
    ttlCache.set('key1', 100);
    assert(ttlCache.get('key1') === 100, 'Expected 100');

    await new Promise((resolve) => setTimeout(resolve, 150));
    assert(ttlCache.get('key1') === undefined, 'Expected undefined after TTL');
  });

  await test('should respect maxSize', () => {
    const sizedCache = new Cache<string, number>({ maxSize: 2 });
    sizedCache.set('key1', 100);
    sizedCache.set('key2', 200);
    sizedCache.set('key3', 300);

    assert(sizedCache.size() === 2, 'Expected size 2');
    assert(sizedCache.get('key1') === undefined, 'Expected key1 evicted');
    assert(sizedCache.get('key2') === 200, 'Expected 200');
    assert(sizedCache.get('key3') === 300, 'Expected 300');
  });

  await test('should getOrSet with factory', () => {
    const cache = new Cache<string, number>();
    let callCount = 0;
    const factory = () => {
      callCount++;
      return 42;
    };

    const value1 = cache.getOrSet('key1', factory);
    assert(value1 === 42, 'Expected 42');
    assert(callCount === 1, 'Expected factory called once');

    const value2 = cache.getOrSet('key1', factory);
    assert(value2 === 42, 'Expected 42');
    assert(callCount === 1, 'Expected factory not called again');
  });

  console.log('所有测试通过！');
}

runTests();
