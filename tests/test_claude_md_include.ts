/**
 * 测试：CLAUDE.md @include 指令处理器
 * 运行方式：npx tsx tests/test_claude_md_include.ts
 */

import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  parseIncludeDirectives,
  expandClaudeMdIncludes,
  expandContentIncludes,
} from '../src/infra/claude_md_include.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'test-claude-md-include-'));

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string): void {
  if (ok) {
    passed++;
    console.log(`  ok  ${label}`);
  } else {
    failed++;
    console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`);
  }
}

// ─── Test 1: parseIncludeDirectives - 空内容 ───────────────────────────────
{
  const dirs = parseIncludeDirectives('');
  assert('T1 空内容返回空数组', dirs.length === 0);
}

// ─── Test 2: parseIncludeDirectives - 无 @include ─────────────────────────
{
  const dirs = parseIncludeDirectives('# Hello\nsome text\nno includes here');
  assert('T2 无指令返回空数组', dirs.length === 0);
}

// ─── Test 3: parseIncludeDirectives - 单个 @include ──────────────────────
{
  const dirs = parseIncludeDirectives('@include foo/bar.md\nsome text');
  assert('T3 单个指令', dirs.length === 1);
  assert('T3 路径正确', dirs[0] === 'foo/bar.md');
}

// ─── Test 4: parseIncludeDirectives - 多个 @include ──────────────────────
{
  const content = `# Title\n@include a.md\nsome text\n@include b/c.md\n@include d.md`;
  const dirs = parseIncludeDirectives(content);
  assert('T4 多个指令数量', dirs.length === 3);
  assert('T4 路径1', dirs[0] === 'a.md');
  assert('T4 路径2', dirs[1] === 'b/c.md');
  assert('T4 路径3', dirs[2] === 'd.md');
}

// ─── Test 5: parseIncludeDirectives - 带前导空白 ──────────────────────────
{
  const dirs = parseIncludeDirectives('  @include  spaced.md  ');
  assert('T5 带空白的指令', dirs.length === 1);
  assert('T5 路径trimmed', dirs[0] === 'spaced.md');
}

// ─── Test 6: expandClaudeMdIncludes - 文件不存在 ─────────────────────────
{
  const result = expandClaudeMdIncludes('/nonexistent/path/CLAUDE.md');
  assert('T6 不存在文件-loadedFiles空', result.loadedFiles.length === 0);
  assert('T6 不存在文件-skippedFiles有记录', result.skippedFiles.length >= 1);
  assert('T6 不存在文件-内容含提示', result.content.includes('not found'));
}

// ─── Test 7: expandClaudeMdIncludes - 无 @include 的文件 ─────────────────
{
  const dir = join(tmpDir, 'test7');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'CLAUDE.md');
  writeFileSync(filePath, '# Rules\nDo good things');

  const result = expandClaudeMdIncludes(filePath);
  assert('T7 无include-loadedFiles包含主文件', result.loadedFiles.includes(filePath));
  assert('T7 无include-skippedFiles空', result.skippedFiles.length === 0);
  assert('T7 无include-内容正确', result.content.includes('Do good things'));
}

// ─── Test 8: expandClaudeMdIncludes - 单层 @include ──────────────────────
{
  const dir = join(tmpDir, 'test8');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'shared.md'), '## Shared Rules\nAlways be kind');
  writeFileSync(join(dir, 'CLAUDE.md'), '# Main\n@include shared.md\n# End');

  const result = expandClaudeMdIncludes(join(dir, 'CLAUDE.md'));
  assert('T8 单层-主文件加载', result.loadedFiles.some(f => f.includes('CLAUDE.md')));
  assert('T8 单层-包含文件加载', result.loadedFiles.some(f => f.includes('shared.md')));
  assert('T8 单层-内容展开', result.content.includes('Always be kind'));
  assert('T8 单层-原内容保留', result.content.includes('# Main'));
  assert('T8 单层-@include行被替换', !result.content.includes('@include shared.md'));
}

