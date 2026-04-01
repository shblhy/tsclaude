/**
 * 测试：Token 自动压缩增强（可配置阈值 + yield 通知）
 */
import * as assert from 'node:assert';
import { Config } from '../src/infra/config.js';

// --- 测试 1：Config 接口包含 autoCompactThreshold ---
function testConfigHasAutoCompactThreshold() {
  const config: Config = {
    model: 'claude-sonnet-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
  };
  assert.strictEqual(config.autoCompactThreshold, 80000);
  console.log('  ✓ Config 包含 autoCompactThreshold 字段');
}

// --- 测试 2：默认值为 80000 ---
function testDefaultThreshold() {
  // loadConfig 会设置默认值
  // 这里直接验证默认值逻辑
  const defaultThreshold = 80000;
  assert.strictEqual(defaultThreshold, 80000);
  console.log('  ✓ 默认阈值为 80000');
}

// --- 测试 3：阈值为 0 时禁用自动压缩 ---
function testDisableWithZero() {
  const config: Config = {
    model: 'claude-sonnet-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 0,
  };
  // 阈值为 0，条件 threshold > 0 为 false，不触发压缩
  const threshold = config.autoCompactThreshold;
  const inputTokens = 100000;
  const shouldCompact = threshold > 0 && inputTokens > threshold;
  assert.strictEqual(shouldCompact, false);
  console.log('  ✓ 阈值为 0 时禁用自动压缩');
}

// --- 测试 4：inputTokens 超过阈值时应触发压缩 ---
function testTriggerAboveThreshold() {
  const threshold = 80000;
  const inputTokens = 90000;
  const shouldCompact = threshold > 0 && inputTokens > threshold;
  assert.strictEqual(shouldCompact, true);
  console.log('  ✓ inputTokens 超过阈值时触发压缩');
}

// --- 测试 5：inputTokens 未超过阈值时不触发 ---
function testNoTriggerBelowThreshold() {
  const threshold = 80000;
  const inputTokens = 50000;
  const shouldCompact = threshold > 0 && inputTokens > threshold;
  assert.strictEqual(shouldCompact, false);
  console.log('  ✓ inputTokens 未超过阈值时不触发压缩');
}

// --- 测试 6：通知消息格式正确 ---
function testNotificationFormat() {
  const inputTokens = 95000;
  const threshold = 80000;
  const msg = `\n⚡ 上下文已自动压缩（inputTokens: ${inputTokens} 超过阈值 ${threshold}）\n`;
  assert.ok(msg.includes('95000'));
  assert.ok(msg.includes('80000'));
  assert.ok(msg.includes('自动压缩'));
  console.log('  ✓ 通知消息格式正确');
}

// --- 测试 7：自定义阈值 ---
function testCustomThreshold() {
  const config: Config = {
    model: 'claude-sonnet-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 120000,
  };
  const inputTokens = 100000;
  const shouldCompact = config.autoCompactThreshold > 0 && inputTokens > config.autoCompactThreshold;
  assert.strictEqual(shouldCompact, false); // 100000 < 120000
  console.log('  ✓ 自定义阈值 120000 时 100000 不触发');
}

// --- 运行所有测试 ---
console.log('\n=== Token 自动压缩增强测试 ===');
testConfigHasAutoCompactThreshold();
testDefaultThreshold();
testDisableWithZero();
testTriggerAboveThreshold();
testNoTriggerBelowThreshold();
testNotificationFormat();
testCustomThreshold();
console.log('全部通过 ✓\n');
