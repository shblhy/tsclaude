/**
 * Cache 测试
 *
 * 运行: npx tsx src/infra/cache.test.ts
 */

import { Cache } from './cache.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicSetGet() {
  const cache = new Cache<string, number>();

  cache.set('a', 1);
  cache.set('b', 2);

  assert(cache.get('a') === 1, 'should get value');
  assert(cache.get('b') === 2, 'should get value');
  assert(cache.get('c') === undefined, 'should return undefined for missing key');

  console.log('✓ testBasicSetGet');
}

function testHas() {
  const cache = new Cache<string, number>();

  cache.set('a', 1);

  assert(cache.has('a') === true, 'should return true for existing key');
  assert(cache.has('b') === false, 'should return false for missing key');

  console.log('✓ testHas');
}

function testDelete() {
  const cache = new Cache<string, number>();

  cache.set('a', 1);
  assert(cache.delete('a') === true, 'should return true when deleting existing key');
  assert(cache.get('a') === undefined, 'should remove key');
  assert(cache.delete('a') === false, 'should return false when deleting non-existent key');

  console.log('✓ testDelete');
}

function testClear() {
  const cache = new Cache<string, number>();

  cache.set('a', 1);
  cache.set('b', 2);
  cache.clear();

  assert(cache.get('a') === undefined, 'should clear all items');
  assert(cache.get('b') === undefined, 'should clear all items');
  assert(cache.size() === 0, 'should have size 0');

  console.log('✓ testClear');
}

function testSize() {
  const cache = new Cache<string, number>();

  assert(cache.size() === 0, 'should be empty initially');

  cache.set('a', 1);
  cache.set('b', 2);
  assert(cache.size() === 2, 'should have size 2');

  cache.delete('a');
  assert(cache.size() === 1, 'should have size 1');

  console.log('✓ testSize');
}

async function testTTL() {
  const cache = new Cache<string, number>({ ttlMs: 50 });

  cache.set('a', 1);
  assert(cache.get('a') === 1, 'should get value before expiry');

  await new Promise(r => setTimeout(r, 60));
  assert(cache.get('a') === undefined, 'should expire after TTL');

  console.log('✓ testTTL');
}

async function testCustomTTL() {
  const cache = new Cache<string, number>({ ttlMs: 100 });

  cache.set('a', 1, { ttlMs: 30 });
  cache.set('b', 2);

  await new Promise(r => setTimeout(r, 40));

  assert(cache.get('a') === undefined, 'should expire with custom TTL');
  assert(cache.get('b') === 2, 'should not expire with default TTL');

  console.log('✓ testCustomTTL');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    testBasicSetGet();
    testHas();
    testDelete();
    testClear();
    testSize();
    await testTTL();
    await testCustomTTL();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
