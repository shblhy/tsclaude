/**
 * 测试：/hash 命令 - 文件哈希计算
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

/** 计算内容哈希 */
function computeHash(content: Buffer, algorithm: string): string {
  return crypto.createHash(algorithm).update(content).digest('hex');
}

/** 计算文件所有哈希 */
function computeFileHashes(filePath: string): {
  md5: string;
  sha1: string;
  sha256: string;
  size: number;
} | null {
  try {
    const content = fs.readFileSync(filePath);
    return {
      md5: computeHash(content, 'md5'),
      sha1: computeHash(content, 'sha1'),
      sha256: computeHash(content, 'sha256'),
      size: content.length,
    };
  } catch {
    return null;
  }
}

/** 验证哈希算法名 */
function isValidAlgorithm(algo: string): boolean {
  const valid = new Set(['md5', 'sha1', 'sha256', 'sha512', 'sha384']);
  return valid.has(algo.toLowerCase());
}

/** 比较两个文件是否相同 */
function filesEqual(path1: string, path2: string): boolean {
  try {
    const h1 = computeHash(fs.readFileSync(path1), 'sha256');
    const h2 = computeHash(fs.readFileSync(path2), 'sha256');
    return h1 === h2;
  } catch {
    return false;
  }
}

// 创建测试文件
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-hash-'));
fs.writeFileSync(path.join(tmpDir, 'test.txt'), 'hello world');
fs.writeFileSync(path.join(tmpDir, 'copy.txt'), 'hello world');
fs.writeFileSync(path.join(tmpDir, 'different.txt'), 'goodbye world');

// --- 测试 1：MD5 哈希 ---
{
  const content = Buffer.from('hello world');
  const hash = computeHash(content, 'md5');
  test('MD5 长度 32', hash.length === 32);
  test('MD5 已知值', hash === '5eb63bbbe01eeed093cb22bb8f5acdc3');
}

// --- 测试 2：SHA1 哈希 ---
{
  const content = Buffer.from('hello world');
  const hash = computeHash(content, 'sha1');
  test('SHA1 长度 40', hash.length === 40);
  test('SHA1 已知值', hash === '2aae6c35c94fcfb415dbe95f408b9ce91ee846ed');
}

// --- 测试 3：SHA256 哈希 ---
{
  const content = Buffer.from('hello world');
  const hash = computeHash(content, 'sha256');
  test('SHA256 长度 64', hash.length === 64);
  test('SHA256 前缀', hash.startsWith('b94d27b'));
}

// --- 测试 4：文件哈希 ---
{
  const result = computeFileHashes(path.join(tmpDir, 'test.txt'));
  test('文件哈希非空', result !== null);
  test('文件大小', result?.size === 11);
  test('文件 MD5', result?.md5 === '5eb63bbbe01eeed093cb22bb8f5acdc3');
}

// --- 测试 5：不存在文件 ---
{
  const result = computeFileHashes(path.join(tmpDir, 'nope.txt'));
  test('不存在返回null', result === null);
}

// --- 测试 6：空文件 ---
{
  fs.writeFileSync(path.join(tmpDir, 'empty.txt'), '');
  const result = computeFileHashes(path.join(tmpDir, 'empty.txt'));
  test('空文件有哈希', result !== null);
  test('空文件大小 0', result?.size === 0);
  // MD5 of empty string
  test('空文件 MD5', result?.md5 === 'd41d8cd98f00b204e9800998ecf8427e');
}

// --- 测试 7：算法验证 ---
{
  test('md5 有效', isValidAlgorithm('md5'));
  test('sha1 有效', isValidAlgorithm('sha1'));
  test('sha256 有效', isValidAlgorithm('sha256'));
  test('sha512 有效', isValidAlgorithm('sha512'));
  test('invalid 无效', !isValidAlgorithm('invalid'));
  test('大写有效', isValidAlgorithm('SHA256'));
}

// --- 测试 8：文件比较 ---
{
  test('相同文件', filesEqual(path.join(tmpDir, 'test.txt'), path.join(tmpDir, 'copy.txt')));
  test('不同文件', !filesEqual(path.join(tmpDir, 'test.txt'), path.join(tmpDir, 'different.txt')));
  test('不存在文件', !filesEqual(path.join(tmpDir, 'test.txt'), path.join(tmpDir, 'nope.txt')));
}

// --- 测试 9：一致性 ---
{
  const h1 = computeFileHashes(path.join(tmpDir, 'test.txt'));
  const h2 = computeFileHashes(path.join(tmpDir, 'test.txt'));
  test('重复计算一致', h1?.sha256 === h2?.sha256);
}

// --- 测试 10：大文件 ---
{
  const bigContent = Buffer.alloc(1024 * 100, 'x'); // 100KB
  fs.writeFileSync(path.join(tmpDir, 'big.bin'), bigContent);
  const result = computeFileHashes(path.join(tmpDir, 'big.bin'));
  test('大文件有哈希', result !== null);
  test('大文件大小', result?.size === 102400);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /hash 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
