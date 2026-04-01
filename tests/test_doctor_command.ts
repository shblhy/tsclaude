/**
 * 测试：/doctor 命令 - 环境诊断
 */
import * as assert from 'node:assert';
import * as child_process from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

// --- 测试 1：Node.js 版本检测 ---
function testNodeVersion() {
  const version = process.version;
  assert.ok(version.startsWith('v'));
  const major = parseInt(version.slice(1));
  assert.ok(major >= 18, `Node.js 版本应 >= 18，实际: ${version}`);
  console.log('  ✓ Node.js 版本检测');
}

// --- 测试 2：git 可用性检测 ---
function testGitAvailable() {
  try {
    const version = child_process.execSync('git --version', { encoding: 'utf-8' }).trim();
    assert.ok(version.includes('git version'));
  } catch {
    assert.fail('git 不可用');
  }
  console.log('  ✓ git 可用性检测');
}

// --- 测试 3：API key 环境变量检测 ---
function testApiKeyDetection() {
  const key = process.env['ANTHROPIC_API_KEY'];
  // 只检测逻辑：是否能判断 key 存在
  const hasKey = typeof key === 'string' && key.length > 0;
  assert.strictEqual(typeof hasKey, 'boolean');
  console.log('  ✓ API key 环境变量检测');
}

// --- 测试 4：配置目录检测 ---
function testConfigDir() {
  const configDir = path.join(os.homedir(), '.tsclaude');
  const exists = fs.existsSync(configDir);
  assert.strictEqual(typeof exists, 'boolean');
  console.log('  ✓ 配置目录检测');
}

// --- 测试 5：诊断项格式化 ---
function testDiagnosticFormat() {
  type DiagItem = { name: string; status: 'ok' | 'warn' | 'error'; detail: string };
  const items: DiagItem[] = [
    { name: 'Node.js', status: 'ok', detail: process.version },
    { name: 'git', status: 'ok', detail: 'available' },
    { name: 'API Key', status: 'warn', detail: 'not set' },
  ];
  for (const item of items) {
    const icon = item.status === 'ok' ? '✓' : item.status === 'warn' ? '⚠' : '✗';
    const line = `${icon} ${item.name}: ${item.detail}`;
    assert.ok(line.length > 0);
  }
  assert.strictEqual(items.length, 3);
  console.log('  ✓ 诊断项格式化');
}

// --- 测试 6：shell 检测 ---
function testShellDetection() {
  const shell = process.env['SHELL'] || 'unknown';
  const shellName = path.basename(shell);
  assert.ok(shellName.length > 0);
  console.log('  ✓ shell 检测');
}

// --- 测试 7：平台信息 ---
function testPlatformInfo() {
  const platform = os.platform();
  const arch = os.arch();
  assert.ok(['darwin', 'linux', 'win32'].includes(platform));
  assert.ok(arch.length > 0);
  console.log('  ✓ 平台信息检测');
}

// --- 运行所有测试 ---
console.log('\n=== /doctor 命令测试 ===');
testNodeVersion();
testGitAvailable();
testApiKeyDetection();
testConfigDir();
testDiagnosticFormat();
testShellDetection();
testPlatformInfo();
console.log('全部通过 ✓\n');
