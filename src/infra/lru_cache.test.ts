/**
 * LRU Cache 测试
 *
 * 运行: npx tsx src/infra/lru_cache.test.ts
 */

import { LRUCache } from './lru_cache.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicSetGet() {
  const cache = new LRUCache<string, number>(3);

  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);

  assert(cache.get('a') === 1, 'should get value');
  assert(cache.get('b') === 2, 'should get value');
  assert(cache.get('c') === 3, 'should get value');
  assert(cache.get('d') === undefined, 'should return undefined for missing key');

  console.log('✓ testBasicSetGet');
}

function testEviction() {
  const cache = new LRUCache<string, number>(2);

  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3); // evicts 'a'

  assert(cache.get('a') === undefined, 'should evict least recently used');
  assert(cache.get('b') === 2, 'should keep recent items');
  assert(cache.get('c') === 3, 'should keep recent items');

  console.log('✓ testEviction');
}

function testLRUOrder() {
  const cache = new LRUCache<string, number>(2);

  cache.set('a', 1);
  cache.set('b', 2);
  cache.get('a'); // access 'a', making 'b' least recent
  cache.set('c', 3); // evicts 'b'

  assert(cache.get('a') === 1, 'should keep accessed item');
  assert(cache.get('b') === undefined, 'should evict least recently used');
  assert(cache.get('c') === 3, 'should keep new item');

  console.log('✓ testLRUOrder');
}

function testHas() {
  const cache = new LRUCache<string, number>(2);

  cache.set('a', 1);
  assert(cache.has('a') === true, 'should return true for existing key');
  assert(cache.has('b') === false, 'should return false for missing key');

  console.log('✓ testHas');
}

function testDelete() {
  const cache = new LRUCache<string, number>(2);

  cache.set('a', 1);
  cache.set('b', 2);

  assert(cache.delete('a') === true, 'should return true when deleting existing key');
  assert(cache.get('a') === undefined, 'should remove key');
  assert(cache.delete('a') === false, 'should return false when deleting non-existent key');

  console.log('✓ testDelete');
}

function testClear() {
  const cache = new LRUCache<string, number>(2);

  cache.set('a', 1);
  cache.set('b', 2);
  cache.clear();

  assert(cache.get('a') === undefined, 'should clear all items');
  assert(cache.get('b') === undefined, 'should clear all items');

  console.log('✓ testClear');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBasicSetGet();
    testEviction();
    testLRUOrder();
    testHas();
    testDelete();
    testClear();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
