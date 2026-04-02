/**
 * 测试：alias_store - 命令别名存储
 *
 * Cycle 73：add/get、remove、list、size、持久化、覆盖
 */

import { AliasStore } from '../src/ui/alias_store.js';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

const tmpDir = path.join(os.tmpdir(), `test-alias-${Date.now()}`);
fs.mkdirSync(tmpDir, { recursive: true });

function tmpFile(): string {
  return path.join(tmpDir, `aliases-${Math.random().toString(36).slice(2)}.json`);
}

// ── 基本 add/get ──

console.log('基本 add/get');

{
  const store = new AliasStore(tmpFile());
  store.add('gs', 'git status');
  assertEq(store.get('gs'), 'git status', 'get 返回别名');
  assertEq(store.get('nonexist'), undefined, '不存在返回 undefined');
}

// ── remove ──

console.log('remove');

{
  const store = new AliasStore(tmpFile());
  store.add('x', 'echo x');
  assertEq(store.remove('x'), true, '删除成功');
  assertEq(store.get('x'), undefined, '删除后不存在');
  assertEq(store.remove('x'), false, '重复删除 false');
}

// ── list ──

console.log('list');

{
  const store = new AliasStore(tmpFile());
  store.add('a', 'cmd a');
  store.add('b', 'cmd b');

  const entries = store.list();
  assertEq(entries.length, 2, '2 个别名');
  assert(entries.some(([k, v]) => k === 'a' && v === 'cmd a'), '包含 a');
}

// ── size ──

console.log('size');

{
  const store = new AliasStore(tmpFile());
  assertEq(store.size(), 0, '初始 0');
  store.add('x', 'y');
  assertEq(store.size(), 1, '添加后 1');
}

// ── 覆盖 ──

console.log('覆盖');

{
  const store = new AliasStore(tmpFile());
  store.add('gs', 'git status');
  store.add('gs', 'git status --short');
  assertEq(store.get('gs'), 'git status --short', '覆盖为新值');
  assertEq(store.size(), 1, '覆盖不增加 size');
}

// ── 持久化 ──

console.log('持久化');

{
  const file = tmpFile();
  const store1 = new AliasStore(file);
  store1.add('deploy', 'npm run deploy');

  const store2 = new AliasStore(file);
  assertEq(store2.get('deploy'), 'npm run deploy', '加载后存在');
  assertEq(store2.size(), 1, '加载后 size=1');
}

// ── 不存在文件 ──

console.log('不存在文件');

{
  const store = new AliasStore(path.join(tmpDir, 'nope.json'));
  assertEq(store.size(), 0, '不存在文件为空');
}

// ── 清理 ──

fs.rmSync(tmpDir, { recursive: true, force: true });

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
