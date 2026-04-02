/**
 * 测试：OperationLog - 文件操作审计日志
 *
 * Cycle 35：记录文件操作、查询、统计、格式化
 */

import { OperationLog, type FileOperation } from '../src/services/operation_log.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 初始状态 ──

console.log('初始状态');

{
  const log = new OperationLog();
  assertEq(log.count(), 0, '初始为空');
  assertEq(log.entries().length, 0, 'entries 为空');
}

// ── 记录操作 ──

console.log('记录操作');

{
  const log = new OperationLog();
  log.record('write', '/src/main.ts', { content: 'hello' });
  log.record('read', '/src/config.ts');
  log.record('edit', '/src/main.ts', { oldStr: 'hello', newStr: 'world' });

  assertEq(log.count(), 3, '3 条记录');
  assertEq(log.entries()[0].type, 'write', '第一条是 write');
  assertEq(log.entries()[0].path, '/src/main.ts', '路径正确');
}

// ── 按文件过滤 ──

console.log('按文件过滤');

{
  const log = new OperationLog();
  log.record('write', '/src/a.ts');
  log.record('read', '/src/b.ts');
  log.record('edit', '/src/a.ts');
  log.record('read', '/src/a.ts');

  const aOps = log.forFile('/src/a.ts');
  assertEq(aOps.length, 3, 'a.ts 有 3 个操作');

  const bOps = log.forFile('/src/b.ts');
  assertEq(bOps.length, 1, 'b.ts 有 1 个操作');
}

// ── 按类型过滤 ──

console.log('按类型过滤');

{
  const log = new OperationLog();
  log.record('write', '/a.ts');
  log.record('read', '/b.ts');
  log.record('read', '/c.ts');
  log.record('edit', '/a.ts');
  log.record('delete', '/d.ts');

  const reads = log.byType('read');
  assertEq(reads.length, 2, '2 次 read');

  const writes = log.byType('write');
  assertEq(writes.length, 1, '1 次 write');

  const deletes = log.byType('delete');
  assertEq(deletes.length, 1, '1 次 delete');
}

// ── 修改过的文件列表 ──

console.log('修改过的文件');

{
  const log = new OperationLog();
  log.record('read', '/a.ts');
  log.record('write', '/b.ts');
  log.record('edit', '/c.ts');
  log.record('read', '/d.ts');
  log.record('write', '/b.ts');   // 重复
  log.record('delete', '/e.ts');

  const modified = log.modifiedFiles();
  assertEq(modified.length, 3, '3 个被修改的文件（write/edit/delete）');
  assert(modified.includes('/b.ts'), '包含 /b.ts');
  assert(modified.includes('/c.ts'), '包含 /c.ts');
  assert(modified.includes('/e.ts'), '包含 /e.ts');
  assert(!modified.includes('/a.ts'), '不包含只读文件');
}

// ── 最后 N 条 ──

console.log('最后 N 条');

{
  const log = new OperationLog();
  log.record('read', '/a.ts');
  log.record('write', '/b.ts');
  log.record('edit', '/c.ts');
  log.record('read', '/d.ts');

  const last2 = log.last(2);
  assertEq(last2.length, 2, '返回 2 条');
  assertEq(last2[0].path, '/c.ts', '倒数第二');
  assertEq(last2[1].path, '/d.ts', '最后一条');
}

// ── 统计 ──

console.log('统计');

{
  const log = new OperationLog();
  log.record('read', '/a.ts');
  log.record('read', '/b.ts');
  log.record('write', '/c.ts');
  log.record('edit', '/d.ts');
  log.record('edit', '/e.ts');
  log.record('edit', '/f.ts');

  const stats = log.stats();
  assertEq(stats.read, 2, '2 次 read');
  assertEq(stats.write, 1, '1 次 write');
  assertEq(stats.edit, 3, '3 次 edit');
  assertEq(stats.delete, 0, '0 次 delete');
  assertEq(stats.total, 6, '总计 6 次');
}

// ── 清空 ──

console.log('清空');

{
  const log = new OperationLog();
  log.record('read', '/a.ts');
  log.clear();
  assertEq(log.count(), 0, '清空后为 0');
}

// ── entries 返回副本 ──

console.log('entries 副本');

{
  const log = new OperationLog();
  log.record('read', '/a.ts');
  const entries = log.entries();
  entries.push({ type: 'write', path: '/fake', timestamp: 0 });
  assertEq(log.count(), 1, '外部修改不影响');
}

// ── 大小限制 ──

console.log('大小限制');

{
  const log = new OperationLog(3);
  log.record('read', '/a.ts');
  log.record('read', '/b.ts');
  log.record('read', '/c.ts');
  log.record('read', '/d.ts');

  assertEq(log.count(), 3, '最多 3 条');
  assertEq(log.entries()[0].path, '/b.ts', '最旧的被移除');
}

// ── formatSummary ──

console.log('格式化摘要');

{
  const log = new OperationLog();
  log.record('read', '/src/main.ts');
  log.record('write', '/src/config.ts');
  log.record('edit', '/src/main.ts');

  const text = log.formatSummary();
  assert(typeof text === 'string', '返回字符串');
  assert(text.includes('main.ts'), '包含文件名');
  assert(text.includes('3') || text.includes('三'), '包含操作数');
}

{
  const log = new OperationLog();
  const text = log.formatSummary();
  assert(text.includes('暂无') || text.includes('0'), '空时有提示');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
