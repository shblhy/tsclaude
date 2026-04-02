/**
 * 测试：文件读取 LRU 缓存
 * 运行方式：npx tsx tests/test_file_read_cache.ts
 */

import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  FileReadCache,
  getDefaultFileReadCache,
  resetDefaultFileReadCache,
} from '../src/infra/file_read_cache.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'test-file-read-cache-'));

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

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
// ─── Test 1: 读取不存在的文件返回 isError ────────────────────────────────
{
  const cache = new FileReadCache();
  const result = cache.read('/nonexistent/path/file.ts');
  assert('T1 不存在文件-isError', result.isError === true);
  assert('T1 不存在文件-fromCache=false', result.fromCache === false);
  assert('T1 不存在文件-内容含错误信息', result.content.includes('读取失败'));
}

// ─── Test 2: 正常读取文件 ────────────────────────────────────────────────
{
  const dir = join(tmpDir, 'test2');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'file.ts');
  writeFileSync(filePath, 'line1\nline2\nline3');

  const cache = new FileReadCache();
  const result = cache.read(filePath);
  assert('T2 正常读取-isError=false', result.isError === false);
  assert('T2 正常读取-fromCache=false', result.fromCache === false);
  assert('T2 正常读取-包含行号', result.content.includes('1\t'));
  assert('T2 正常读取-内容正确', result.content.includes('line1'));
}

// ─── Test 3: 第二次读取来自缓存 ─────────────────────────────────────────
{
  const dir = join(tmpDir, 'test3');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'file.ts');
  writeFileSync(filePath, 'cached content');

  const cache = new FileReadCache();
  cache.read(filePath); // 第一次
  const result2 = cache.read(filePath); // 第二次
  assert('T3 缓存命中-fromCache=true', result2.fromCache === true);
  assert('T3 缓存命中-内容正确', result2.content.includes('cached content'));
}

// ─── Test 4: 文件修改后缓存失效 ─────────────────────────────────────────
{
  const dir = join(tmpDir, 'test4');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'file.ts');
  writeFileSync(filePath, 'original');

  const cache = new FileReadCache();
  cache.read(filePath);

  // 修改文件（修改内容并等待确保 mtime 变化）
  await sleep(10);
  writeFileSync(filePath, 'modified');

  const result2 = cache.read(filePath);
  assert('T4 文件修改-fromCache=false', result2.fromCache === false);
  assert('T4 文件修改-新内容读取', result2.content.includes('modified'));
}

// ─── Test 5: offset 和 limit 选项 ────────────────────────────────────────
{
  const dir = join(tmpDir, 'test5');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'file.ts');
  writeFileSync(filePath, 'line1\nline2\nline3\nline4\nline5');

  const cache = new FileReadCache();
  const result = cache.read(filePath, { offset: 1, limit: 2 });
  assert('T5 offset/limit-isError=false', result.isError === false);
  assert('T5 offset/limit-包含line2', result.content.includes('line2'));
  assert('T5 offset/limit-包含line3', result.content.includes('line3'));
  assert('T5 offset/limit-不含line1', !result.content.includes('line1'));
  assert('T5 offset/limit-不含line4', !result.content.includes('line4'));
}

// ─── Test 6: 不同 offset/limit 的独立缓存键 ─────────────────────────────
{
  const dir = join(tmpDir, 'test6');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'file.ts');
  writeFileSync(filePath, 'a\nb\nc\nd');

  const cache = new FileReadCache();
  cache.read(filePath, { offset: 0, limit: 2 });
  cache.read(filePath, { offset: 2, limit: 2 });

  // 两次不同 offset 的第二次请求都应从缓存
  const r1 = cache.read(filePath, { offset: 0, limit: 2 });
  const r2 = cache.read(filePath, { offset: 2, limit: 2 });
  assert('T6 独立键-r1 from cache', r1.fromCache === true);
  assert('T6 独立键-r2 from cache', r2.fromCache === true);
  assert('T6 独立键-r1 内容含a', r1.content.includes('a'));
  assert('T6 独立键-r2 内容含c', r2.content.includes('c'));
}

// ─── Test 7: invalidate 使特定文件失效 ──────────────────────────────────
{
  const dir = join(tmpDir, 'test7');
  mkdirSync(dir, { recursive: true });
  const f1 = join(dir, 'f1.ts');
  const f2 = join(dir, 'f2.ts');
  writeFileSync(f1, 'content1');
  writeFileSync(f2, 'content2');

  const cache = new FileReadCache();
  cache.read(f1);
  cache.read(f2);

  cache.invalidate(f1);

  const r1 = cache.read(f1); // 应重新读取
  const r2 = cache.read(f2); // 应仍在缓存
  assert('T7 invalidate-f1 fromCache=false', r1.fromCache === false);
  assert('T7 invalidate-f2 fromCache=true', r2.fromCache === true);
}

