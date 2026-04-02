/**
 * 测试：LRUCache - LRU 缓存
 *
 * Cycle 59：get/set、容量淘汰、TTL、stats、clear
 */

import { LRUCache } from '../src/infra/lru_cache.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本 get/set ──

console.log('基本 get/set');

{
  const cache = new LRUCache<string>(3);
  cache.set('a', 'hello');
  assertEq(cache.get('a'), 'hello', '获取缓存值');
  assertEq(cache.get('b'), undefined, '不存在返回 undefined');
}

// ── 容量淘汰 ──

console.log('容量淘汰');

{
  const cache = new LRUCache<number>(3);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);
  cache.set('d', 4); // 淘汰 a

  assertEq(cache.get('a'), undefined, 'a 被淘汰');
  assertEq(cache.get('b'), 2, 'b 保留');
  assertEq(cache.get('d'), 4, 'd 存在');
  assertEq(cache.size, 3, '大小不超过容量');
}

// ── LRU 顺序 ──

console.log('LRU 顺序');

{
  const cache = new LRUCache<number>(3);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);

  cache.get('a'); // a 变为最近使用
  cache.set('d', 4); // 淘汰 b（最久未使用）

  assertEq(cache.get('a'), 1, 'a 最近使用，保留');
  assertEq(cache.get('b'), undefined, 'b 被淘汰');
  assertEq(cache.get('c'), 3, 'c 保留');
}

// ── has ──

console.log('has');

{
  const cache = new LRUCache<string>(5);
  cache.set('x', 'val');
  assertEq(cache.has('x'), true, '存在');
  assertEq(cache.has('y'), false, '不存在');
}

// ── delete ──

console.log('delete');

{
  const cache = new LRUCache<string>(5);
  cache.set('a', '1');
  assertEq(cache.delete('a'), true, '删除成功');
  assertEq(cache.get('a'), undefined, '删除后不存在');
  assertEq(cache.delete('a'), false, '重复删除返回 false');
}

// ── clear ──

console.log('clear');

{
  const cache = new LRUCache<number>(5);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.clear();
  assertEq(cache.size, 0, '清空后大小为 0');
  assertEq(cache.get('a'), undefined, '清空后不存在');
}

// ── TTL ──

console.log('TTL');

{
  const cache = new LRUCache<string>(10, { ttlMs: 50 });
  cache.set('fast', 'value');
  assertEq(cache.get('fast'), 'value', 'TTL 内有效');
}

{
  const cache = new LRUCache<string>(10, { ttlMs: 0 });
  cache.set('instant', 'value');
  assertEq(cache.get('instant'), undefined, 'TTL=0 立即过期');
}

// ── stats ──

console.log('stats');

{
  const cache = new LRUCache<string>(5);
  cache.set('a', '1');
  cache.set('b', '2');

  cache.get('a'); // hit
  cache.get('c'); // miss

  const stats = cache.stats();
  assertEq(stats.size, 2, '大小 2');
  assertEq(stats.hits, 1, '命中 1');
  assertEq(stats.misses, 1, '未命中 1');
  assert(stats.hitRate === 0.5, '命中率 50%');
}

{
  const cache = new LRUCache<string>(5);
  const stats = cache.stats();
  assertEq(stats.hits, 0, '初始 0 命中');
  assertEq(stats.hitRate, 0, '初始命中率 0');
}

// ── 覆盖 ──

console.log('覆盖');

{
  const cache = new LRUCache<string>(3);
  cache.set('a', 'v1');
  cache.set('a', 'v2');
  assertEq(cache.get('a'), 'v2', '覆盖为新值');
  assertEq(cache.size, 1, '覆盖不增加大小');
}

// ── keys ──

console.log('keys');

{
  const cache = new LRUCache<number>(5);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);

  const keys = cache.keys();
  assertEq(keys.length, 3, '3 个 key');
  assert(keys.includes('a'), '包含 a');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
