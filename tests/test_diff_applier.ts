/**
 * 测试：diff_applier - 差异补丁应用器
 *
 * Cycle 81：应用 hunk 到文本、添加行、删除行、替换行、多 hunk
 */

import { DiffApplier } from '../src/services/diff_applier.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 替换行 ──

console.log('替换行');

{
  const original = 'line1\nline2\nline3\nline4';
  const hunks = [{
    oldStart: 2,
    oldCount: 1,
    newStart: 2,
    newCount: 1,
    header: '',
    lines: ['-line2', '+LINE2'],
  }];

  const result = DiffApplier.apply(original, hunks);
  assertEq(result.success, true, '应用成功');
  assertEq(result.text, 'line1\nLINE2\nline3\nline4', '替换结果');
}

// ── 添加行 ──

console.log('添加行');

{
  const original = 'a\nb\nc';
  const hunks = [{
    oldStart: 2,
    oldCount: 1,
    newStart: 2,
    newCount: 2,
    header: '',
    lines: [' b', '+inserted'],
  }];

  const result = DiffApplier.apply(original, hunks);
  assertEq(result.success, true, '应用成功');
  assertEq(result.text, 'a\nb\ninserted\nc', '插入结果');
}

// ── 删除行 ──

console.log('删除行');

{
  const original = 'a\nb\nc\nd';
  const hunks = [{
    oldStart: 2,
    oldCount: 2,
    newStart: 2,
    newCount: 1,
    header: '',
    lines: ['-b', ' c'],
  }];

  const result = DiffApplier.apply(original, hunks);
  assertEq(result.success, true, '应用成功');
  assertEq(result.text, 'a\nc\nd', '删除结果');
}

// ── 多个 hunk ──

console.log('多个 hunk');

{
  const original = 'line1\nline2\nline3\nline4\nline5';
  const hunks = [
    {
      oldStart: 1,
      oldCount: 1,
      newStart: 1,
      newCount: 1,
      header: '',
      lines: ['-line1', '+LINE1'],
    },
    {
      oldStart: 4,
      oldCount: 1,
      newStart: 4,
      newCount: 1,
      header: '',
      lines: ['-line4', '+LINE4'],
    },
  ];

  const result = DiffApplier.apply(original, hunks);
  assertEq(result.success, true, '多 hunk 成功');
  assert(result.text!.includes('LINE1'), '第一个 hunk 生效');
  assert(result.text!.includes('LINE4'), '第二个 hunk 生效');
  assert(result.text!.includes('line2'), '中间行保留');
}

// ── 新文件（空原始内容） ──

console.log('新文件');

{
  const hunks = [{
    oldStart: 0,
    oldCount: 0,
    newStart: 1,
    newCount: 3,
    header: '',
    lines: ['+new1', '+new2', '+new3'],
  }];

  const result = DiffApplier.apply('', hunks);
  assertEq(result.success, true, '新文件成功');
  assertEq(result.text, 'new1\nnew2\nnew3', '新文件内容');
}

// ── 空 hunk 列表 ──

console.log('空 hunk');

{
  const result = DiffApplier.apply('unchanged', []);
  assertEq(result.success, true, '空 hunk 成功');
  assertEq(result.text, 'unchanged', '内容不变');
}

// ── 计算影响范围 ──

console.log('影响范围');

{
  const hunks = [
    { oldStart: 5, oldCount: 3, newStart: 5, newCount: 4, header: '', lines: [] },
    { oldStart: 20, oldCount: 2, newStart: 21, newCount: 1, header: '', lines: [] },
  ];

  const range = DiffApplier.affectedRange(hunks);
  assertEq(range.startLine, 5, '起始行 5');
  assertEq(range.endLine, 22, '结束行 22');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