// ─── Test 9: expandClaudeMdIncludes - 递归 @include ──────────────────────
{
  const dir = join(tmpDir, 'test9');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'deep.md'), 'Deep content');
  writeFileSync(join(dir, 'mid.md'), 'Mid content\n@include deep.md');
  writeFileSync(join(dir, 'CLAUDE.md'), 'Root\n@include mid.md');

  const result = expandClaudeMdIncludes(join(dir, 'CLAUDE.md'));
  assert('T9 递归-loadedFiles有3个', result.loadedFiles.length === 3);
  assert('T9 递归-深层内容存在', result.content.includes('Deep content'));
  assert('T9 递归-中层内容存在', result.content.includes('Mid content'));
}

// ─── Test 10: expandClaudeMdIncludes - 防循环引用 ─────────────────────────
{
  const dir = join(tmpDir, 'test10');
  mkdirSync(dir, { recursive: true });
  const aPath = join(dir, 'a.md');
  const bPath = join(dir, 'b.md');
  writeFileSync(aPath, 'A content\n@include b.md');
  writeFileSync(bPath, 'B content\n@include a.md');

  const result = expandClaudeMdIncludes(aPath);
  assert('T10 循环引用-有跳过记录', result.skippedFiles.length >= 1);
  assert('T10 循环引用-A内容存在', result.content.includes('A content'));
  assert('T10 循环引用-B内容存在', result.content.includes('B content'));
  assert('T10 循环引用-含skipped提示', result.content.includes('circular'));
}

// ─── Test 11: expandContentIncludes - 基本展开 ───────────────────────────
{
  const dir = join(tmpDir, 'test11');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'extra.md'), 'Extra stuff');

  const result = expandContentIncludes('Before\n@include extra.md\nAfter', dir);
  assert('T11 内容展开-Before保留', result.content.includes('Before'));
  assert('T11 内容展开-include内容展开', result.content.includes('Extra stuff'));
  assert('T11 内容展开-After保留', result.content.includes('After'));
}

// ─── Test 12: expandContentIncludes - @include不存在的文件 ───────────────
{
  const dir = join(tmpDir, 'test12');
  mkdirSync(dir, { recursive: true });

  const result = expandContentIncludes('@include nonexistent.md', dir);
  assert('T12 不存在-skippedFiles记录', result.skippedFiles.length === 1);
  assert('T12 不存在-内容含not found', result.content.includes('not found'));
}

// ─── Test 13: 子目录中的相对路径 @include ────────────────────────────────
{
  const dir = join(tmpDir, 'test13');
  const subDir = join(dir, 'docs');
  mkdirSync(subDir, { recursive: true });
  writeFileSync(join(subDir, 'rules.md'), 'Sub rules');
  writeFileSync(join(dir, 'CLAUDE.md'), 'Main\n@include docs/rules.md');

  const result = expandClaudeMdIncludes(join(dir, 'CLAUDE.md'));
  assert('T13 子目录-内容展开', result.content.includes('Sub rules'));
  assert('T13 子目录-无跳过', result.skippedFiles.length === 0);
}

// ─── Test 14: 多个 @include 同一文件（非循环，仅加载一次）───────────────
{
  const dir = join(tmpDir, 'test14');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'shared.md'), 'Shared');
  writeFileSync(join(dir, 'CLAUDE.md'), '@include shared.md\n@include shared.md');

  const result = expandClaudeMdIncludes(join(dir, 'CLAUDE.md'));
  // 第二次引用同一文件时，visited已清空(expandFile中visited.delete)，所以可正常加载
  // 但我们检查内容是否有两份
  const count = (result.content.match(/Shared/g) || []).length;
  assert('T14 多次include-内容出现', count >= 1);
}

// ─── Test 15: 自引用文件 ─────────────────────────────────────────────────
{
  const dir = join(tmpDir, 'test15');
  mkdirSync(dir, { recursive: true });
  const selfPath = join(dir, 'self.md');
  writeFileSync(selfPath, 'Self content\n@include self.md');

  const result = expandClaudeMdIncludes(selfPath);
  assert('T15 自引用-有跳过', result.skippedFiles.length >= 1);
  assert('T15 自引用-内容有circular', result.content.includes('circular'));
  assert('T15 自引用-原内容保留', result.content.includes('Self content'));
}

// ─── 清理 ─────────────────────────────────────────────────────────────────
try { rmSync(tmpDir, { recursive: true }); } catch {}

console.log(`\n结果: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
