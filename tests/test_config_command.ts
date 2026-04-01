/**
 * 测试：/config 命令 + ConfigStore 运行时配置管理
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { ConfigStore } from '../src/infra/config_store.js';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-config-'));

// --- 测试 1：默认配置为空 ---
function testEmptyDefaults() {
  const store = new ConfigStore(path.join(tmpDir, 'c1.json'));
  assert.strictEqual(store.size(), 0);
  assert.strictEqual(store.get('model'), undefined);
  console.log('  ✓ 空文件加载不报错');
}

// --- 测试 2：set/get ---
function testSetGet() {
  const store = new ConfigStore(path.join(tmpDir, 'c2.json'));
  store.set('model', 'claude-haiku-4-5');
  assert.strictEqual(store.get('model'), 'claude-haiku-4-5');
  store.set('maxTurns', 20);
  assert.strictEqual(store.get('maxTurns'), 20);
  console.log('  ✓ set/get 基本操作');
}

// --- 测试 3：list 返回所有配置 ---
function testList() {
  const store = new ConfigStore(path.join(tmpDir, 'c3.json'));
  store.set('model', 'claude-haiku-4-5');
  store.set('maxTurns', 15);
  const list = store.list();
  assert.strictEqual(list.length, 2);
  assert.deepStrictEqual(list[0], ['model', 'claude-haiku-4-5']);
  assert.deepStrictEqual(list[1], ['maxTurns', 15]);
  console.log('  ✓ list 返回所有配置');
}

// --- 测试 4：remove ---
function testRemove() {
  const store = new ConfigStore(path.join(tmpDir, 'c4.json'));
  store.set('model', 'claude-haiku-4-5');
  assert.strictEqual(store.remove('model'), true);
  assert.strictEqual(store.get('model'), undefined);
  assert.strictEqual(store.remove('nonexistent'), false);
  console.log('  ✓ remove 正确删除配置');
}

// --- 测试 5：持久化 ---
function testPersistence() {
  const fp = path.join(tmpDir, 'c5.json');
  const store1 = new ConfigStore(fp);
  store1.set('model', 'claude-sonnet-4-6');
  store1.set('maxTurns', 25);

  // 重新加载
  const store2 = new ConfigStore(fp);
  assert.strictEqual(store2.get('model'), 'claude-sonnet-4-6');
  assert.strictEqual(store2.get('maxTurns'), 25);
  assert.strictEqual(store2.size(), 2);
  console.log('  ✓ 持久化到文件并正确加载');
}

// --- 测试 6：applyTo 应用到 Config 对象 ---
function testApplyTo() {
  const store = new ConfigStore(path.join(tmpDir, 'c6.json'));
  store.set('model', 'claude-haiku-4-5');
  store.set('maxTurns', 30);
  store.set('autoCompactThreshold', 100000);

  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default' as const,
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
  };

  store.applyTo(config);
  assert.strictEqual(config.model, 'claude-haiku-4-5');
  assert.strictEqual(config.maxTurns, 30);
  assert.strictEqual(config.autoCompactThreshold, 100000);
  // cwd 不应被覆盖
  assert.strictEqual(config.cwd, '/tmp');
  console.log('  ✓ applyTo 正确应用到 Config 对象');
}

// --- 测试 7：覆盖已有配置 ---
function testOverwrite() {
  const store = new ConfigStore(path.join(tmpDir, 'c7.json'));
  store.set('model', 'old-model');
  store.set('model', 'new-model');
  assert.strictEqual(store.get('model'), 'new-model');
  assert.strictEqual(store.size(), 1);
  console.log('  ✓ 覆盖已有配置');
}

// --- 测试 8：类型转换（set 时数字和布尔） ---
function testTypeConversion() {
  const store = new ConfigStore(path.join(tmpDir, 'c8.json'));
  // 模拟 CLI 输入字符串
  store.setFromString('maxTurns', '20');
  assert.strictEqual(store.get('maxTurns'), 20);
  store.setFromString('autoCompactThreshold', '0');
  assert.strictEqual(store.get('autoCompactThreshold'), 0);
  store.setFromString('model', 'claude-haiku-4-5');
  assert.strictEqual(store.get('model'), 'claude-haiku-4-5');
  console.log('  ✓ 类型转换正确');
}

// --- 测试 9：CONFIGURABLE_KEYS 限制可配置项 ---
function testConfigurableKeys() {
  const store = new ConfigStore(path.join(tmpDir, 'c9.json'));
  const keys = store.configurableKeys();
  assert.ok(keys.includes('model'));
  assert.ok(keys.includes('maxTurns'));
  assert.ok(keys.includes('autoCompactThreshold'));
  assert.ok(keys.includes('permissionMode'));
  // cwd 不应在可配置列表中
  assert.ok(!keys.includes('cwd'));
  assert.ok(!keys.includes('noTools'));
  console.log('  ✓ configurableKeys 返回正确的可配置项');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// --- 运行所有测试 ---
console.log('\n=== /config 命令测试 ===');
testEmptyDefaults();
testSetGet();
testList();
testRemove();
testPersistence();
testApplyTo();
testOverwrite();
testTypeConversion();
testConfigurableKeys();
cleanup();
console.log('全部通过 ✓\n');
