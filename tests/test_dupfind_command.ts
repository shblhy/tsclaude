/**
 * 测试：/dupfind 命令 - 重复文件查找
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 计算文件内容哈希 */
function fileHash(filePath: string): string {
  const content = fs.readFileSync(filePath);
  return crypto.createHash('md5').update(content).digest('hex');
}

/** 查找重复文件 */
function findDuplicates(
  dirPath: string,
  ignoreSet: Set<string> = new Set(['node_modules', '.git', 'dist']),
): Map<string, string[]> {
  const hashMap = new Map<string, string[]>();

  function walk(dir: string): void {
    let entries: fs.Dirent[];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }

    for (const entry of entries) {
      if (entry.isDirectory() && ignoreSet.has(entry.name)) continue;
      if (entry.name.startsWith('.') && entry.isDirectory()) continue;

      const fp = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fp);
      } else {
        try {
          const stat = fs.statSync(fp);
          if (stat.size === 0) continue; // 跳过空文件
          const hash = fileHash(fp);
          const existing = hashMap.get(hash) || [];
          existing.push(fp);
          hashMap.set(hash, existing);
        } catch { /* skip */ }
      }
    }
  }

  walk(dirPath);

  // 只保留有重复的
  const duplicates = new Map<string, string[]>();
  for (const [hash, files] of hashMap) {
    if (files.length > 1) {
      duplicates.set(hash, files);
    }
  }
  return duplicates;
}

/** 计算可回收空间 */
function reclaimableSpace(
  duplicates: Map<string, string[]>,
): number {
  let total = 0;
  for (const [, files] of duplicates) {
    // 保留一个，其余可回收
    const size = fs.statSync(files[0]).size;
    total += size * (files.length - 1);
  }
  return total;
}

// 创建测试目录
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-dup-'));

// 重复文件组1
fs.writeFileSync(path.join(tmpDir, 'a.txt'), 'duplicate content');
fs.writeFileSync(path.join(tmpDir, 'b.txt'), 'duplicate content');
fs.mkdirSync(path.join(tmpDir, 'sub'));
fs.writeFileSync(path.join(tmpDir, 'sub', 'c.txt'), 'duplicate content');

// 重复文件组2
fs.writeFileSync(path.join(tmpDir, 'x.js'), 'another dup');
fs.writeFileSync(path.join(tmpDir, 'y.js'), 'another dup');

// 唯一文件
fs.writeFileSync(path.join(tmpDir, 'unique.ts'), 'unique content here');

// 空文件（应被跳过）
fs.writeFileSync(path.join(tmpDir, 'empty1.txt'), '');
fs.writeFileSync(path.join(tmpDir, 'empty2.txt'), '');

// node_modules（应被忽略）
fs.mkdirSync(path.join(tmpDir, 'node_modules'));
fs.writeFileSync(path.join(tmpDir, 'node_modules', 'dup.txt'), 'duplicate content');

// --- 测试 1：文件哈希 ---
{
  const h1 = fileHash(path.join(tmpDir, 'a.txt'));
  const h2 = fileHash(path.join(tmpDir, 'b.txt'));
  const h3 = fileHash(path.join(tmpDir, 'unique.ts'));
  test('相同内容相同哈希', h1 === h2);
  test('不同内容不同哈希', h1 !== h3);
  test('哈希为32位hex', h1.length === 32);
}

// --- 测试 2：查找重复 ---
{
  const dups = findDuplicates(tmpDir);
  test('找到2组重复', dups.size === 2);
}

// --- 测试 3：重复组大小 ---
{
  const dups = findDuplicates(tmpDir);
  const sizes = [...dups.values()].map(f => f.length).sort((a, b) => b - a);
  test('3文件组', sizes[0] === 3);
  test('2文件组', sizes[1] === 2);
}

// --- 测试 4：忽略 node_modules ---
{
  const dups = findDuplicates(tmpDir);
  for (const [, files] of dups) {
    test('不含 node_modules', !files.some(f => f.includes('node_modules')));
    break; // 只检查第一组
  }
}

// --- 测试 5：跳过空文件 ---
{
  const dups = findDuplicates(tmpDir);
  for (const [, files] of dups) {
    test('不含空文件', !files.some(f => f.includes('empty')));
  }
}

// --- 测试 6：可回收空间 ---
{
  const dups = findDuplicates(tmpDir);
  const space = reclaimableSpace(dups);
  test('可回收 > 0', space > 0);
  // 'duplicate content' = 17 bytes, 2 copies reclaimable = 34
  // 'another dup' = 11 bytes, 1 copy reclaimable = 11
  // total = 45
  test('可回收空间正确', space === 45);
}

// --- 测试 7：无重复目录 ---
{
  const nodup = path.join(tmpDir, 'nodup');
  fs.mkdirSync(nodup);
  fs.writeFileSync(path.join(nodup, 'a.txt'), 'aaa');
  fs.writeFileSync(path.join(nodup, 'b.txt'), 'bbb');
  const dups = findDuplicates(nodup);
  test('无重复', dups.size === 0);
}

// --- 测试 8：空目录 ---
{
  const emptyDir = path.join(tmpDir, 'emptydir');
  fs.mkdirSync(emptyDir);
  const dups = findDuplicates(emptyDir);
  test('空目录无重复', dups.size === 0);
}

// --- 测试 9：嵌套重复 ---
{
  const dups = findDuplicates(tmpDir);
  let foundNested = false;
  for (const [, files] of dups) {
    if (files.some(f => f.includes('sub/'))) {
      foundNested = true;
      break;
    }
  }
  test('检测嵌套重复', foundNested);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /dupfind 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
