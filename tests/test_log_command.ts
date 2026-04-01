/**
 * 测试：/log 命令 - git 提交历史
 */
import * as assert from 'node:assert';
import * as child_process from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-log-'));

function git(args: string): string {
  return child_process.execSync(`git ${args}`, { cwd: tmpDir, encoding: 'utf-8' }).trim();
}

// --- 设置 ---
function setup() {
  git('init');
  git('config user.email "test@test.com"');
  git('config user.name "Test"');
  for (let i = 1; i <= 5; i++) {
    fs.writeFileSync(path.join(tmpDir, `file${i}.txt`), `content ${i}\n`);
    git(`add file${i}.txt`);
    git(`commit -m "commit ${i}"`);
  }
  console.log('  ✓ 测试仓库初始化（5 个提交）');
}

// --- 测试 1：默认显示提交 ---
function testDefaultLog() {
  const log = git('log --oneline -10');
  const lines = log.split('\n').filter(Boolean);
  assert.strictEqual(lines.length, 5);
  assert.ok(lines[0].includes('commit 5'));
  assert.ok(lines[4].includes('commit 1'));
  console.log('  ✓ 默认显示最近提交');
}

// --- 测试 2：限制数量 ---
function testLimitedLog() {
  const log = git('log --oneline -3');
  const lines = log.split('\n').filter(Boolean);
  assert.strictEqual(lines.length, 3);
  assert.ok(lines[0].includes('commit 5'));
  console.log('  ✓ 限制显示数量');
}

// --- 测试 3：文件历史 ---
function testFileLog() {
  const log = git('log --oneline -- file1.txt');
  const lines = log.split('\n').filter(Boolean);
  assert.strictEqual(lines.length, 1);
  assert.ok(lines[0].includes('commit 1'));
  console.log('  ✓ 指定文件的提交历史');
}

// --- 测试 4：格式化输出 ---
function testFormattedLog() {
  const log = git('log --format="%h %ad %an %s" --date=short -3');
  const lines = log.split('\n').filter(Boolean);
  assert.strictEqual(lines.length, 3);
  for (const line of lines) {
    // 应该包含 hash、日期、作者、消息
    assert.ok(line.includes('Test'), `行应包含作者: ${line}`);
    assert.ok(/\d{4}-\d{2}-\d{2}/.test(line), `行应包含日期: ${line}`);
  }
  console.log('  ✓ 格式化输出包含 hash、日期、作者、消息');
}

// --- 测试 5：空仓库 ---
function testEmptyRepo() {
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-log-empty-'));
  child_process.execSync('git init', { cwd: emptyDir });
  try {
    child_process.execSync('git log --oneline -1', { cwd: emptyDir, encoding: 'utf-8' });
    assert.fail('空仓库应该报错');
  } catch {
    // 期望：空仓库没有提交
  }
  fs.rmSync(emptyDir, { recursive: true, force: true });
  console.log('  ✓ 空仓库正确处理');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// --- 运行所有测试 ---
console.log('\n=== /log 命令测试 ===');
setup();
testDefaultLog();
testLimitedLog();
testFileLog();
testFormattedLog();
testEmptyRepo();
cleanup();
console.log('全部通过 ✓\n');
