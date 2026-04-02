/**
 * 测试：Git Diff 统计解析器 + BOM 去除
 *
 * 对应 Claude Code 的 gitDiff.ts (parseGitNumstat, parseShortstat)
 * 和 jsonRead.ts (stripBOM)
 *
 * 运行方式：npx tsx tests/test_git_diff_parsers.ts
 */
import {
  parseGitNumstat,
  parseShortstat,
  stripBOM,
} from '../src/infra/git_diff_parsers.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// parseGitNumstat 基本输出
// ============================================================
{
  const input = '10\t5\tsrc/main.ts\n3\t1\tsrc/utils.ts\n';
  const r = parseGitNumstat(input);
  test('numstat-文件数', r.stats.filesCount === 2);
  test('numstat-新增行', r.stats.linesAdded === 13);
  test('numstat-删除行', r.stats.linesRemoved === 6);
  test('numstat-perFile 数量', r.perFileStats.size === 2);
}

// ============================================================
// parseGitNumstat 每文件统计
// ============================================================
{
  const input = '10\t5\tsrc/main.ts\n';
  const r = parseGitNumstat(input);
  const file = r.perFileStats.get('src/main.ts');
  test('numstat-文件存在', file !== undefined);
  test('numstat-文件新增', file?.added === 10);
  test('numstat-文件删除', file?.removed === 5);
  test('numstat-非二进制', file?.isBinary === false);
}

// ============================================================
// parseGitNumstat 二进制文件
// ============================================================
{
  const input = '-\t-\timage.png\n5\t2\tREADME.md\n';
  const r = parseGitNumstat(input);
  test('numstat-二进制文件数', r.stats.filesCount === 2);
  test('numstat-二进制不计行', r.stats.linesAdded === 5);
  const img = r.perFileStats.get('image.png');
  test('numstat-二进制标记', img?.isBinary === true);
  test('numstat-二进制 added=0', img?.added === 0);
}

// ============================================================
// parseGitNumstat 空输出
// ============================================================
{
  const r = parseGitNumstat('');
  test('numstat-空输出文件数=0', r.stats.filesCount === 0);
  test('numstat-空输出 perFile 空', r.perFileStats.size === 0);
}

// ============================================================
// parseGitNumstat 只有空白行
// ============================================================
{
  const r = parseGitNumstat('\n\n\n');
  test('numstat-空白行文件数=0', r.stats.filesCount === 0);
}

// ============================================================
// parseGitNumstat 文件名含 tab
// ============================================================
{
  const input = '3\t2\tpath/to\tfile.ts\n';
  const r = parseGitNumstat(input);
  // tab 在文件名中，filename = parts.slice(2).join('\t')
  const file = r.perFileStats.get('path/to\tfile.ts');
  test('numstat-tab 文件名', file !== undefined);
  test('numstat-tab 文件新增', file?.added === 3);
}

// ============================================================
// parseGitNumstat 无效行（少于3个 tab 分隔部分）
// ============================================================
{
  const input = 'invalid line\n10\t5\tvalid.ts\n';
  const r = parseGitNumstat(input);
  test('numstat-跳过无效行', r.stats.filesCount === 1);
}

// ============================================================
// parseGitNumstat 大量文件（超过 MAX_FILES=50）
// ============================================================
{
  const lines: string[] = [];
  for (let i = 0; i < 60; i++) {
    lines.push(`1\t0\tfile${i}.ts`);
  }
  const r = parseGitNumstat(lines.join('\n'));
  test('numstat-文件总数 60', r.stats.filesCount === 60);
  test('numstat-perFile 限制 50', r.perFileStats.size === 50);
  test('numstat-总行数正确', r.stats.linesAdded === 60);
}

// ============================================================
// parseShortstat 完整输出
// ============================================================
{
  const input = ' 10 files changed, 200 insertions(+), 50 deletions(-)';
  const r = parseShortstat(input);
  test('shortstat-非 null', r !== null);
  test('shortstat-文件数', r?.filesCount === 10);
  test('shortstat-新增', r?.linesAdded === 200);
  test('shortstat-删除', r?.linesRemoved === 50);
}

// ============================================================
// parseShortstat 只有 insertions
// ============================================================
{
  const input = ' 3 files changed, 42 insertions(+)';
  const r = parseShortstat(input);
  test('shortstat-只有 insertions', r !== null);
  test('shortstat-无 deletions=0', r?.linesRemoved === 0);
  test('shortstat-insertions 正确', r?.linesAdded === 42);
}

// ============================================================
// parseShortstat 只有 deletions
// ============================================================
{
  const input = ' 1 file changed, 5 deletions(-)';
  const r = parseShortstat(input);
  test('shortstat-只有 deletions', r !== null);
  test('shortstat-无 insertions=0', r?.linesAdded === 0);
  test('shortstat-deletions 正确', r?.linesRemoved === 5);
}

// ============================================================
// parseShortstat 单数 file
// ============================================================
{
  const input = ' 1 file changed, 1 insertion(+), 1 deletion(-)';
  const r = parseShortstat(input);
  test('shortstat-单数 file', r !== null);
  test('shortstat-单数文件数=1', r?.filesCount === 1);
}

// ============================================================
// parseShortstat 空字符串
// ============================================================
{
  test('shortstat-空字符串 null', parseShortstat('') === null);
}

// ============================================================
// parseShortstat 无效输入
// ============================================================
{
  test('shortstat-无效输入 null', parseShortstat('not a valid shortstat') === null);
}

// ============================================================
// parseShortstat 大数字
// ============================================================
{
  const input = ' 1648 files changed, 52341 insertions(+), 8123 deletions(-)';
  const r = parseShortstat(input);
  test('shortstat-大数字文件', r?.filesCount === 1648);
  test('shortstat-大数字新增', r?.linesAdded === 52341);
  test('shortstat-大数字删除', r?.linesRemoved === 8123);
}

// ============================================================
// stripBOM 含 BOM
// ============================================================
{
  const withBom = '\uFEFF{"key":"value"}';
  test('stripBOM-去除 BOM', stripBOM(withBom) === '{"key":"value"}');
}

// ============================================================
// stripBOM 无 BOM
// ============================================================
{
  const noBom = '{"key":"value"}';
  test('stripBOM-无 BOM 不变', stripBOM(noBom) === '{"key":"value"}');
}

// ============================================================
// stripBOM 空字符串
// ============================================================
{
  test('stripBOM-空字符串', stripBOM('') === '');
}

// ============================================================
// stripBOM 只有 BOM
// ============================================================
{
  test('stripBOM-只有 BOM', stripBOM('\uFEFF') === '');
}

// ============================================================
// stripBOM BOM 在中间位置不去除
// ============================================================
{
  const midBom = 'abc\uFEFFdef';
  test('stripBOM-中间 BOM 不去除', stripBOM(midBom) === midBom);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nGit Diff Parsers + BOM tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
