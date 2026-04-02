/**
 * 测试：FileChangeDetector - 文件变更检测
 *
 * Cycle 31：跟踪文件修改时间，检测外部变更
 */

import { FileChangeDetector } from '../src/services/file_change_detector.js';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

const tmpDir = mkdtempSync(join(tmpdir(), 'fcdetect-'));

// ── 初始状态 ──

console.log('初始状态');

{
  const det = new FileChangeDetector();
  assertEq(det.trackedCount(), 0, '初始无跟踪文件');
  assertEq(det.getChangedFiles().length, 0, '无变更');
}

// ── 记录文件访问 ──

console.log('记录文件访问');

{
  const file = join(tmpDir, 'test1.txt');
  writeFileSync(file, 'hello');

  const det = new FileChangeDetector();
  det.markAccessed(file);
  assertEq(det.trackedCount(), 1, '跟踪 1 个文件');
  assert(det.isTracked(file), '文件被跟踪');
}

// ── 未变更的文件 ──

console.log('未变更的文件');

{
  const file = join(tmpDir, 'test2.txt');
  writeFileSync(file, 'content');

  const det = new FileChangeDetector();
  det.markAccessed(file);

  const changed = det.getChangedFiles();
  assertEq(changed.length, 0, '未修改无变更');
  assertEq(det.hasChanged(file), false, 'hasChanged=false');
}

// ── 检测外部修改 ──

console.log('检测外部修改');

async function testExternalChange() {
  const file = join(tmpDir, 'test3.txt');
  writeFileSync(file, 'original');

  const det = new FileChangeDetector();
  det.markAccessed(file);

  // 等一小段时间确保时间戳不同
  await new Promise(r => setTimeout(r, 50));
  writeFileSync(file, 'modified externally');

  assert(det.hasChanged(file), '检测到外部修改');
  const changed = det.getChangedFiles();
  assert(changed.includes(file), '变更列表包含该文件');
}

// ── 文件删除检测 ──

console.log('文件删除检测');

{
  const file = join(tmpDir, 'test4.txt');
  writeFileSync(file, 'will be deleted');

  const det = new FileChangeDetector();
  det.markAccessed(file);

  rmSync(file);
  // 删除也算变更
  assert(det.hasChanged(file), '检测到文件删除');
}

// ── 不存在的文件 ──

console.log('不存在的文件');

{
  const det = new FileChangeDetector();
  det.markAccessed('/nonexistent/path/file.txt');
  // 文件不存在时记录也不报错
  assertEq(det.trackedCount(), 1, '仍然跟踪');
}

// ── 刷新记录 ──

console.log('刷新记录');

async function testRefresh() {
  const file = join(tmpDir, 'test5.txt');
  writeFileSync(file, 'v1');

  const det = new FileChangeDetector();
  det.markAccessed(file);

  await new Promise(r => setTimeout(r, 50));
  writeFileSync(file, 'v2');
  assert(det.hasChanged(file), '修改后有变更');

  // 重新标记访问（相当于 refresh）
  det.markAccessed(file);
  assertEq(det.hasChanged(file), false, '刷新后无变更');
}

// ── 清除跟踪 ──

console.log('清除跟踪');

{
  const file = join(tmpDir, 'test6.txt');
  writeFileSync(file, 'data');

  const det = new FileChangeDetector();
  det.markAccessed(file);
  det.untrack(file);
  assertEq(det.trackedCount(), 0, 'untrack 后为 0');
  assertEq(det.isTracked(file), false, '不再跟踪');
}

{
  const det = new FileChangeDetector();
  det.markAccessed(join(tmpDir, 'a.txt'));
  det.markAccessed(join(tmpDir, 'b.txt'));
  det.clear();
  assertEq(det.trackedCount(), 0, 'clear 后为 0');
}

// ── 多文件 ──

console.log('多文件');

async function testMultipleFiles() {
  const file1 = join(tmpDir, 'multi1.txt');
  const file2 = join(tmpDir, 'multi2.txt');
  const file3 = join(tmpDir, 'multi3.txt');

  writeFileSync(file1, 'a');
  writeFileSync(file2, 'b');
  writeFileSync(file3, 'c');

  const det = new FileChangeDetector();
  det.markAccessed(file1);
  det.markAccessed(file2);
  det.markAccessed(file3);

  await new Promise(r => setTimeout(r, 50));
  writeFileSync(file1, 'a-modified');
  writeFileSync(file3, 'c-modified');
  // file2 未修改

  const changed = det.getChangedFiles();
  assertEq(changed.length, 2, '2 个文件变更');
  assert(changed.includes(file1), 'file1 变更');
  assert(!changed.includes(file2), 'file2 未变更');
  assert(changed.includes(file3), 'file3 变更');
}

// ── trackedFiles ──

console.log('trackedFiles');

{
  const det = new FileChangeDetector();
  det.markAccessed('/a/b.ts');
  det.markAccessed('/c/d.ts');

  const tracked = det.trackedFiles();
  assertEq(tracked.length, 2, '2 个跟踪文件');
  assert(tracked.includes('/a/b.ts'), '包含 /a/b.ts');
}

// ── 运行异步测试 ──

async function runAll() {
  await testExternalChange();
  await testRefresh();
  await testMultipleFiles();

  console.log(`\n结果: ${passed} passed, ${failed} failed`);

  // 清理
  rmSync(tmpDir, { recursive: true, force: true });
  process.exit(failed > 0 ? 1 : 0);
}

runAll().catch(e => {
  console.error('异步测试异常:', e);
  rmSync(tmpDir, { recursive: true, force: true });
  process.exit(1);
});
