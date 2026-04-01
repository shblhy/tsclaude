/**
 * 测试：/stash 命令 - git stash 管理
 */
import * as assert from 'node:assert';
import * as child_process from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-stash-'));

function git(args: string): string {
  return child_process.execSync(`git ${args}`, { cwd: tmpDir, encoding: 'utf-8' }).trim();
}

function setup() {
  git('init');
  git('config user.email "test@test.com"');
  git('config user.name "Test"');
  fs.writeFileSync(path.join(tmpDir, 'init.txt'), 'initial\n');
  git('add init.txt');
  git('commit -m "initial"');
  console.log('  ✓ 测试仓库初始化');
}

// --- 测试 1：空 stash 列表 ---
function testEmptyStashList() {
  const list = git('stash list');
  assert.strictEqual(list, '');
  console.log('  ✓ 空 stash 列表');
}

// --- 测试 2：stash 保存 ---
function testStashSave() {
  fs.writeFileSync(path.join(tmpDir, 'init.txt'), 'modified\n');
  git('stash');
  const content = fs.readFileSync(path.join(tmpDir, 'init.txt'), 'utf-8');
  assert.strictEqual(content, 'initial\n'); // 恢复到原始状态
  const list = git('stash list');
  assert.ok(list.includes('stash@{0}'));
  console.log('  ✓ stash 保存');
}

// --- 测试 3：stash pop ---
function testStashPop() {
  git('stash pop');
  const content = fs.readFileSync(path.join(tmpDir, 'init.txt'), 'utf-8');
  assert.strictEqual(content, 'modified\n');
  const list = git('stash list');
  assert.strictEqual(list, ''); // stash 已清空
  console.log('  ✓ stash pop');
}

// --- 测试 4：多个 stash ---
function testMultipleStash() {
  fs.writeFileSync(path.join(tmpDir, 'init.txt'), 'change 1\n');
  git('stash');
  fs.writeFileSync(path.join(tmpDir, 'init.txt'), 'change 2\n');
  git('stash');
  const list = git('stash list');
  const lines = list.split('\n').filter(Boolean);
  assert.strictEqual(lines.length, 2);
  // 清理
  git('stash drop');
  git('stash drop');
  console.log('  ✓ 多个 stash');
}

// --- 测试 5：stash drop ---
function testStashDrop() {
  fs.writeFileSync(path.join(tmpDir, 'init.txt'), 'to drop\n');
  git('stash');
  git('stash drop');
  const list = git('stash list');
  assert.strictEqual(list, '');
  console.log('  ✓ stash drop');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('\n=== /stash 命令测试 ===');
setup();
testEmptyStashList();
testStashSave();
testStashPop();
testMultipleStash();
testStashDrop();
cleanup();
console.log('全部通过 ✓\n');
