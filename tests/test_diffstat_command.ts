/**
 * 测试：/diffstat 命令 - Git diff 可视化统计
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

interface DiffStatEntry {
  file: string;
  added: number;
  deleted: number;
}

/** 解析 git diff --stat 输出 */
function parseDiffStat(output: string): DiffStatEntry[] {
  const lines = output.trim().split('\n');
  const entries: DiffStatEntry[] = [];

  for (const line of lines) {
    // 格式: " file.ts | 10 +++++-----"
    // 或: " file.ts | 3 +++"
    const match = line.match(/^\s*(.+?)\s*\|\s*(\d+)\s*([+-]*)\s*$/);
    if (match) {
      const file = match[1].trim();
      const plusCount = (match[3].match(/\+/g) || []).length;
      const minusCount = (match[3].match(/-/g) || []).length;
      entries.push({ file, added: plusCount, deleted: minusCount });
    }
  }

  return entries;
}

/** 生成可视化柱状图 */
function diffBar(added: number, deleted: number, maxWidth: number = 30): string {
  const total = added + deleted;
  if (total === 0) return '';
  const scale = Math.min(1, maxWidth / total);
  const addLen = Math.round(added * scale);
  const delLen = Math.round(deleted * scale);
  return '+'.repeat(addLen) + '-'.repeat(delLen);
}

/** 计算汇总统计 */
function summarizeDiff(entries: DiffStatEntry[]): {
  totalFiles: number;
  totalAdded: number;
  totalDeleted: number;
  totalChanged: number;
} {
  let totalAdded = 0;
  let totalDeleted = 0;
  for (const entry of entries) {
    totalAdded += entry.added;
    totalDeleted += entry.deleted;
  }
  return {
    totalFiles: entries.length,
    totalAdded,
    totalDeleted,
    totalChanged: totalAdded + totalDeleted,
  };
}

/** 格式化文件路径（截断长路径） */
function truncatePath(filePath: string, maxLen: number = 40): string {
  if (filePath.length <= maxLen) return filePath;
  const parts = filePath.split('/');
  if (parts.length <= 2) return '...' + filePath.slice(-(maxLen - 3));
  return parts[0] + '/.../' + parts.slice(-1)[0];
}

// --- 测试 1：解析 diff stat ---
{
  const output = ` src/main.ts | 10 ++++------
 src/utils.ts | 3 +++
 README.md | 5 ++---`;
  const entries = parseDiffStat(output);
  test('解析3项', entries.length === 3);
  test('文件名', entries[0].file === 'src/main.ts');
  test('增加数', entries[0].added === 4);
  test('删除数', entries[0].deleted === 6);
}

// --- 测试 2：纯增加 ---
{
  const output = ` new-file.ts | 15 +++++++++++++++`;
  const entries = parseDiffStat(output);
  test('纯增加文件', entries[0].file === 'new-file.ts');
  test('纯增加数', entries[0].added === 15);
  test('纯增加删除0', entries[0].deleted === 0);
}

// --- 测试 3：空输出 ---
{
  const entries = parseDiffStat('');
  test('空输出', entries.length === 0);
}

// --- 测试 4：汇总行（应忽略） ---
{
  const output = ` file.ts | 5 +++++
 2 files changed, 5 insertions(+)`;
  const entries = parseDiffStat(output);
  test('忽略汇总行', entries.length === 1);
}

// --- 测试 5：柱状图基本 ---
{
  const bar = diffBar(5, 5, 20);
  test('柱状图长度', bar.length === 10);
  test('柱状图加号', (bar.match(/\+/g) || []).length === 5);
  test('柱状图减号', (bar.match(/-/g) || []).length === 5);
}

// --- 测试 6：柱状图纯增 ---
{
  const bar = diffBar(10, 0, 20);
  test('纯增柱', !bar.includes('-'));
  test('纯增有加', bar.includes('+'));
}

// --- 测试 7：柱状图零变更 ---
{
  const bar = diffBar(0, 0);
  test('零变更', bar === '');
}

// --- 测试 8：柱状图缩放 ---
{
  const bar = diffBar(100, 100, 20);
  test('缩放总长度', bar.length <= 20);
}

// --- 测试 9：汇总统计 ---
{
  const entries: DiffStatEntry[] = [
    { file: 'a.ts', added: 10, deleted: 5 },
    { file: 'b.ts', added: 20, deleted: 3 },
    { file: 'c.ts', added: 0, deleted: 15 },
  ];
  const summary = summarizeDiff(entries);
  test('文件数', summary.totalFiles === 3);
  test('总增加', summary.totalAdded === 30);
  test('总删除', summary.totalDeleted === 23);
  test('总变更', summary.totalChanged === 53);
}

// --- 测试 10：空汇总 ---
{
  const summary = summarizeDiff([]);
  test('空汇总文件', summary.totalFiles === 0);
  test('空汇总增加', summary.totalAdded === 0);
}

// --- 测试 11：截断路径 ---
{
  const short = truncatePath('a.ts', 40);
  test('短路径不变', short === 'a.ts');

  const long = truncatePath('very/long/path/to/some/deeply/nested/file.ts', 20);
  test('长路径截断', long.length <= 40); // 截断后应该更短
  test('长路径有省略', long.includes('...'));
}

// --- 测试 12：截断保留文件名 ---
{
  const result = truncatePath('src/components/modules/utils/helper.ts', 25);
  test('保留文件名', result.includes('helper.ts'));
}

console.log(`\n=== /diffstat 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
