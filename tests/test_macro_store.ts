/**
 * 测试：macro_store - 命令宏存储
 *
 * Cycle 70：define、get、list、remove、size、持久化、覆盖
 */

import { MacroStore } from '../src/ui/macro_store.js';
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

const tmpDir = path.join(os.tmpdir(), `test-macro-${Date.now()}`);
fs.mkdirSync(tmpDir, { recursive: true });

function tmpFile(): string {
  return path.join(tmpDir, `macros-${Math.random().toString(36).slice(2)}.json`);
}

// ── 基本 CRUD ──

console.log('基本 CRUD');

{
  const store = new MacroStore(tmpFile());

  assertEq(store.size(), 0, '初始为空');

  store.define('build', ['npm run build', 'npm test']);
  assertEq(store.size(), 1, '添加后 size=1');

  const m = store.get('build');
  assert(m !== undefined, 'get 找到');
  assertEq(m!.name, 'build', '名称正确');
  assertEq(m!.commands.length, 2, '命令数 2');
  assertEq(m!.commands[0], 'npm run build', '第一条命令');
}

// ── list ──

console.log('list');

{
  const store = new MacroStore(tmpFile());
  store.define('a', ['cmd1']);
  store.define('b', ['cmd2']);
  store.define('c', ['cmd3']);

  const list = store.list();
  assertEq(list.length, 3, 'list 返回 3 个');
  assert(list.some(m => m.name === 'a'), '包含 a');
  assert(list.some(m => m.name === 'c'), '包含 c');
}

// ── remove ──

console.log('remove');

{
  const store = new MacroStore(tmpFile());
  store.define('x', ['cmd']);

  assertEq(store.remove('x'), true, '删除成功');
  assertEq(store.size(), 0, '删除后为空');
  assertEq(store.get('x'), undefined, '删除后找不到');
  assertEq(store.remove('x'), false, '重复删除返回 false');
}

// ── 覆盖 ──

console.log('覆盖');

{
  const store = new MacroStore(tmpFile());
  store.define('deploy', ['old cmd']);
  store.define('deploy', ['new cmd1', 'new cmd2']);

  assertEq(store.size(), 1, '覆盖不增加 size');
  assertEq(store.get('deploy')!.commands.length, 2, '新命令数 2');
  assertEq(store.get('deploy')!.commands[0], 'new cmd1', '覆盖为新命令');
}

// ── 持久化 ──

console.log('持久化');

{
  const file = tmpFile();
  const store1 = new MacroStore(file);
  store1.define('persist', ['echo hello']);

  // 新实例从文件加载
  const store2 = new MacroStore(file);
  assertEq(store2.size(), 1, '加载后 size=1');
  assertEq(store2.get('persist')!.commands[0], 'echo hello', '加载的命令正确');
}

// ── 不存在文件 ──

console.log('不存在文件');

{
  const store = new MacroStore(path.join(tmpDir, 'nonexistent.json'));
  assertEq(store.size(), 0, '不存在文件初始为空');
}

// ── createdAt ──

console.log('createdAt');

{
  const store = new MacroStore(tmpFile());
  const before = Date.now();
  store.define('timed', ['cmd']);
  const after = Date.now();

  const m = store.get('timed')!;
  assert(m.createdAt >= before && m.createdAt <= after, 'createdAt 在合理范围');
}

// ── 清理 ──

fs.rmSync(tmpDir, { recursive: true, force: true });

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
