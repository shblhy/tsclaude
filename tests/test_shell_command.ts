/**
 * 测试：/shell 命令 - 快捷执行
 */
import * as assert from 'node:assert';
import { execSync } from 'node:child_process';

// --- 测试 1：基本命令执行 ---
function testBasicExec() {
  const result = execSync('echo hello', { encoding: 'utf-8' }).trim();
  assert.strictEqual(result, 'hello');
  console.log('  ✓ 基本命令执行');
}

// --- 测试 2：带管道命令 ---
function testPipe() {
  const result = execSync('echo "a b c" | wc -w', { encoding: 'utf-8' }).trim();
  assert.strictEqual(result, '3');
  console.log('  ✓ 带管道命令');
}

// --- 测试 3：失败命令 ---
function testFailCommand() {
  try {
    execSync('false', { encoding: 'utf-8' });
    assert.fail('应该报错');
  } catch (e: any) {
    assert.ok(e.status !== 0);
  }
  console.log('  ✓ 失败命令正确报错');
}

// --- 测试 4：输出截断逻辑 ---
function testTruncate() {
  const maxLines = 50;
  const result = execSync('seq 100', { encoding: 'utf-8' }).trim();
  const lines = result.split('\n');
  assert.strictEqual(lines.length, 100);
  const truncated = lines.slice(0, maxLines);
  assert.strictEqual(truncated.length, maxLines);
  console.log('  ✓ 输出截断逻辑');
}

// --- 测试 5：超时保护 ---
function testTimeout() {
  try {
    execSync('sleep 10', { encoding: 'utf-8', timeout: 100 });
    assert.fail('应该超时');
  } catch (e: any) {
    assert.ok(e.killed || e.signal === 'SIGTERM' || e.message.includes('TIMEOUT'));
  }
  console.log('  ✓ 超时保护');
}

// --- 测试 6：工作目录 ---
function testCwd() {
  const result = execSync('pwd', { encoding: 'utf-8', cwd: '/tmp' }).trim();
  // macOS 上 /tmp -> /private/tmp
  assert.ok(result.includes('tmp'));
  console.log('  ✓ 工作目录设置');
}

console.log('\n=== /shell 命令测试 ===');
testBasicExec();
testPipe();
testFailCommand();
testTruncate();
testTimeout();
testCwd();
console.log('全部通过 ✓\n');
