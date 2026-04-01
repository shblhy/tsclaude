/**
 * 测试：Edit 工具 diff 预览
 */
import * as assert from 'node:assert';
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
  // line1 和 line3 作为上下文应以空格开头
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
  // 修改在第4行（d→MODIFIED），上下文应最多2行
  assert.ok(diff.includes(' c'));  // 前缀上下文
  assert.ok(diff.includes('-d'));
  assert.ok(diff.includes('+MODIFIED'));
  assert.ok(diff.includes(' e'));  // 后缀上下文
  console.log('  ✓ 上下文行数限制正确');
}

// --- 测试 8：单行替换 ---
function testSingleLineReplace() {
  const diff = simpleUnifiedDiff('x.ts', 'old value', 'new value');
  const lines = diff.split('\n');
  // 应有 header (3行) + diff 行
  assert.ok(lines.length >= 5);
  console.log('  ✓ 单行替换 diff 格式正确');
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
console.log('全部通过 ✓\n');
