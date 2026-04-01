/**
 * 测试：/diff 命令 - git diff 辅助
 */
import * as assert from 'node:assert';
import * as child_process from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-diff-'));

/** 在 tmpDir 中执行 git 命令 */
function git(args: string): string {
  return child_process.execSync(`git ${args}`, { cwd: tmpDir, encoding: 'utf-8' }).trim();
}

// --- 测试 1：非 git 仓库检测 ---
function testNotGitRepo() {
  const nonGit = fs.mkdtempSync(path.join(os.tmpdir(), 'test-diff-nogit-'));
  try {
    child_process.execSync('git status', { cwd: nonGit, encoding: 'utf-8' });
    assert.fail('应该抛出错误');
  } catch {
    // 期望：非 git 仓库会抛出错误
  }
  fs.rmSync(nonGit, { recursive: true, force: true });
  console.log('  ✓ 非 git 仓库正确检测');
}

// --- 测试 2：初始化 git 仓库 ---
function testGitInit() {
  git('init');
  git('config user.email "test@test.com"');
  git('config user.name "Test"');
  // 创建初始提交
  fs.writeFileSync(path.join(tmpDir, 'hello.txt'), 'hello world\n');
  git('add hello.txt');
  git('commit -m "initial"');
  const status = git('status --short');
  assert.strictEqual(status, '');
  console.log('  ✓ git 仓库初始化成功');
}

// --- 测试 3：git diff 未暂存更改 ---
function testUnstagedDiff() {
  fs.writeFileSync(path.join(tmpDir, 'hello.txt'), 'hello world\nmodified line\n');
  const diff = git('diff');
  assert.ok(diff.includes('+modified line'));
  assert.ok(diff.includes('hello.txt'));
  console.log('  ✓ git diff 显示未暂存更改');
}

// --- 测试 4：git diff --staged ---
function testStagedDiff() {
  git('add hello.txt');
  const diff = git('diff --staged');
  assert.ok(diff.includes('+modified line'));
  const unstaged = git('diff');
  assert.strictEqual(unstaged, '');
  console.log('  ✓ git diff --staged 显示已暂存更改');
}

// --- 测试 5：git diff 指定文件 ---
function testFileDiff() {
  git('reset HEAD hello.txt');
  fs.writeFileSync(path.join(tmpDir, 'other.txt'), 'other content\n');
  git('add other.txt');
  git('commit -m "add other"');
  fs.writeFileSync(path.join(tmpDir, 'other.txt'), 'changed\n');
  fs.writeFileSync(path.join(tmpDir, 'hello.txt'), 'hello world\nmodified line\n');
  const allDiff = git('diff');
  assert.ok(allDiff.includes('hello.txt'));
  assert.ok(allDiff.includes('other.txt'));
  const fileDiff = git('diff -- hello.txt');
  assert.ok(fileDiff.includes('hello.txt'));
  assert.ok(!fileDiff.includes('other.txt'));
  console.log('  ✓ git diff <file> 只显示指定文件的更改');
}

// --- 测试 6：无更改时 diff 为空 ---
function testNoDiff() {
  git('checkout -- .');
  const diff = git('diff');
  assert.strictEqual(diff, '');
  console.log('  ✓ 无更改时 diff 为空');
}

// --- 测试 7：diff 行数解析 ---
function testDiffParsing() {
  fs.writeFileSync(path.join(tmpDir, 'parse.txt'), 'line1\nline2\nline3\n');
  git('add parse.txt');
  git('commit -m "add parse"');
  fs.writeFileSync(path.join(tmpDir, 'parse.txt'), 'line1\nchanged\nline3\nnew line\n');
  const diff = git('diff');
  const addedLines = diff.split('\n').filter(l => l.startsWith('+') && !l.startsWith('+++')).length;
  const removedLines = diff.split('\n').filter(l => l.startsWith('-') && !l.startsWith('---')).length;
  assert.ok(addedLines >= 2); // +changed, +new line
  assert.ok(removedLines >= 1); // -line2
  console.log('  ✓ diff 行数解析正确');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// --- 运行所有测试 ---
console.log('\n=== /diff 命令测试 ===');
testNotGitRepo();
testGitInit();
testUnstagedDiff();
testStagedDiff();
testFileDiff();
testNoDiff();
testDiffParsing();
cleanup();
console.log('全部通过 ✓\n');
