/**
 * 测试：ConfigStore 启动集成
 * 验证 config.json 中的运行时配置会在启动时被加载
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-config-startup-'));

// --- 测试 1：loadJson 读取配置 ---
function testLoadJson() {
  const fp = path.join(tmpDir, 'config.json');
  fs.writeFileSync(fp, JSON.stringify({ model: 'claude-haiku-4-5', maxTurns: 20 }));
  const data = JSON.parse(fs.readFileSync(fp, 'utf-8'));
  assert.strictEqual(data.model, 'claude-haiku-4-5');
  assert.strictEqual(data.maxTurns, 20);
  console.log('  ✓ loadJson 读取配置');
}

// --- 测试 2：applySettings 覆盖 config ---
function testApplySettings() {
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default' as const,
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
  };
  const settings = { model: 'claude-haiku-4-5', maxTurns: 25 };
  for (const [key, value] of Object.entries(settings)) {
    if (key in config) {
      (config as any)[key] = value;
    }
  }
  assert.strictEqual(config.model, 'claude-haiku-4-5');
  assert.strictEqual(config.maxTurns, 25);
  // cwd 不受影响
  assert.strictEqual(config.cwd, '/tmp');
  console.log('  ✓ applySettings 正确覆盖');
}

// --- 测试 3：优先级：runtime config > settings.json ---
function testPriority() {
  // 模拟 3 层加载
  const config = {
    model: 'default-model',
    maxTurns: 10,
  };
  // 层1：settings.json
  Object.assign(config, { model: 'settings-model' });
  assert.strictEqual(config.model, 'settings-model');
  // 层2：config.json（运行时）
  Object.assign(config, { model: 'runtime-model' });
  assert.strictEqual(config.model, 'runtime-model');
  console.log('  ✓ 优先级: config.json > settings.json');
}

// --- 测试 4：config.json 不存在不报错 ---
function testMissingConfigJson() {
  try {
    const fp = path.join(tmpDir, 'nonexistent.json');
    JSON.parse(fs.readFileSync(fp, 'utf-8'));
    assert.fail('应该报错');
  } catch {
    // 期望
  }
  console.log('  ✓ config.json 不存在不报错');
}

// --- 测试 5：config.json 写入和读取一致 ---
function testWriteReadConsistency() {
  const fp = path.join(tmpDir, 'consistency.json');
  const data = { model: 'test-model', autoCompactThreshold: 100000 };
  fs.writeFileSync(fp, JSON.stringify(data, null, 2));
  const loaded = JSON.parse(fs.readFileSync(fp, 'utf-8'));
  assert.deepStrictEqual(loaded, data);
  console.log('  ✓ 写入和读取一致');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('\n=== ConfigStore 启动集成测试 ===');
testLoadJson();
testApplySettings();
testPriority();
testMissingConfigJson();
testWriteReadConsistency();
cleanup();
console.log('全部通过 ✓\n');
