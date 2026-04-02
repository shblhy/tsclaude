/**
 * 测试：template_store - 模板存储
 *
 * Cycle 75：save/get、apply 参数替换、remove、list、持久化
 */

import { TemplateStore } from '../src/ui/template_store.js';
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

const tmpDir = path.join(os.tmpdir(), `test-template-${Date.now()}`);
fs.mkdirSync(tmpDir, { recursive: true });

function tmpFile(): string {
  return path.join(tmpDir, `tpl-${Math.random().toString(36).slice(2)}.json`);
}

// ── save/get ──

console.log('save/get');

{
  const store = new TemplateStore(tmpFile());
  store.save('greet', 'Hello $1, welcome to $2!');
  assertEq(store.get('greet'), 'Hello $1, welcome to $2!', 'get 原始模板');
  assertEq(store.get('none'), undefined, '不存在返回 undefined');
}

// ── apply 参数替换 ──

console.log('apply 参数替换');

{
  const store = new TemplateStore(tmpFile());
  store.save('greet', 'Hello $1, welcome to $2!');

  assertEq(store.apply('greet', ['Alice', 'Wonderland']), 'Hello Alice, welcome to Wonderland!', '替换参数');
  assertEq(store.apply('greet', ['Bob']), 'Hello Bob, welcome to $2!', '部分参数，剩余保留');
  assertEq(store.apply('greet', []), 'Hello $1, welcome to $2!', '无参数不替换');
  assertEq(store.apply('none', ['x']), undefined, '不存在模板返回 undefined');
}

// ── 多次出现同一占位符 ──

console.log('多次占位符');

{
  const store = new TemplateStore(tmpFile());
  store.save('repeat', '$1 and $1');

  assertEq(store.apply('repeat', ['hello']), 'hello and hello', '多次替换同一占位符');
}

// ── remove ──

console.log('remove');

{
  const store = new TemplateStore(tmpFile());
  store.save('x', 'val');
  assertEq(store.remove('x'), true, '删除成功');
  assertEq(store.get('x'), undefined, '删除后不存在');
  assertEq(store.remove('x'), false, '重复删除 false');
}

// ── list ──

console.log('list');

{
  const store = new TemplateStore(tmpFile());
  store.save('a', 'tpl a');
  store.save('b', 'tpl b');

  const entries = store.list();
  assertEq(entries.length, 2, '2 个模板');
}

// ── size ──

console.log('size');

{
  const store = new TemplateStore(tmpFile());
  assertEq(store.size(), 0, '初始 0');
  store.save('x', 'y');
  assertEq(store.size(), 1, '添加后 1');
}

// ── 覆盖 ──

console.log('覆盖');

{
  const store = new TemplateStore(tmpFile());
  store.save('test', 'v1');
  store.save('test', 'v2');
  assertEq(store.get('test'), 'v2', '覆盖为新值');
  assertEq(store.size(), 1, '覆盖不增加 size');
}

// ── 持久化 ──

console.log('持久化');

{
  const file = tmpFile();
  const store1 = new TemplateStore(file);
  store1.save('persist', 'saved template $1');

  const store2 = new TemplateStore(file);
  assertEq(store2.get('persist'), 'saved template $1', '加载后存在');
  assertEq(store2.apply('persist', ['ok']), 'saved template ok', '加载后 apply');
}

// ── 清理 ──

fs.rmSync(tmpDir, { recursive: true, force: true });

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
