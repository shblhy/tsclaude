/**
 * 测试：todo_store - 待办存储
 *
 * Cycle 85：add、list、markDone、remove、size、pending、持久化
 */

import { TodoStore } from '../src/ui/todo_store.js';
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

const tmpDir = path.join(os.tmpdir(), `test-todo-${Date.now()}`);
fs.mkdirSync(tmpDir, { recursive: true });

function tmpFile(): string {
  return path.join(tmpDir, `todos-${Math.random().toString(36).slice(2)}.json`);
}

// ── add/list ──

console.log('add/list');

{
  const store = new TodoStore(tmpFile());
  store.add('task 1');
  store.add('task 2');

  const items = store.list();
  assertEq(items.length, 2, '2 个待办');
  assertEq(items[0].text, 'task 1', '第一个');
  assertEq(items[1].text, 'task 2', '第二个');
  assertEq(items[0].done, false, '初始未完成');
}

// ── markDone ──

console.log('markDone');

{
  const store = new TodoStore(tmpFile());
  store.add('a');
  store.add('b');

  assertEq(store.markDone(0), true, '标记成功');
  assertEq(store.list()[0].done, true, '已标记完成');
  assertEq(store.list()[1].done, false, '其他不变');

  assertEq(store.markDone(-1), false, '越界返回 false');
  assertEq(store.markDone(99), false, '越界返回 false');
}

// ── remove ──

console.log('remove');

{
  const store = new TodoStore(tmpFile());
  store.add('x');
  store.add('y');

  assertEq(store.remove(0), true, '删除成功');
  assertEq(store.size(), 1, '剩 1 个');
  assertEq(store.list()[0].text, 'y', '第一个被删');

  assertEq(store.remove(-1), false, '越界 false');
  assertEq(store.remove(99), false, '越界 false');
}

// ── size/pending ──

console.log('size/pending');

{
  const store = new TodoStore(tmpFile());
  assertEq(store.size(), 0, '初始 0');
  assertEq(store.pending(), 0, '初始 pending 0');

  store.add('a');
  store.add('b');
  store.add('c');
  assertEq(store.size(), 3, 'size 3');
  assertEq(store.pending(), 3, 'pending 3');

  store.markDone(1);
  assertEq(store.pending(), 2, '完成一个后 pending 2');
}

// ── 持久化 ──

console.log('持久化');

{
  const file = tmpFile();
  const store1 = new TodoStore(file);
  store1.add('persistent');
  store1.markDone(0);

  const store2 = new TodoStore(file);
  assertEq(store2.size(), 1, '加载后 size 1');
  assertEq(store2.list()[0].text, 'persistent', '加载内容');
  assertEq(store2.list()[0].done, true, '加载状态');
}

// ── createdAt ──

console.log('createdAt');

{
  const store = new TodoStore(tmpFile());
  const before = Date.now();
  store.add('timed');
  const after = Date.now();

  const item = store.list()[0];
  assert(item.createdAt >= before && item.createdAt <= after, 'createdAt 合理');
}

// ── 清理 ──

fs.rmSync(tmpDir, { recursive: true, force: true });

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
