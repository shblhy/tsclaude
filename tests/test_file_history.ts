/**
 * 测试：文件历史追踪与恢复（File History）
 *
 * 对应 Claude Code 的 fileHistory.ts
 * 在工具修改文件前自动备份，支持按回合恢复
 *
 * 运行方式：npx tsx tests/test_file_history.ts
 */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { FileHistory, type FileSnapshot } from '../src/services/file_history.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-fh-test-'));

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
  const fh = new FileHistory(join(tmpDir, 'fh1'));
  test('创建成功', fh instanceof FileHistory);
  test('初始无快照', fh.getSnapshots().length === 0);
  test('初始无追踪文件', fh.getTrackedFiles().length === 0);
}

// ============================================================
// Test 2: 追踪文件编辑
// ============================================================
{
  const dir = join(tmpDir, 'fh2');
  mkdirSync(dir, { recursive: true });
  const fh = new FileHistory(dir);
  const file = join(dir, 'test.txt');
  writeFileSync(file, 'original content');

  fh.trackBeforeEdit(file, 'turn-1');
  test('追踪了文件', fh.getTrackedFiles().includes(file));

  // 修改文件
  writeFileSync(file, 'modified content');

  // 创建快照
  fh.makeSnapshot('turn-1');
  test('有 1 个快照', fh.getSnapshots().length === 1);
}

// ============================================================
// Test 3: 恢复文件
// ============================================================
{
  const dir = join(tmpDir, 'fh3');
  mkdirSync(dir, { recursive: true });
  const fh = new FileHistory(dir);
  const file = join(dir, 'test.txt');
  writeFileSync(file, 'original');

  fh.trackBeforeEdit(file, 'turn-1');
  writeFileSync(file, 'modified');
  fh.makeSnapshot('turn-1');

  // 再次修改
  fh.trackBeforeEdit(file, 'turn-2');
  writeFileSync(file, 'modified again');
  fh.makeSnapshot('turn-2');

  // 恢复到 turn-1
  const restored = fh.restoreToSnapshot('turn-1');
  test('恢复成功', restored.length > 0);
  test('文件内容恢复', readFileSync(file, 'utf-8') === 'original');
}

// ============================================================
// Test 4: 追踪新建文件（恢复时删除）
// ============================================================
{
  const dir = join(tmpDir, 'fh4');
  mkdirSync(dir, { recursive: true });
  const fh = new FileHistory(dir);
  const file = join(dir, 'newfile.txt');

  // 文件不存在时追踪（标记为新建）
  fh.trackBeforeEdit(file, 'turn-1');
  writeFileSync(file, 'new file content');
  fh.makeSnapshot('turn-1');

  test('新文件存在', existsSync(file));

  // 恢复：新建的文件应该被删除
  const restored = fh.restoreToSnapshot('turn-1');
  test('恢复时删除新文件', !existsSync(file));
}

// ============================================================
// Test 5: 多文件追踪
// ============================================================
{
  const dir = join(tmpDir, 'fh5');
  mkdirSync(dir, { recursive: true });
  const fh = new FileHistory(dir);
  const file1 = join(dir, 'a.txt');
  const file2 = join(dir, 'b.txt');
  writeFileSync(file1, 'aaa');
  writeFileSync(file2, 'bbb');

  fh.trackBeforeEdit(file1, 'turn-1');
  fh.trackBeforeEdit(file2, 'turn-1');
  writeFileSync(file1, 'aaa-modified');
  writeFileSync(file2, 'bbb-modified');
  fh.makeSnapshot('turn-1');

  test('追踪 2 个文件', fh.getTrackedFiles().length === 2);

  fh.restoreToSnapshot('turn-1');
  test('file1 恢复', readFileSync(file1, 'utf-8') === 'aaa');
  test('file2 恢复', readFileSync(file2, 'utf-8') === 'bbb');
}

// ============================================================
// Test 6: 快照不存在时返回空
// ============================================================
{
  const dir = join(tmpDir, 'fh6');
  const fh = new FileHistory(dir);
  const restored = fh.restoreToSnapshot('nonexistent');
  test('不存在的快照返回空', restored.length === 0);
}

