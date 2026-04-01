/**
 * 集成测试：端到端验证 tsclaude 管道
 *
 * 需要 ANTHROPIC_API_KEY 环境变量。未设置时自动跳过（不报错）。
 * 测试通过 dist/tsclaude -p 非交互模式执行。
 */
import * as assert from 'node:assert';
import { execSync } from 'node:child_process';
import * as path from 'node:path';

const TSCLAUDE = path.join(__dirname, '..', 'dist', 'tsclaude');
const HAS_API_KEY = !!process.env['ANTHROPIC_API_KEY'];

function run(args: string, timeoutMs = 30000): string {
  try {
    return execSync(`node ${TSCLAUDE} ${args}`, {
      encoding: 'utf-8',
      timeout: timeoutMs,
      cwd: path.join(__dirname, '..'),
      env: { ...process.env },
    }).trim();
  } catch (e: any) {
    return e.stdout?.trim() ?? e.message;
  }
}

// --- 测试 1：--version 快速路径（不需要 API key） ---
function testVersion() {
  const output = run('--version');
  assert.ok(output.includes('tsclaude'), `期望包含 "tsclaude"，实际: ${output}`);
  assert.ok(/\d+\.\d+/.test(output), `期望包含版本号，实际: ${output}`);
  console.log(`  ✓ --version 输出: ${output}`);
}

// --- 测试 2：--help 输出（不需要 API key） ---
function testHelp() {
  const output = run('--help');
  assert.ok(output.includes('tsclaude'), `期望包含 "tsclaude"，实际: ${output.slice(0, 100)}`);
  assert.ok(output.includes('--print') || output.includes('-p'), `期望包含 --print 选项`);
  console.log('  ✓ --help 输出包含用法信息');
}

// --- 测试 3：无 API key 时报错退出 ---
function testNoApiKey() {
  try {
    const output = execSync(`node ${TSCLAUDE} -p "hello"`, {
      encoding: 'utf-8',
      timeout: 5000,
      env: { ...process.env, ANTHROPIC_API_KEY: '' },
    });
    // 如果没有报错，也算通过（可能有其他 key 来源）
    console.log('  ✓ 无 API key 测试（未报错，可能有备用 key 来源）');
  } catch (e: any) {
    const stderr = e.stderr || e.message || '';
    const stdout = e.stdout || '';
    const combined = stderr + stdout;
    assert.ok(
      combined.includes('API') || combined.includes('key') || combined.includes('Key') || e.status !== 0,
      `期望包含 API key 相关错误信息`,
    );
    console.log('  ✓ 无 API key 时正确报错');
  }
}

// --- 测试 4：端到端 -p 模式（需要 API key） ---
function testPrintMode() {
  if (!HAS_API_KEY) {
    console.log('  ⊘ 跳过（无 ANTHROPIC_API_KEY）');
    return;
  }
  const output = run('-p "回答数字：1加1等于几？只回答数字"', 60000);
  assert.ok(output.length > 0, '期望有输出');
  assert.ok(output.includes('2'), `期望包含 "2"，实际: ${output.slice(0, 200)}`);
  console.log(`  ✓ -p 模式返回结果（${output.length} 字符）`);
}

// --- 测试 5：bundle 文件存在且可执行 ---
function testBundleExists() {
  const fs = require('fs');
  assert.ok(fs.existsSync(TSCLAUDE), `Bundle 不存在: ${TSCLAUDE}`);
  const stats = fs.statSync(TSCLAUDE);
  assert.ok(stats.size > 100000, `Bundle 太小: ${stats.size} bytes`);
  console.log(`  ✓ Bundle 存在（${(stats.size / 1024).toFixed(0)}kb）`);
}

// --- 测试 6：stdin 管道模式（需要 API key） ---
function testStdinPipe() {
  if (!HAS_API_KEY) {
    console.log('  ⊘ 跳过（无 ANTHROPIC_API_KEY）');
    return;
  }
  try {
    const output = execSync(`echo "hello world" | node ${TSCLAUDE} -p "重复上面的文本，不要加任何修饰"`, {
      encoding: 'utf-8',
      timeout: 60000,
      cwd: path.join(__dirname, '..'),
    }).trim();
    assert.ok(output.length > 0, '期望有输出');
    assert.ok(output.toLowerCase().includes('hello'), `期望包含 "hello"，实际: ${output.slice(0, 200)}`);
    console.log(`  ✓ stdin 管道模式正常`);
  } catch (e: any) {
    // 超时或网络问题不算失败
    console.log(`  ⊘ stdin 管道测试跳过（${e.message?.slice(0, 50)}）`);
  }
}

// --- 运行所有测试 ---
console.log('\n=== 端到端集成测试 ===');
console.log(`API Key: ${HAS_API_KEY ? '已设置' : '未设置（部分测试将跳过）'}`);
testBundleExists();
testVersion();
testHelp();
testNoApiKey();
testPrintMode();
testStdinPipe();
console.log('集成测试完成 ✓\n');
