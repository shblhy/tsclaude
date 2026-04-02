/**
 * 测试：文件读取状态追踪（Read File State）
 *
 * 对应 Claude Code 的 readFileState 机制
 * 追踪已读文件，防止盲目编辑和覆盖外部修改
 *
 * 运行方式：npx tsx tests/test_read_file_state.ts
 */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ReadFileState, type FileReadRecord } from '../src/services/read_file_state.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-rfs-test-'));

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 基本创建
// ============================================================
{
  const rfs = new ReadFileState();
  test('创建成功', rfs instanceof ReadFileState);
  test('初始无记录', !rfs.hasBeenRead('/nonexistent'));
}

// ============================================================
// Test 2: 标记文件为已读
// ============================================================
{
  const rfs = new ReadFileState();
  rfs.markRead('/tmp/test.txt', 'file content here');
  test('标记后已读', rfs.hasBeenRead('/tmp/test.txt'));
  test('其他文件未读', !rfs.hasBeenRead('/tmp/other.txt'));
}

// ============================================================
// Test 3: 获取读取记录
// ============================================================
{
  const rfs = new ReadFileState();
  rfs.markRead('/tmp/test.txt', 'content');
  const record = rfs.getRecord('/tmp/test.txt');
  test('记录非空', record !== undefined);
  test('记录有内容', record?.content === 'content');
  test('记录有时间戳', typeof record?.timestamp === 'number');
  test('时间戳合理', record!.timestamp <= Date.now() && record!.timestamp > Date.now() - 5000);
}

// ============================================================
// Test 4: 部分读取标记
// ============================================================
{
  const rfs = new ReadFileState();
  rfs.markRead('/tmp/partial.txt', 'partial', { offset: 10, limit: 50 });
  const record = rfs.getRecord('/tmp/partial.txt');
  test('部分读取有 offset', record?.offset === 10);
  test('部分读取有 limit', record?.limit === 50);
  test('部分读取标记为 partial', record?.isPartialView === true);
}

// ============================================================
// Test 5: 完整读取标记
// ============================================================
{
  const rfs = new ReadFileState();
  rfs.markRead('/tmp/full.txt', 'full content');
  const record = rfs.getRecord('/tmp/full.txt');
  test('完整读取无 offset', record?.offset === undefined);
  test('完整读取无 limit', record?.limit === undefined);
  test('完整读取不是 partial', record?.isPartialView !== true);
}

// ============================================================
// Test 6: 编辑前检查 - 未读文件
// ============================================================
{
  const rfs = new ReadFileState();
  const check = rfs.checkBeforeEdit('/tmp/notread.txt');
  test('未读文件不允许编辑', !check.allowed);
  test('原因是未读取', check.reason === 'not_read');
}

// ============================================================
// Test 7: 编辑前检查 - 已读文件（未修改）
// ============================================================
{
  const dir = join(tmpDir, 'rfs7');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'test.txt');
  writeFileSync(file, 'original content');

  const rfs = new ReadFileState();
  rfs.markRead(file, 'original content');

  const check = rfs.checkBeforeEdit(file);
  test('已读未修改允许编辑', check.allowed);
}

// ============================================================
// Test 8: 编辑前检查 - 文件被外部修改
// ============================================================
{
  const dir = join(tmpDir, 'rfs8');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'test.txt');
  writeFileSync(file, 'original');

  const rfs = new ReadFileState();
  rfs.markRead(file, 'original');

  // 模拟外部修改（写入不同内容）
  writeFileSync(file, 'externally modified');

  const check = rfs.checkBeforeEdit(file);
  test('外部修改后不允许编辑', !check.allowed);
  test('原因是被修改', check.reason === 'modified_since_read');
}

// ============================================================
// Test 9: 编辑后更新记录
// ============================================================
{
  const dir = join(tmpDir, 'rfs9');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'test.txt');
  writeFileSync(file, 'v1');

  const rfs = new ReadFileState();
  rfs.markRead(file, 'v1');

  // 编辑后更新
  writeFileSync(file, 'v2');
  rfs.markRead(file, 'v2');

  const check = rfs.checkBeforeEdit(file);
  test('更新后允许编辑', check.allowed);
}

// ============================================================
// Test 10: 部分读取允许编辑但标记
// ============================================================
{
  const rfs = new ReadFileState();
  rfs.markRead('/tmp/partial.txt', 'partial content', { offset: 0, limit: 100 });
  const check = rfs.checkBeforeEdit('/tmp/partial.txt');
  test('部分读取不允许编辑', !check.allowed);
  test('原因是部分视图', check.reason === 'partial_view');
}

// ============================================================
// Test 11: 文件不存在时的处理
// ============================================================
{
  const rfs = new ReadFileState();
  rfs.markRead('/tmp/deleted.txt', 'was here');

  // 文件不存在时尝试编辑
  const check = rfs.checkBeforeEdit('/tmp/nonexistent-path-xyz-123.txt');
  test('未读文件不允许', !check.allowed);
}

// ============================================================
// Test 12: 清除状态
// ============================================================
{
  const rfs = new ReadFileState();
  rfs.markRead('/tmp/a.txt', 'aaa');
  rfs.markRead('/tmp/b.txt', 'bbb');

  rfs.clear();
  test('清除后 a 未读', !rfs.hasBeenRead('/tmp/a.txt'));
  test('清除后 b 未读', !rfs.hasBeenRead('/tmp/b.txt'));
}

// ============================================================
// Test 13: 路径规范化
// ============================================================
{
  const rfs = new ReadFileState();
  rfs.markRead('/tmp/./test/../test/file.txt', 'content');
  test('规范化路径匹配', rfs.hasBeenRead('/tmp/test/file.txt'));
}

// ============================================================
// Test 14: 获取所有已读文件
// ============================================================
{
  const rfs = new ReadFileState();
  rfs.markRead('/tmp/a.txt', 'a');
  rfs.markRead('/tmp/b.txt', 'b');
  rfs.markRead('/tmp/c.txt', 'c');

  const files = rfs.getReadFiles();
  test('已读文件列表长度 3', files.length === 3);
  test('包含 a.txt', files.includes('/tmp/a.txt'));
  test('包含 b.txt', files.includes('/tmp/b.txt'));
  test('包含 c.txt', files.includes('/tmp/c.txt'));
}

// ============================================================
// 清理 & 汇总
// ============================================================
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\nRead file state tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
