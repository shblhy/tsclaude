/**
 * 测试：PermissionCache - 权限决策缓存
 *
 * Cycle 46：缓存用户授权决策、TTL 过期、路径匹配、批量清除
 */

import { PermissionCache, type PermissionDecision } from '../src/services/permission_cache.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本缓存 ──

console.log('基本缓存');

{
  const cache = new PermissionCache();
  cache.set('Edit', '/tmp/file.ts', 'allow');
  assertEq(cache.get('Edit', '/tmp/file.ts'), 'allow', '缓存命中');
}

{
  const cache = new PermissionCache();
  assertEq(cache.get('Edit', '/tmp/file.ts'), undefined, '未缓存返回 undefined');
}

{
  const cache = new PermissionCache();
  cache.set('Bash', undefined, 'deny');
  assertEq(cache.get('Bash', undefined), 'deny', '无路径工具缓存');
}

// ── 覆盖 ──

console.log('覆盖');

{
  const cache = new PermissionCache();
  cache.set('Edit', '/tmp/a.ts', 'allow');
  cache.set('Edit', '/tmp/a.ts', 'deny');
  assertEq(cache.get('Edit', '/tmp/a.ts'), 'deny', '覆盖为 deny');
}

// ── 不同工具/路径独立 ──

console.log('不同工具/路径独立');

{
  const cache = new PermissionCache();
  cache.set('Edit', '/tmp/a.ts', 'allow');
  cache.set('Edit', '/tmp/b.ts', 'deny');
  cache.set('Read', '/tmp/a.ts', 'deny');

  assertEq(cache.get('Edit', '/tmp/a.ts'), 'allow', 'Edit a');
  assertEq(cache.get('Edit', '/tmp/b.ts'), 'deny', 'Edit b');
  assertEq(cache.get('Read', '/tmp/a.ts'), 'deny', 'Read a');
  assertEq(cache.get('Read', '/tmp/b.ts'), undefined, 'Read b 未设');
}

// ── TTL 过期 ──

console.log('TTL 过期');

{
  const cache = new PermissionCache({ ttlMs: 50 });
  cache.set('Edit', '/tmp/a.ts', 'allow');
  assertEq(cache.get('Edit', '/tmp/a.ts'), 'allow', 'TTL 内有效');
}

// 注意：无法在同步测试中真正等待过期，用 isExpired 间接测试
{
  const cache = new PermissionCache({ ttlMs: 0 });
  cache.set('Edit', '/tmp/a.ts', 'allow');
  // ttlMs=0 意味着立即过期
  assertEq(cache.get('Edit', '/tmp/a.ts'), undefined, 'TTL=0 立即过期');
}

// ── allowAll / denyAll ──

console.log('allowAll / denyAll');

{
  const cache = new PermissionCache();
  cache.setToolPolicy('Read', 'allow');
  assertEq(cache.get('Read', '/any/path'), 'allow', '工具级 allow');
  assertEq(cache.get('Read', '/other/path'), 'allow', '任何路径都 allow');
  assertEq(cache.get('Edit', '/any/path'), undefined, '其他工具不受影响');
}

{
  const cache = new PermissionCache();
  cache.setToolPolicy('Bash', 'deny');
  assertEq(cache.get('Bash', undefined), 'deny', '工具级 deny');
}

{
  // 路径级覆盖工具级
  const cache = new PermissionCache();
  cache.setToolPolicy('Edit', 'allow');
  cache.set('Edit', '/secret/.env', 'deny');
  assertEq(cache.get('Edit', '/tmp/ok.ts'), 'allow', '一般路径用工具策略');
  assertEq(cache.get('Edit', '/secret/.env'), 'deny', '特定路径覆盖');
}

// ── 清除 ──

console.log('清除');

{
  const cache = new PermissionCache();
  cache.set('Edit', '/tmp/a.ts', 'allow');
  cache.set('Read', '/tmp/b.ts', 'deny');
  cache.clearTool('Edit');
  assertEq(cache.get('Edit', '/tmp/a.ts'), undefined, 'Edit 被清除');
  assertEq(cache.get('Read', '/tmp/b.ts'), 'deny', 'Read 不受影响');
}

{
  const cache = new PermissionCache();
  cache.set('Edit', '/tmp/a.ts', 'allow');
  cache.set('Read', '/tmp/b.ts', 'deny');
  cache.clearAll();
  assertEq(cache.get('Edit', '/tmp/a.ts'), undefined, '全部清除 Edit');
  assertEq(cache.get('Read', '/tmp/b.ts'), undefined, '全部清除 Read');
}

// ── stats ──

console.log('stats');

{
  const cache = new PermissionCache();
  cache.set('Edit', '/a', 'allow');
  cache.set('Edit', '/b', 'deny');
  cache.set('Read', '/c', 'allow');

  const stats = cache.stats();
  assertEq(stats.totalEntries, 3, '3 个条目');
  assertEq(stats.allowCount, 2, '2 个 allow');
  assertEq(stats.denyCount, 1, '1 个 deny');
}

{
  const cache = new PermissionCache();
  const stats = cache.stats();
  assertEq(stats.totalEntries, 0, '空缓存 0 条');
}

// ── 目录匹配 ──

console.log('目录匹配');

{
  const cache = new PermissionCache();
  cache.setDirectoryPolicy('Edit', '/tmp/project', 'allow');
  assertEq(cache.get('Edit', '/tmp/project/src/file.ts'), 'allow', '子路径命中');
  assertEq(cache.get('Edit', '/tmp/project/test/a.ts'), 'allow', '另一子路径');
  assertEq(cache.get('Edit', '/tmp/other/file.ts'), undefined, '其他目录不命中');
}

{
  // 路径级覆盖目录级
  const cache = new PermissionCache();
  cache.setDirectoryPolicy('Edit', '/tmp/project', 'allow');
  cache.set('Edit', '/tmp/project/.env', 'deny');
  assertEq(cache.get('Edit', '/tmp/project/ok.ts'), 'allow', '目录策略');
  assertEq(cache.get('Edit', '/tmp/project/.env'), 'deny', '路径覆盖目录');
}

// ── formatSummary ──

console.log('formatSummary');

{
  const cache = new PermissionCache();
  cache.set('Edit', '/a', 'allow');
  cache.setToolPolicy('Read', 'allow');

  const summary = cache.formatSummary();
  assert(typeof summary === 'string', '返回字符串');
  assert(summary.length > 0, '非空');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
