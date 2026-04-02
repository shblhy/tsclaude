/**
 * 测试：Git Diff 统计追踪（Session Change Summary）
 *
 * 对应 Claude Code 的 gitDiff.ts / gitOperationTracking.ts
 * 追踪会话中的文件修改，生成变更摘要
 *
 * 运行方式：npx tsx tests/test_git_diff_stats.ts
 */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execSync } from 'node:child_process';
import {
  GitDiffStats,
  getGitDiffSummary,
  parseGitDiffStat,
  type DiffSummary,
} from '../src/services/git_diff_stats.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-gds-test-'));

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

/** 创建临时 git 仓库 */
function createGitRepo(name: string): string {
  const dir = join(tmpDir, name);
  mkdirSync(dir, { recursive: true });
  execSync('git init', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.name "test"', { cwd: dir, stdio: 'ignore' });
  execSync('git config user.email "test@test.com"', { cwd: dir, stdio: 'ignore' });
  writeFileSync(join(dir, 'init.txt'), 'initial');
  execSync('git add . && git commit -m "init"', { cwd: dir, stdio: 'ignore' });
  return dir;
}

// ============================================================
// Test 1: parseGitDiffStat 解析
// ============================================================
{
  const stat1 = parseGitDiffStat(' 3 files changed, 10 insertions(+), 5 deletions(-)');
  test('解析文件数', stat1.filesChanged === 3);
  test('解析新增行', stat1.insertions === 10);
  test('解析删除行', stat1.deletions === 5);

  const stat2 = parseGitDiffStat(' 1 file changed, 2 insertions(+)');
  test('只有新增', stat2.filesChanged === 1);
  test('只有新增-insertions', stat2.insertions === 2);
  test('只有新增-deletions', stat2.deletions === 0);

  const stat3 = parseGitDiffStat(' 1 file changed, 3 deletions(-)');
  test('只有删除', stat3.deletions === 3);
  test('只有删除-insertions', stat3.insertions === 0);
}

// ============================================================
// Test 2: parseGitDiffStat 空/无效输入
// ============================================================
{
  const empty = parseGitDiffStat('');
  test('空输入-files', empty.filesChanged === 0);
  test('空输入-insertions', empty.insertions === 0);
  test('空输入-deletions', empty.deletions === 0);

  const invalid = parseGitDiffStat('no match here');
  test('无效输入-files', invalid.filesChanged === 0);
}

// ============================================================
// Test 3: GitDiffStats 基本创建
// ============================================================
{
  const stats = new GitDiffStats();
  test('创建成功', stats instanceof GitDiffStats);
  test('初始无变更', stats.getTotalChanges() === 0);
  test('初始无文件', stats.getChangedFiles().length === 0);
}

// ============================================================
// Test 4: GitDiffStats 记录文件变更
// ============================================================
{
  const stats = new GitDiffStats();
  stats.recordFileChange('/tmp/a.txt', 5, 2);
  stats.recordFileChange('/tmp/b.txt', 10, 3);

  test('2 个文件变更', stats.getChangedFiles().length === 2);
  test('总新增 15', stats.getTotalInsertions() === 15);
  test('总删除 5', stats.getTotalDeletions() === 5);
  test('总变更 20', stats.getTotalChanges() === 20);
}

// ============================================================
// Test 5: GitDiffStats 累计同一文件
// ============================================================
{
  const stats = new GitDiffStats();
  stats.recordFileChange('/tmp/a.txt', 5, 2);
  stats.recordFileChange('/tmp/a.txt', 3, 1);

  test('同一文件只计 1 次', stats.getChangedFiles().length === 1);
  test('累计新增', stats.getTotalInsertions() === 8);
  test('累计删除', stats.getTotalDeletions() === 3);
}

// ============================================================
// Test 6: GitDiffStats 格式化摘要
// ============================================================
{
  const stats = new GitDiffStats();
  stats.recordFileChange('/tmp/a.txt', 10, 5);
  stats.recordFileChange('/tmp/b.txt', 3, 0);

  const summary = stats.formatSummary();
  test('摘要包含文件数', summary.includes('2'));
  test('摘要包含新增', summary.includes('13') || summary.includes('+'));
  test('摘要包含删除', summary.includes('5') || summary.includes('-'));
}

// ============================================================
// Test 7: GitDiffStats 重置
// ============================================================
{
  const stats = new GitDiffStats();
  stats.recordFileChange('/tmp/a.txt', 10, 5);
  stats.reset();

  test('重置后无变更', stats.getTotalChanges() === 0);
  test('重置后无文件', stats.getChangedFiles().length === 0);
}

// ============================================================
// Test 8: getGitDiffSummary 真实 git 仓库
// ============================================================
{
  const dir = createGitRepo('repo1');
  writeFileSync(join(dir, 'newfile.txt'), 'hello\nworld\n');

  const summary = getGitDiffSummary(dir);
  test('真实仓库有摘要', summary !== null);
  test('摘要有 untracked', summary?.untrackedFiles !== undefined);
}

// ============================================================
// Test 9: getGitDiffSummary staged 变更
// ============================================================
{
  const dir = createGitRepo('repo2');
  writeFileSync(join(dir, 'init.txt'), 'modified\n');
  execSync('git add .', { cwd: dir, stdio: 'ignore' });

  const summary = getGitDiffSummary(dir);
  test('staged 有变更', summary !== null);
  test('staged insertions > 0', (summary?.stagedInsertions ?? 0) > 0 || (summary?.stagedDeletions ?? 0) > 0);
}

// ============================================================
// Test 10: getGitDiffSummary unstaged 变更
// ============================================================
{
  const dir = createGitRepo('repo3');
  writeFileSync(join(dir, 'init.txt'), 'changed content\n');

  const summary = getGitDiffSummary(dir);
  test('unstaged 有变更', summary !== null);
  test('unstaged changes > 0', (summary?.unstagedInsertions ?? 0) > 0 || (summary?.unstagedDeletions ?? 0) > 0);
}

// ============================================================
// Test 11: getGitDiffSummary 非 git 目录
// ============================================================
{
  const dir = join(tmpDir, 'notgit');
  mkdirSync(dir, { recursive: true });

  const summary = getGitDiffSummary(dir);
  test('非 git 目录返回 null', summary === null);
}

// ============================================================
// Test 12: getGitDiffSummary 无变更
// ============================================================
{
  const dir = createGitRepo('repo4');
  const summary = getGitDiffSummary(dir);
  test('无变更也有摘要', summary !== null);
  test('无 unstaged 变更', summary?.unstagedInsertions === 0);
  test('无 staged 变更', summary?.stagedInsertions === 0);
}

// ============================================================
// Test 13: GitDiffStats 获取单文件统计
// ============================================================
{
  const stats = new GitDiffStats();
  stats.recordFileChange('/tmp/a.txt', 10, 5);

  const fileStat = stats.getFileStats('/tmp/a.txt');
  test('单文件有统计', fileStat !== undefined);
  test('单文件新增', fileStat?.insertions === 10);
  test('单文件删除', fileStat?.deletions === 5);

  const missing = stats.getFileStats('/tmp/missing.txt');
  test('不存在的文件返回 undefined', missing === undefined);
}

// ============================================================
// 清理 & 汇总
// ============================================================
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\nGit diff stats tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
