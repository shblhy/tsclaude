/**
 * 测试：GitDiffParser - Git diff 输出解析器
 *
 * Cycle 60：解析 unified diff、文件列表、hunk 提取、统计
 */

import { GitDiffParser, type DiffFile, type DiffHunk } from '../src/services/git_diff_parser.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 解析 unified diff ──

console.log('解析 unified diff');

{
  const diff = [
    'diff --git a/src/main.ts b/src/main.ts',
    'index abc1234..def5678 100644',
    '--- a/src/main.ts',
    '+++ b/src/main.ts',
    '@@ -1,5 +1,6 @@',
    ' const a = 1;',
    '-const b = 2;',
    '+const b = 3;',
    '+const c = 4;',
    ' const d = 5;',
  ].join('\n');

  const files = GitDiffParser.parse(diff);
  assertEq(files.length, 1, '1 个文件');
  assertEq(files[0].path, 'src/main.ts', '文件路径');
  assertEq(files[0].hunks.length, 1, '1 个 hunk');
  assert(files[0].additions > 0, '有添加');
  assert(files[0].deletions > 0, '有删除');
}

// ── 多文件 diff ──

console.log('多文件 diff');

{
  const diff = [
    'diff --git a/file1.ts b/file1.ts',
    '--- a/file1.ts',
    '+++ b/file1.ts',
    '@@ -1,3 +1,3 @@',
    ' line1',
    '-old',
    '+new',
    ' line3',
    'diff --git a/file2.ts b/file2.ts',
    '--- a/file2.ts',
    '+++ b/file2.ts',
    '@@ -1,2 +1,3 @@',
    ' a',
    '+b',
    ' c',
  ].join('\n');

  const files = GitDiffParser.parse(diff);
  assertEq(files.length, 2, '2 个文件');
  assertEq(files[0].path, 'file1.ts', '第一个文件');
  assertEq(files[1].path, 'file2.ts', '第二个文件');
}

// ── 新文件 ──

console.log('新文件');

{
  const diff = [
    'diff --git a/new.ts b/new.ts',
    'new file mode 100644',
    '--- /dev/null',
    '+++ b/new.ts',
    '@@ -0,0 +1,3 @@',
    '+line1',
    '+line2',
    '+line3',
  ].join('\n');

  const files = GitDiffParser.parse(diff);
  assertEq(files.length, 1, '1 个新文件');
  assertEq(files[0].isNew, true, '标记为新文件');
  assertEq(files[0].additions, 3, '3 行添加');
  assertEq(files[0].deletions, 0, '0 行删除');
}

// ── 删除文件 ──

console.log('删除文件');

{
  const diff = [
    'diff --git a/old.ts b/old.ts',
    'deleted file mode 100644',
    '--- a/old.ts',
    '+++ /dev/null',
    '@@ -1,2 +0,0 @@',
    '-line1',
    '-line2',
  ].join('\n');

  const files = GitDiffParser.parse(diff);
  assertEq(files.length, 1, '1 个删除文件');
  assertEq(files[0].isDeleted, true, '标记为删除');
  assertEq(files[0].deletions, 2, '2 行删除');
}

// ── 空 diff ──

console.log('空 diff');

{
  const files = GitDiffParser.parse('');
  assertEq(files.length, 0, '空输入');
}

// ── 统计 ──

console.log('统计');

{
  const diff = [
    'diff --git a/a.ts b/a.ts',
    '--- a/a.ts',
    '+++ b/a.ts',
    '@@ -1,3 +1,4 @@',
    ' x',
    '-old',
    '+new1',
    '+new2',
    ' y',
    'diff --git a/b.ts b/b.ts',
    '--- a/b.ts',
    '+++ b/b.ts',
    '@@ -1,2 +1,2 @@',
    '-aa',
    '+bb',
    ' cc',
  ].join('\n');

  const files = GitDiffParser.parse(diff);
  const stats = GitDiffParser.stats(files);

  assertEq(stats.filesChanged, 2, '2 个文件');
  assertEq(stats.totalAdditions, 3, '总添加 3');
  assertEq(stats.totalDeletions, 2, '总删除 2');
}

// ── formatDiffStat ──

console.log('formatDiffStat');

{
  const diff = [
    'diff --git a/src/main.ts b/src/main.ts',
    '--- a/src/main.ts',
    '+++ b/src/main.ts',
    '@@ -1,3 +1,5 @@',
    ' a',
    '+b',
    '+c',
    ' d',
  ].join('\n');

  const files = GitDiffParser.parse(diff);
  const formatted = GitDiffParser.formatDiffStat(files);
  assert(typeof formatted === 'string', '返回字符串');
  assert(formatted.includes('main.ts'), '包含文件名');
  assert(formatted.includes('+'), '包含添加标记');
}

// ── hunk 内容 ──

console.log('hunk 内容');

{
  const diff = [
    'diff --git a/test.ts b/test.ts',
    '--- a/test.ts',
    '+++ b/test.ts',
    '@@ -10,4 +10,5 @@ function foo() {',
    '   const a = 1;',
    '-  const b = 2;',
    '+  const b = 3;',
    '+  const c = 4;',
    '   return a;',
  ].join('\n');

  const files = GitDiffParser.parse(diff);
  const hunk = files[0].hunks[0];
  assertEq(hunk.oldStart, 10, 'hunk 旧起始行');
  assertEq(hunk.newStart, 10, 'hunk 新起始行');
  assert(hunk.lines.length > 0, 'hunk 有行');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
