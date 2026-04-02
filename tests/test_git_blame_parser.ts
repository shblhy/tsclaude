/**
 * 测试：GitBlameParser - Git blame 输出解析器
 *
 * Cycle 51：解析 git blame 输出、行级作者信息、统计
 */

import { GitBlameParser, type BlameLine, type BlameStats } from '../src/services/git_blame_parser.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 解析标准 blame 输出 ──

console.log('解析标准 blame 输出');

{
  const blameOutput = [
    'abc1234 (Alice  2024-01-15 10:30:00 +0800 1) const x = 1;',
    'abc1234 (Alice  2024-01-15 10:30:00 +0800 2) const y = 2;',
    'def5678 (Bob    2024-02-20 14:00:00 +0800 3) const z = 3;',
  ].join('\n');

  const lines = GitBlameParser.parse(blameOutput);
  assertEq(lines.length, 3, '解析 3 行');
  assertEq(lines[0].commit, 'abc1234', '第 1 行 commit');
  assertEq(lines[0].author, 'Alice', '第 1 行作者');
  assertEq(lines[0].lineNumber, 1, '第 1 行号');
  assertEq(lines[0].content, 'const x = 1;', '第 1 行内容');
  assertEq(lines[2].author, 'Bob', '第 3 行作者');
  assertEq(lines[2].lineNumber, 3, '第 3 行号');
}

// ── 空输入 ──

console.log('空输入');

{
  const lines = GitBlameParser.parse('');
  assertEq(lines.length, 0, '空输入返回空数组');
}

{
  const lines = GitBlameParser.parse('\n\n');
  assertEq(lines.length, 0, '空行返回空数组');
}

// ── 统计 ──

console.log('统计');

{
  const blameOutput = [
    'abc1234 (Alice  2024-01-15 10:30:00 +0800 1) line1',
    'abc1234 (Alice  2024-01-15 10:30:00 +0800 2) line2',
    'abc1234 (Alice  2024-01-15 10:30:00 +0800 3) line3',
    'def5678 (Bob    2024-02-20 14:00:00 +0800 4) line4',
    'aab9012 (Carol  2024-03-10 09:00:00 +0800 5) line5',
  ].join('\n');

  const lines = GitBlameParser.parse(blameOutput);
  const stats = GitBlameParser.stats(lines);

  assertEq(stats.totalLines, 5, '总行数 5');
  assertEq(stats.authorCount, 3, '3 个作者');
  assertEq(stats.commitCount, 3, '3 个 commit');

  assert(stats.byAuthor.length === 3, '按作者分 3 组');
  const alice = stats.byAuthor.find(a => a.author === 'Alice');
  assert(alice !== undefined, 'Alice 存在');
  assertEq(alice!.lineCount, 3, 'Alice 3 行');
  assertEq(alice!.percentage, 60, 'Alice 60%');
}

{
  const stats = GitBlameParser.stats([]);
  assertEq(stats.totalLines, 0, '空数据总行数 0');
  assertEq(stats.authorCount, 0, '空数据 0 作者');
}

// ── 格式化统计 ──

console.log('格式化统计');

{
  const blameOutput = [
    'abc1234 (Alice  2024-01-15 10:30:00 +0800 1) line1',
    'def5678 (Bob    2024-02-20 14:00:00 +0800 2) line2',
  ].join('\n');

  const lines = GitBlameParser.parse(blameOutput);
  const stats = GitBlameParser.stats(lines);
  const formatted = GitBlameParser.formatStats(stats);

  assert(typeof formatted === 'string', '返回字符串');
  assert(formatted.includes('Alice'), '包含 Alice');
  assert(formatted.includes('Bob'), '包含 Bob');
}

// ── 按行范围过滤 ──

console.log('行范围过滤');

{
  const blameOutput = [
    'abc1234 (Alice  2024-01-15 10:30:00 +0800 1) line1',
    'abc1234 (Alice  2024-01-15 10:30:00 +0800 2) line2',
    'def5678 (Bob    2024-02-20 14:00:00 +0800 3) line3',
    'def5678 (Bob    2024-02-20 14:00:00 +0800 4) line4',
    'aab9012 (Carol  2024-03-10 09:00:00 +0800 5) line5',
  ].join('\n');

  const lines = GitBlameParser.parse(blameOutput);
  const filtered = GitBlameParser.filterByLines(lines, 2, 4);
  assertEq(filtered.length, 3, '过滤 2-4 行');
  assertEq(filtered[0].lineNumber, 2, '从第 2 行开始');
  assertEq(filtered[2].lineNumber, 4, '到第 4 行结束');
}

// ── 日期解析 ──

console.log('日期解析');

{
  const blameOutput = 'abc1234 (Alice  2024-01-15 10:30:00 +0800 1) code';
  const lines = GitBlameParser.parse(blameOutput);
  assert(lines[0].date !== undefined, '有日期');
  assert(lines[0].date!.includes('2024-01-15'), '日期正确');
}

// ── 特殊字符 ──

console.log('特殊字符');

{
  const blameOutput = 'abc1234 (Alice  2024-01-15 10:30:00 +0800 1) const msg = "hello (world)";';
  const lines = GitBlameParser.parse(blameOutput);
  assertEq(lines.length, 1, '含括号内容解析正确');
  assert(lines[0].content.includes('hello (world)'), '内容含括号');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
