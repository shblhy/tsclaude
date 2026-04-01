/**
 * 测试：/branch 命令 - git 分支管理
 */
import * as assert from 'node:assert';
import * as child_process from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-branch-'));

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
  git('commit -m "initial"');
  console.log('  ✓ 测试仓库初始化');
}

// --- 测试 1：列出分支 ---
function testListBranches() {
  const branches = git('branch');
  assert.ok(branches.includes('main') || branches.includes('master'));
  console.log('  ✓ 列出本地分支');
}

// --- 测试 2：创建新分支 ---
function testCreateBranch() {
  git('checkout -b feature-1');
  const current = git('rev-parse --abbrev-ref HEAD');
  assert.strictEqual(current, 'feature-1');
  console.log('  ✓ 创建新分支');
}

// --- 测试 3：切换分支 ---
function testSwitchBranch() {
  git('checkout main || git checkout master');
  const current = git('rev-parse --abbrev-ref HEAD');
  assert.ok(current === 'main' || current === 'master');
  console.log('  ✓ 切换分支');
}

// --- 测试 4：删除分支 ---
function testDeleteBranch() {
  git('branch -d feature-1');
  const branches = git('branch');
  assert.ok(!branches.includes('feature-1'));
  console.log('  ✓ 删除分支');
}

// --- 测试 5：当前分支检测 ---
function testCurrentBranch() {
  const current = git('rev-parse --abbrev-ref HEAD');
  assert.ok(typeof current === 'string' && current.length > 0);
  console.log('  ✓ 当前分支检测');
}

// --- 测试 6：创建带提交的分支 ---
function testBranchWithCommit() {
  git('checkout -b feature-2');
  fs.writeFileSync(path.join(tmpDir, 'feature.txt'), 'feature\n');
  git('add feature.txt');
  git('commit -m "add feature"');
  const log = git('log --oneline');
  assert.ok(log.includes('add feature'));
  git('checkout main || git checkout master');
  console.log('  ✓ 创建带提交的分支');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// --- 运行所有测试 ---
console.log('\n=== /branch 命令测试 ===');
setup();
testListBranches();
testCreateBranch();
testSwitchBranch();
testDeleteBranch();
testCurrentBranch();
testBranchWithCommit();
cleanup();
console.log('全部通过 ✓\n');
