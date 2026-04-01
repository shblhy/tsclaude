/**
 * 测试：Edit 工具 diff 预览
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { simpleUnifiedDiff } from '../src/tools/edit_tool.js';

// --- 测试 1：基本 diff 格式 ---
function testBasicDiff() {
  const diff = simpleUnifiedDiff('test.ts', 'hello', 'world');
  assert.ok(diff.includes('--- a/test.ts'));
  assert.ok(diff.includes('+++ b/test.ts'));
  assert.ok(diff.includes('@@'));
  assert.ok(diff.includes('-hello'));
  assert.ok(diff.includes('+world'));
  console.log('  ✓ 基本 diff 格式正确');
}

// --- 测试 2：多行 diff ---
function testMultilineDiff() {
  const old = 'line1\nline2\nline3';
  const new_ = 'line1\nmodified\nline3';
  const diff = simpleUnifiedDiff('file.ts', old, new_);
  assert.ok(diff.includes('-line2'));
  assert.ok(diff.includes('+modified'));
  assert.ok(diff.includes(' line1') || diff.includes(' line3'));
  console.log('  ✓ 多行 diff 正确显示修改行');
}

// --- 测试 3：纯新增 ---
function testPureAddition() {
  const old = 'line1\nline2';
  const new_ = 'line1\nnew line\nline2';
  const diff = simpleUnifiedDiff('file.ts', old, new_);
  assert.ok(diff.includes('+new line'));
  console.log('  ✓ 纯新增行显示 + 前缀');
}

// --- 测试 4：纯删除 ---
function testPureDeletion() {
  const old = 'line1\nto delete\nline2';
  const new_ = 'line1\nline2';
  const diff = simpleUnifiedDiff('file.ts', old, new_);
  assert.ok(diff.includes('-to delete'));
  console.log('  ✓ 纯删除行显示 - 前缀');
}

// --- 测试 5：完全不同的内容 ---
function testCompletelyDifferent() {
  const diff = simpleUnifiedDiff('f.ts', 'aaa\nbbb', 'xxx\nyyy');
  assert.ok(diff.includes('-aaa'));
  assert.ok(diff.includes('-bbb'));
  assert.ok(diff.includes('+xxx'));
  assert.ok(diff.includes('+yyy'));
  console.log('  ✓ 完全不同内容正确显示');
}

// --- 测试 6：describeAction 包含 diff ---
function testDescribeAction() {
  const { EditTool } = require('../src/tools/edit_tool.js');
  const tool = new EditTool();
  const desc = tool.describeAction({
    file_path: '/home/user/src/main.ts',
    old_string: 'const x = 1;',
    new_string: 'const x = 2;',
  });
  assert.ok(desc.includes('编辑'));
  assert.ok(desc.includes('---'));
  assert.ok(desc.includes('+++'));
  assert.ok(desc.includes('-const x = 1;'));
  assert.ok(desc.includes('+const x = 2;'));
  console.log('  ✓ describeAction 包含 unified diff');
}

// --- 测试 7：上下文行数限制 ---
function testContextLimit() {
  const old = 'a\nb\nc\nd\ne\nf\ng';
  const new_ = 'a\nb\nc\nMODIFIED\ne\nf\ng';
  const diff = simpleUnifiedDiff('file.ts', old, new_);
  assert.ok(diff.includes(' c'));
  assert.ok(diff.includes('-d'));
  assert.ok(diff.includes('+MODIFIED'));
  assert.ok(diff.includes(' e'));
  console.log('  ✓ 上下文行数限制正确');
}

// --- 测试 8：单行替换 ---
function testSingleLineReplace() {
  const diff = simpleUnifiedDiff('x.ts', 'old value', 'new value');
  const lines = diff.split('\n');
  assert.ok(lines.length >= 5);
  console.log('  ✓ 单行替换 diff 格式正确');
}

// --- 测试 9：startLine 参数 ---
function testStartLine() {
  const diff = simpleUnifiedDiff('file.ts', 'old line', 'new line', 42);
  assert.ok(diff.includes('@@ -42,1 +42,1 @@'), `期望包含行号42: ${diff}`);
  console.log('  ✓ startLine 参数生成正确行号');
}

// --- 测试 10：describeAction 读取实际文件并定位行号 ---
function testDescribeActionWithFile() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-edit-desc-'));
  const tmpFile = path.join(tmpDir, 'test.ts');
  fs.writeFileSync(tmpFile, 'line1\nline2\nline3\nconst target = "old";\nline5\n');

  const { EditTool } = require('../src/tools/edit_tool.js');
  const tool = new EditTool();
  const desc = tool.describeAction({
    file_path: tmpFile,
    old_string: 'const target = "old";',
    new_string: 'const target = "new";',
  });
  // old_string 在第4行
  assert.ok(desc.includes('@@ -4,'), `期望行号从4开始: ${desc}`);
  assert.ok(desc.includes('-const target = "old";'));
  assert.ok(desc.includes('+const target = "new";'));

  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log('  ✓ describeAction 读取文件定位真实行号');
}

// --- 运行所有测试 ---
console.log('\n=== Edit 工具 diff 预览测试 ===');
testBasicDiff();
testMultilineDiff();
testPureAddition();
testPureDeletion();
testCompletelyDifferent();
testDescribeAction();
testContextLimit();
testSingleLineReplace();
testStartLine();
testDescribeActionWithFile();
console.log('全部通过 ✓\n');
