/**
 * 测试：/alias 命令 + AliasStore
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { AliasStore } from '../src/ui/alias_store.js';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-alias-'));

// --- 测试 1：基本 add/get ---
function testAddGet() {
  const store = new AliasStore(path.join(tmpDir, 'a1.json'));
  store.add('ll', '/run list.txt');
  assert.strictEqual(store.get('ll'), '/run list.txt');
  console.log('  ✓ add/get 基本操作');
}

// --- 测试 2：list ---
function testList() {
  const store = new AliasStore(path.join(tmpDir, 'a2.json'));
  store.add('ll', '/run list.txt');
  store.add('st', '/status');
  const list = store.list();
  assert.strictEqual(list.length, 2);
  assert.deepStrictEqual(list[0], ['ll', '/run list.txt']);
  assert.deepStrictEqual(list[1], ['st', '/status']);
  console.log('  ✓ list 返回所有别名');
}

// --- 测试 3：remove ---
function testRemove() {
  const store = new AliasStore(path.join(tmpDir, 'a3.json'));
  store.add('ll', '/run list.txt');
  assert.strictEqual(store.remove('ll'), true);
  assert.strictEqual(store.get('ll'), undefined);
  assert.strictEqual(store.remove('nonexistent'), false);
  console.log('  ✓ remove 正确删除别名');
}

// --- 测试 4：持久化 ---
function testPersistence() {
  const fp = path.join(tmpDir, 'a4.json');
  const store1 = new AliasStore(fp);
  store1.add('ll', '/run list.txt');
  store1.add('st', '/status');

  // 重新加载
  const store2 = new AliasStore(fp);
  assert.strictEqual(store2.get('ll'), '/run list.txt');
  assert.strictEqual(store2.get('st'), '/status');
  assert.strictEqual(store2.size(), 2);
  console.log('  ✓ 持久化到文件并正确加载');
}

// --- 测试 5：空文件加载 ---
function testEmptyLoad() {
  const store = new AliasStore(path.join(tmpDir, 'nonexistent.json'));
  assert.strictEqual(store.size(), 0);
  assert.strictEqual(store.get('anything'), undefined);
  console.log('  ✓ 空文件加载不报错');
}

// --- 测试 6：覆盖已有别名 ---
function testOverwrite() {
  const store = new AliasStore(path.join(tmpDir, 'a6.json'));
  store.add('ll', '/run old.txt');
  store.add('ll', '/run new.txt');
  assert.strictEqual(store.get('ll'), '/run new.txt');
  assert.strictEqual(store.size(), 1);
  console.log('  ✓ 覆盖已有别名');
}

// --- 测试 7：别名参数解析 ---
function testArgParsing() {
  // 模拟 /alias add ll "/run list.txt" 的解析
  const arg = 'add ll "/run list.txt"';
  const rest = arg.slice(4).trim();
  const spaceIdx = rest.indexOf(' ');
  const name = rest.slice(0, spaceIdx);
  let command = rest.slice(spaceIdx + 1).trim();
  if (command.startsWith('"') && command.endsWith('"')) {
    command = command.slice(1, -1);
  }
  assert.strictEqual(name, 'll');
  assert.strictEqual(command, '/run list.txt');
  console.log('  ✓ 别名参数解析（带引号）');
}

// --- 测试 8：别名展开逻辑 ---
function testAliasExpansion() {
  const store = new AliasStore(path.join(tmpDir, 'a8.json'));
  store.add('st', '/status');
  // 模拟 handleCommand 中的 default 分支
  const cmd = '/st';
  const name = cmd.split(' ')[0];
  const aliasCmd = store.get(name.slice(1)); // 去掉 /
  assert.strictEqual(aliasCmd, '/status');
  console.log('  ✓ 别名展开逻辑正确');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// --- 运行所有测试 ---
console.log('\n=== /alias 命令测试 ===');
testAddGet();
testList();
testRemove();
testPersistence();
testEmptyLoad();
testOverwrite();
testArgParsing();
testAliasExpansion();
cleanup();
console.log('全部通过 ✓\n');