// ─── Test 8: clear 清空所有缓存 ──────────────────────────────────────────
{
  const dir = join(tmpDir, 'test8');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'file.ts');
  writeFileSync(filePath, 'hello');

  const cache = new FileReadCache();
  cache.read(filePath);
  assert('T8 clear前-size>0', cache.size > 0);

  cache.clear();
  assert('T8 clear后-size=0', cache.size === 0);

  const result = cache.read(filePath);
  assert('T8 clear后-fromCache=false', result.fromCache === false);
}

// ─── Test 9: stats 统计 ──────────────────────────────────────────────────
{
  const dir = join(tmpDir, 'test9');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'file.ts');
  writeFileSync(filePath, 'stats test');

  const cache = new FileReadCache();
  cache.read(filePath); // miss
  cache.read(filePath); // hit
  cache.read(filePath); // hit

  const stats = cache.stats();
  assert('T9 stats-hits>=2', stats.hits >= 2);
  assert('T9 stats-misses>=1', stats.misses >= 1);
  assert('T9 stats-hitRate>0', stats.hitRate > 0);
}

// ─── Test 10: 容量限制（设置小容量） ─────────────────────────────────────
{
  const dir = join(tmpDir, 'test10');
  mkdirSync(dir, { recursive: true });

  const cache = new FileReadCache(3, 60_000); // 容量 3

  // 写入 4 个不同文件
  for (let i = 1; i <= 4; i++) {
    const fp = join(dir, `file${i}.ts`);
    writeFileSync(fp, `content${i}`);
    cache.read(fp);
  }

  assert('T10 容量限制-size<=3', cache.size <= 3);
}

// ─── Test 11: TTL 过期 ───────────────────────────────────────────────────
{
  const dir = join(tmpDir, 'test11');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'file.ts');
  writeFileSync(filePath, 'ttl test');

  const cache = new FileReadCache(100, 50); // TTL 50ms
  cache.read(filePath); // 填充缓存

  await sleep(80); // 等 TTL 过期

  const result = cache.read(filePath);
  assert('T11 TTL过期-fromCache=false', result.fromCache === false);
}

// ─── Test 12: 全局单例 ───────────────────────────────────────────────────
{
  resetDefaultFileReadCache();
  const c1 = getDefaultFileReadCache();
  const c2 = getDefaultFileReadCache();
  assert('T12 单例-同一实例', c1 === c2);

  resetDefaultFileReadCache();
  const c3 = getDefaultFileReadCache();
  assert('T12 reset后-新实例', c1 !== c3);
}

// ─── Test 13: 空文件 ─────────────────────────────────────────────────────
{
  const dir = join(tmpDir, 'test13');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'empty.ts');
  writeFileSync(filePath, '');

  const cache = new FileReadCache();
  const result = cache.read(filePath);
  assert('T13 空文件-isError=false', result.isError === false);
  assert('T13 空文件-fromCache=false', result.fromCache === false);

  const result2 = cache.read(filePath);
  assert('T13 空文件-第二次缓存', result2.fromCache === true);
}

// ─── Test 14: 大文件截断（limit 控制） ───────────────────────────────────
{
  const dir = join(tmpDir, 'test14');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'big.ts');
  const lines = Array.from({ length: 500 }, (_, i) => `line ${i + 1}`).join('\n');
  writeFileSync(filePath, lines);

  const cache = new FileReadCache();
  const result = cache.read(filePath, { limit: 10 });
  const lineCount = result.content.split('\n').length;
  assert('T14 大文件-行数<=10', lineCount <= 10);
  assert('T14 大文件-isError=false', result.isError === false);
}

// ─── Test 15: 并发读取同一文件 ───────────────────────────────────────────
{
  const dir = join(tmpDir, 'test15');
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'concurrent.ts');
  writeFileSync(filePath, 'concurrent test\nline2');

  const cache = new FileReadCache();

  // 模拟并发（同步）
  const results = [
    cache.read(filePath),
    cache.read(filePath),
    cache.read(filePath),
  ];

  assert('T15 并发-所有成功', results.every(r => !r.isError));
  assert('T15 并发-第一次fromCache=false', results[0].fromCache === false);
  assert('T15 并发-后续fromCache=true', results[1].fromCache === true && results[2].fromCache === true);
}

// ─── 清理 ─────────────────────────────────────────────────────────────────
try { rmSync(tmpDir, { recursive: true }); } catch {}

console.log(`\n结果: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
}

main().catch(e => { console.error(e); process.exit(1); });
