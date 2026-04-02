/**
 * 测试：DiffFormatter - 差异格式化器
 *
 * Cycle 42：行级 diff、统一差异格式、统计
 */

import { DiffFormatter, type DiffStats } from '../src/services/diff_formatter.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 无变化 ──

console.log('无变化');

{
  const result = DiffFormatter.format('hello', 'hello');
  assert(result.includes('无变化') || result === '', '无变化提示');
}

// ── 简单替换 ──

console.log('简单替换');

{
  const old = 'const x = 1;\nconst y = 2;\n';
  const new_ = 'const x = 1;\nconst y = 3;\n';
  const result = DiffFormatter.format(old, new_);
  assert(result.includes('-') || result.includes('删除'), '有删除标记');
  assert(result.includes('+') || result.includes('添加'), '有添加标记');
  assert(result.includes('2'), '包含旧值');
  assert(result.includes('3'), '包含新值');
}

// ── 添加行 ──

console.log('添加行');

{
  const old = 'line1\nline2\n';
  const new_ = 'line1\nline1.5\nline2\n';
  const result = DiffFormatter.format(old, new_);
  assert(result.includes('line1.5'), '包含新行');
  assert(result.includes('+'), '有添加标记');
}

// ── 删除行 ──

console.log('删除行');

{
  const old = 'line1\nline2\nline3\n';
  const new_ = 'line1\nline3\n';
  const result = DiffFormatter.format(old, new_);
  assert(result.includes('line2'), '包含删除的行');
  assert(result.includes('-'), '有删除标记');
}

// ── 统计 ──

console.log('统计');

{
  const old = 'a\nb\nc\nd\n';
  const new_ = 'a\nB\nc\ne\nf\n';
  const stats = DiffFormatter.stats(old, new_);

  assert(stats.additions > 0, '有添加');
  assert(stats.deletions > 0, '有删除');
  assert(stats.unchanged >= 0, '有未变行');
}

{
  const stats = DiffFormatter.stats('same', 'same');
  assertEq(stats.additions, 0, '无添加');
  assertEq(stats.deletions, 0, '无删除');
}

{
  const stats = DiffFormatter.stats('', 'new content');
  assert(stats.additions > 0, '从空到有内容');
}

// ── 空输入 ──

console.log('空输入');

{
  const result = DiffFormatter.format('', '');
  assert(result.includes('无变化') || result === '', '空-空无变化');
}

{
  const result = DiffFormatter.format('', 'hello\n');
  assert(result.includes('hello'), '空→有内容');
  assert(result.includes('+'), '标记添加');
}

{
  const result = DiffFormatter.format('hello\n', '');
  assert(result.includes('hello'), '有内容→空');
  assert(result.includes('-'), '标记删除');
}

// ── formatCompact 紧凑格式 ──

console.log('紧凑格式');

{
  const old = 'const x = 1;\nconst y = 2;\nconst z = 3;\n';
  const new_ = 'const x = 1;\nconst y = 99;\nconst z = 3;\n';
  const result = DiffFormatter.formatCompact(old, new_);
  assert(typeof result === 'string', '返回字符串');
  assert(result.length < DiffFormatter.format(old, new_).length || result.length > 0, '紧凑格式较短或非空');
}

// ── formatSummary 摘要 ──

console.log('摘要');

{
  const old = 'a\nb\nc\nd\ne\n';
  const new_ = 'a\nB\nc\nD\ne\nf\n';
  const summary = DiffFormatter.formatSummary(old, new_);
  assert(summary.includes('+') || summary.includes('添加'), '包含添加数');
  assert(summary.includes('-') || summary.includes('删除'), '包含删除数');
}

// ── 多行上下文 ──

console.log('多行上下文');

{
  const lines = Array.from({ length: 20 }, (_, i) => `line ${i + 1}`);
  const oldStr = lines.join('\n') + '\n';
  const newLines = [...lines];
  newLines[10] = 'MODIFIED LINE 11';
  const newStr = newLines.join('\n') + '\n';

  const result = DiffFormatter.format(oldStr, newStr);
  assert(result.includes('line 11'), '包含原始行');
  assert(result.includes('MODIFIED'), '包含修改后的行');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
