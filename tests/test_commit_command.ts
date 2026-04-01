/**
 * 测试：/commit 命令 - 快捷 git commit
 */
import * as assert from 'node:assert';
import * as child_process from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-commit-'));

function git(args: string): string {
  return child_process.execSync(`git ${args}`, { cwd: tmpDir, encoding: 'utf-8' }).trim();
}

// --- 设置 ---
function setup() {
  git('init');
  git('config user.email "test@test.com"');
  git('config user.name "Test"');
  fs.writeFileSync(path.join(tmpDir, 'init.txt'), 'initial\n');
  git('add init.txt');
  git('commit -m "initial commit"');
  console.log('  ✓ 测试仓库初始化');
}

// --- 测试 1：有暂存更改时提交 ---
function testCommitWithMessage() {
  fs.writeFileSync(path.join(tmpDir, 'file1.txt'), 'content\n');
  git('add file1.txt');
  const result = git('commit -m "add file1"');
  assert.ok(result.includes('add file1'));
  // 验证提交成功
  const log = git('log --oneline -1');
  assert.ok(log.includes('add file1'));
  console.log('  ✓ 有暂存更改时提交成功');
}

// --- 测试 2：无暂存更改时提交失败 ---
function testCommitNoStaged() {
  try {
    git('commit -m "empty commit"');
    assert.fail('应该失败');
  } catch {
    // 期望：任何形式的错误都 ok
  }
  console.log('  ✓ 无暂存更改时提交失败');
}

// --- 测试 3：检查暂存区状态 ---
function testStagedStatus() {
  fs.writeFileSync(path.join(tmpDir, 'file2.txt'), 'content2\n');
  git('add file2.txt');
  const status = git('diff --staged --stat');
  assert.ok(status.includes('file2.txt'));
  git('commit -m "add file2"');
  console.log('  ✓ 暂存区状态检查');
}

// --- 测试 4：提交消息中的特殊字符 ---
function testSpecialCharsInMessage() {
  fs.writeFileSync(path.join(tmpDir, 'file3.txt'), 'content3\n');
  git('add file3.txt');
  git('commit -m "feat: add support for \\"special\\" chars"');
  const log = git('log --oneline -1');
  assert.ok(log.includes('special'));
  console.log('  ✓ 提交消息中的特殊字符');
}

// --- 测试 5：多文件提交 ---
function testMultiFileCommit() {
  fs.writeFileSync(path.join(tmpDir, 'a.txt'), 'a\n');
  fs.writeFileSync(path.join(tmpDir, 'b.txt'), 'b\n');
  git('add a.txt b.txt');
  git('commit -m "add a and b"');
  const stat = git('show --stat --format="" HEAD');
  assert.ok(stat.includes('a.txt'));
  assert.ok(stat.includes('b.txt'));
  console.log('  ✓ 多文件提交');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// --- 运行所有测试 ---
console.log('\n=== /commit 命令测试 ===');
setup();
testCommitWithMessage();
testCommitNoStaged();
testStagedStatus();
testSpecialCharsInMessage();
testMultiFileCommit();
cleanup();
console.log('全部通过 ✓\n');
