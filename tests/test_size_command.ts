/**
 * 测试：/size 命令 - 文件大小分析
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 格式化文件大小 */
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

/** 获取文件大小 */
function getFileSize(filePath: string): number {
  try {
    const stat = fs.statSync(filePath);
    return stat.size;
  } catch {
    return 0;
  }
}

/** 递归获取目录大小和文件列表 */
function getDirInfo(
  dirPath: string,
  ignoreSet: Set<string> = new Set(['node_modules', '.git', 'dist', 'build']),
): { totalSize: number; files: Array<{ path: string; size: number }> } {
  const files: Array<{ path: string; size: number }> = [];
  let totalSize = 0;

  function walk(dir: string): void {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (entry.isDirectory() && ignoreSet.has(entry.name)) continue;
      if (entry.name.startsWith('.') && entry.isDirectory()) continue;

      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else {
        const size = getFileSize(fullPath);
        files.push({ path: fullPath, size });
        totalSize += size;
      }
    }
  }

  walk(dirPath);
  return { totalSize, files };
}

/** 按扩展名分组统计 */
function groupByExtension(
  files: Array<{ path: string; size: number }>,
): Array<{ ext: string; count: number; totalSize: number }> {
  const map = new Map<string, { count: number; totalSize: number }>();

  for (const f of files) {
    const ext = path.extname(f.path) || '(无扩展名)';
    const entry = map.get(ext) || { count: 0, totalSize: 0 };
    entry.count++;
    entry.totalSize += f.size;
    map.set(ext, entry);
  }

  return [...map.entries()]
    .map(([ext, info]) => ({ ext, ...info }))
    .sort((a, b) => b.totalSize - a.totalSize);
}

// 创建测试目录
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-size-'));
fs.writeFileSync(path.join(tmpDir, 'small.txt'), 'hello');                    // 5 bytes
fs.writeFileSync(path.join(tmpDir, 'medium.txt'), 'x'.repeat(1024));          // 1 KB
fs.writeFileSync(path.join(tmpDir, 'large.js'), 'y'.repeat(10240));           // 10 KB
fs.mkdirSync(path.join(tmpDir, 'sub'));
fs.writeFileSync(path.join(tmpDir, 'sub', 'nested.ts'), 'z'.repeat(2048));    // 2 KB
fs.mkdirSync(path.join(tmpDir, 'node_modules'));
fs.writeFileSync(path.join(tmpDir, 'node_modules', 'dep.js'), 'a'.repeat(50000)); // 应被忽略

// --- 测试 1：格式化大小 ---
{
  test('字节', formatSize(500) === '500 B');
  test('KB', formatSize(1536) === '1.5 KB');
  test('MB', formatSize(1048576) === '1.0 MB');
  test('GB', formatSize(1073741824) === '1.0 GB');
  test('0字节', formatSize(0) === '0 B');
}

// --- 测试 2：单文件大小 ---
{
  const size = getFileSize(path.join(tmpDir, 'small.txt'));
  test('文件大小', size === 5);
}

// --- 测试 3：不存在文件 ---
{
  const size = getFileSize(path.join(tmpDir, 'nope.txt'));
  test('不存在返回0', size === 0);
}

// --- 测试 4：目录大小 ---
{
  const info = getDirInfo(tmpDir);
  test('文件数量', info.files.length === 4); // small.txt, medium.txt, large.js, sub/nested.ts
  test('忽略 node_modules', !info.files.some(f => f.path.includes('node_modules')));
  test('总大小 > 0', info.totalSize > 0);
  // 5 + 1024 + 10240 + 2048 = 13317
  test('总大小正确', info.totalSize === 13317);
}

// --- 测试 5：按大小排序 ---
{
  const info = getDirInfo(tmpDir);
  const sorted = info.files.sort((a, b) => b.size - a.size);
  test('最大文件在前', sorted[0].path.includes('large.js'));
  test('最小文件在后', sorted[sorted.length - 1].path.includes('small.txt'));
}

// --- 测试 6：嵌套文件 ---
{
  const info = getDirInfo(tmpDir);
  test('包含嵌套文件', info.files.some(f => f.path.includes('nested.ts')));
}

// --- 测试 7：按扩展名分组 ---
{
  const info = getDirInfo(tmpDir);
  const groups = groupByExtension(info.files);
  test('有 .txt 组', groups.some(g => g.ext === '.txt'));
  test('有 .js 组', groups.some(g => g.ext === '.js'));
  test('有 .ts 组', groups.some(g => g.ext === '.ts'));

  const txtGroup = groups.find(g => g.ext === '.txt')!;
  test('.txt 数量', txtGroup.count === 2);
  test('.txt 大小', txtGroup.totalSize === 1029); // 5 + 1024

  // 按大小降序
  test('按大小排序', groups[0].totalSize >= groups[groups.length - 1].totalSize);
}

// --- 测试 8：空目录 ---
{
  const emptyDir = path.join(tmpDir, 'empty');
  fs.mkdirSync(emptyDir);
  const info = getDirInfo(emptyDir);
  test('空目录文件数', info.files.length === 0);
  test('空目录大小', info.totalSize === 0);
}

// --- 测试 9：无扩展名文件 ---
{
  fs.writeFileSync(path.join(tmpDir, 'Makefile'), 'all:\n');
  const info = getDirInfo(tmpDir);
  const groups = groupByExtension(info.files);
  test('无扩展名组', groups.some(g => g.ext === '(无扩展名)'));
  fs.unlinkSync(path.join(tmpDir, 'Makefile'));
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /size 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
