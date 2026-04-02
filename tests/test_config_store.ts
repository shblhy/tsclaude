/**
 * 测试：config_store - 运行时配置存储
 *
 * Cycle 71：set/get、setFromString、remove、list、持久化、applyTo
 */

import { ConfigStore } from '../src/infra/config_store.js';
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

const tmpDir = path.join(os.tmpdir(), `test-config-store-${Date.now()}`);
fs.mkdirSync(tmpDir, { recursive: true });

function tmpFile(): string {
  return path.join(tmpDir, `config-${Math.random().toString(36).slice(2)}.json`);
}

// ── 基本 set/get ──

console.log('基本 set/get');

{
  const store = new ConfigStore(tmpFile());
  store.set('model', 'claude-3');
  assertEq(store.get('model'), 'claude-3', 'get 返回设置的值');
  assertEq(store.get('nonexistent'), undefined, '不存在返回 undefined');
}

// ── setFromString 类型转换 ──

console.log('setFromString');

{
  const store = new ConfigStore(tmpFile());

  store.setFromString('maxTurns', '10');
  assertEq(store.get('maxTurns'), 10, 'number 类型转换');

  store.setFromString('model', 'gpt-4');
  assertEq(store.get('model'), 'gpt-4', 'string 类型保持');

  store.setFromString('temperature', '0.7');
  assertEq(store.get('temperature'), 0.7, 'float 类型转换');
}

// ── remove ──

console.log('remove');

{
  const store = new ConfigStore(tmpFile());
  store.set('key', 'value');
  assertEq(store.remove('key'), true, '删除成功');
  assertEq(store.get('key'), undefined, '删除后不存在');
  assertEq(store.remove('key'), false, '重复删除返回 false');
}

// ── list ──

console.log('list');

{
  const store = new ConfigStore(tmpFile());
  store.set('a', 1);
  store.set('b', 'two');

  const entries = store.list();
  assertEq(entries.length, 2, '2 个条目');
  assert(entries.some(([k]) => k === 'a'), '包含 a');
  assert(entries.some(([k]) => k === 'b'), '包含 b');
}

// ── size ──

console.log('size');

{
  const store = new ConfigStore(tmpFile());
  assertEq(store.size(), 0, '初始 size=0');
  store.set('x', 1);
  store.set('y', 2);
  assertEq(store.size(), 2, 'size=2');
}

// ── 持久化 ──

console.log('持久化');

{
  const file = tmpFile();
  const store1 = new ConfigStore(file);
  store1.set('model', 'claude-opus');
  store1.set('maxTurns', 5);

  const store2 = new ConfigStore(file);
  assertEq(store2.get('model'), 'claude-opus', '加载 model');
  assertEq(store2.get('maxTurns'), 5, '加载 maxTurns');
}

// ── configurableKeys ──

console.log('configurableKeys');

{
  const store = new ConfigStore(tmpFile());
  const keys = store.configurableKeys();
  assert(keys.includes('model'), '包含 model');
  assert(keys.includes('maxTurns'), '包含 maxTurns');
  assert(keys.includes('temperature'), '包含 temperature');
  assert(keys.length > 0, '有可配置的 key');
}

// ── applyTo ──

console.log('applyTo');

{
  const store = new ConfigStore(tmpFile());
  store.set('model', 'custom-model');
  store.set('maxTurns', 20);

  const config: any = {
    model: 'default',
    cwd: '/home',
    maxTurns: 5,
    permissionMode: 'default',
  };

  store.applyTo(config);
  assertEq(config.model, 'custom-model', 'applyTo 覆盖 model');
  assertEq(config.maxTurns, 20, 'applyTo 覆盖 maxTurns');
  assertEq(config.cwd, '/home', 'cwd 不被覆盖');
}

// ── 覆盖更新 ──

console.log('覆盖更新');

{
  const store = new ConfigStore(tmpFile());
  store.set('model', 'v1');
  store.set('model', 'v2');
  assertEq(store.get('model'), 'v2', '覆盖为新值');
  assertEq(store.size(), 1, '覆盖不增加 size');
}

// ── 清理 ──

fs.rmSync(tmpDir, { recursive: true, force: true });

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