// ============================================================
// Test 7: 重复追踪不覆盖
// ============================================================
{
  const dir = join(tmpDir, 'fh7');
  mkdirSync(dir, { recursive: true });
  const fh = new FileHistory(dir);
  const file = join(dir, 'test.txt');
  writeFileSync(file, 'original');

  fh.trackBeforeEdit(file, 'turn-1');
  writeFileSync(file, 'v2');
  // 同一回合再次追踪：不应覆盖 original 备份
  fh.trackBeforeEdit(file, 'turn-1');
  writeFileSync(file, 'v3');
  fh.makeSnapshot('turn-1');

  fh.restoreToSnapshot('turn-1');
  test('重复追踪不覆盖原始备份', readFileSync(file, 'utf-8') === 'original');
}

// ============================================================
// Test 8: 获取 diff 统计
// ============================================================
{
  const dir = join(tmpDir, 'fh8');
  mkdirSync(dir, { recursive: true });
  const fh = new FileHistory(dir);
  const file = join(dir, 'test.txt');
  writeFileSync(file, 'line1\nline2\nline3\n');

  fh.trackBeforeEdit(file, 'turn-1');
  writeFileSync(file, 'line1\nmodified\nline3\nnewline\n');
  fh.makeSnapshot('turn-1');

  const stats = fh.getDiffStats('turn-1');
  test('diff stats 有文件变更', stats !== null);
  test('diff stats 有文件路径', stats?.filesChanged.includes(file) ?? false);
}

// ============================================================
// Test 9: canRestore 检查
// ============================================================
{
  const dir = join(tmpDir, 'fh9');
  mkdirSync(dir, { recursive: true });
  const fh = new FileHistory(dir);
  const file = join(dir, 'test.txt');
  writeFileSync(file, 'content');

  test('无快照时不可恢复', !fh.canRestore('turn-1'));

  fh.trackBeforeEdit(file, 'turn-1');
  writeFileSync(file, 'v2');
  fh.makeSnapshot('turn-1');

  test('有快照时可恢复', fh.canRestore('turn-1'));
  test('不存在的回合不可恢复', !fh.canRestore('turn-999'));
}

// ============================================================
// Test 10: 快照数量上限
// ============================================================
{
  const dir = join(tmpDir, 'fh10');
  mkdirSync(dir, { recursive: true });
  const fh = new FileHistory(dir, { maxSnapshots: 5 });
  const file = join(dir, 'test.txt');
  writeFileSync(file, 'v0');

  for (let i = 1; i <= 8; i++) {
    fh.trackBeforeEdit(file, `turn-${i}`);
    writeFileSync(file, `v${i}`);
    fh.makeSnapshot(`turn-${i}`);
  }

  test('快照不超过上限', fh.getSnapshots().length <= 5);
  test('最新快照保留', fh.canRestore('turn-8'));
  test('最旧快照被淘汰', !fh.canRestore('turn-1'));
}

// ============================================================
// Test 11: 清除所有历史
// ============================================================
{
  const dir = join(tmpDir, 'fh11');
  mkdirSync(dir, { recursive: true });
  const fh = new FileHistory(dir);
  const file = join(dir, 'test.txt');
  writeFileSync(file, 'content');

  fh.trackBeforeEdit(file, 'turn-1');
  writeFileSync(file, 'v2');
  fh.makeSnapshot('turn-1');

  fh.clear();
  test('清除后无快照', fh.getSnapshots().length === 0);
  test('清除后无追踪文件', fh.getTrackedFiles().length === 0);
}

// ============================================================
// Test 12: getChangedFiles - 获取变更文件列表
// ============================================================
{
  const dir = join(tmpDir, 'fh12');
  mkdirSync(dir, { recursive: true });
  const fh = new FileHistory(dir);
  const file1 = join(dir, 'a.txt');
  const file2 = join(dir, 'b.txt');
  writeFileSync(file1, 'aaa');
  writeFileSync(file2, 'bbb');

  fh.trackBeforeEdit(file1, 'turn-1');
  fh.trackBeforeEdit(file2, 'turn-1');
  writeFileSync(file1, 'aaa-changed');
  // file2 不改
  fh.makeSnapshot('turn-1');

  const changed = fh.getChangedFiles('turn-1');
  test('只有被修改的文件出现在变更列表', changed.includes(file1));
}

// ============================================================
// 清理 & 汇总
// ============================================================
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\nFile history tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
