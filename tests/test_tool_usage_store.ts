/**
 * 工具使用统计持久化聚合器测试
 * 测试跨会话的工具调用统计存储、聚合和报告
 *
 * 运行方式：npx tsx tests/test_tool_usage_store.ts
 */
import {
  ToolUsageStore,
  type ToolUsageEntry,
  type ToolAggregateStats,
} from '../src/services/tool_usage_store.js';
import * as os from 'node:os';
import * as path from 'node:path';
import * as fs from 'node:fs';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 使用临时目录
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-stats-test-'));

function cleanup() {
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
}

// 测试 1：空存储无统计
{
  const store = new ToolUsageStore(tmpDir + '/empty');
  const stats = store.getAll();
  assert('空存储-无统计', stats.length === 0, `数量: ${stats.length}`);
}

// 测试 2：记录工具调用并聚合
{
  const store = new ToolUsageStore(path.join(tmpDir, 'test2'));
  store.record({ toolName: 'Bash', durationMs: 100, isError: false });
  store.record({ toolName: 'Bash', durationMs: 200, isError: false });
  store.record({ toolName: 'Read', durationMs: 50, isError: false });

  const stats = store.getAll();
  assert('记录后-有统计', stats.length >= 2, `数量: ${stats.length}`);

  const bashStats = stats.find(s => s.toolName === 'Bash');
  assert('Bash-调用次数正确', bashStats?.callCount === 2, `count: ${bashStats?.callCount}`);
  assert('Bash-总耗时正确', bashStats?.totalDurationMs === 300, `total: ${bashStats?.totalDurationMs}`);
  assert('Bash-平均耗时正确', bashStats?.avgDurationMs === 150, `avg: ${bashStats?.avgDurationMs}`);
}

// 测试 3：错误率统计
{
  const store = new ToolUsageStore(path.join(tmpDir, 'test3'));
  store.record({ toolName: 'Bash', durationMs: 100, isError: false });
  store.record({ toolName: 'Bash', durationMs: 100, isError: true });
  store.record({ toolName: 'Bash', durationMs: 100, isError: true });

  const stats = store.getAll();
  const bash = stats.find(s => s.toolName === 'Bash');
  assert('错误率-2/3', bash?.errorCount === 2, `errorCount: ${bash?.errorCount}`);
  assert('成功次数-1', bash?.successCount === 1, `successCount: ${bash?.successCount}`);
}

// 测试 4：数据持久化到磁盘
{
  const storePath = path.join(tmpDir, 'persist-test');
  const store1 = new ToolUsageStore(storePath);
  store1.record({ toolName: 'Write', durationMs: 80, isError: false });
  store1.flush(); // 写入磁盘

  // 创建新实例，从磁盘加载
  const store2 = new ToolUsageStore(storePath);
  const stats = store2.getAll();
  const writeStats = stats.find(s => s.toolName === 'Write');
  assert('持久化-从磁盘加载', writeStats !== undefined, `stats: ${stats.map(s => s.toolName)}`);
  assert('持久化-调用次数正确', writeStats?.callCount === 1, `count: ${writeStats?.callCount}`);
}

// 测试 5：getStats 获取单个工具统计
{
  const store = new ToolUsageStore(path.join(tmpDir, 'test5'));
  store.record({ toolName: 'Grep', durationMs: 30, isError: false });
  store.record({ toolName: 'Grep', durationMs: 40, isError: false });

  const stats = store.getStats('Grep');
  assert('getStats-不为null', stats !== null, '期望非 null');
  assert('getStats-调用次数', stats?.callCount === 2, `count: ${stats?.callCount}`);
}

// 测试 6：getStats 不存在的工具返回 null
{
  const store = new ToolUsageStore(path.join(tmpDir, 'test6'));
  const stats = store.getStats('NonExistentTool');
  assert('不存在工具-返回null', stats === null, `stats: ${stats}`);
}

// 测试 7：getTopTools 返回最常用工具（按调用次数）
{
  const store = new ToolUsageStore(path.join(tmpDir, 'test7'));
  for (let i = 0; i < 10; i++) store.record({ toolName: 'Bash', durationMs: 50, isError: false });
  for (let i = 0; i < 5; i++) store.record({ toolName: 'Read', durationMs: 20, isError: false });
  for (let i = 0; i < 3; i++) store.record({ toolName: 'Write', durationMs: 30, isError: false });

  const top = store.getTopTools(2);
  assert('topTools-数量<=2', top.length <= 2, `数量: ${top.length}`);
  assert('topTools-Bash第一', top[0]?.toolName === 'Bash', `第一: ${top[0]?.toolName}`);
}

// 测试 8：reset 清空内存统计（不删除磁盘）
{
  const store = new ToolUsageStore(path.join(tmpDir, 'test8'));
  store.record({ toolName: 'Glob', durationMs: 25, isError: false });
  store.reset();
  assert('reset-无统计', store.getAll().length === 0);
}

// 测试 9：formatReport 生成可读报告
{
  const store = new ToolUsageStore(path.join(tmpDir, 'test9'));
  store.record({ toolName: 'Bash', durationMs: 1500, isError: false });
  store.record({ toolName: 'Read', durationMs: 50, isError: false });
  const report = store.formatReport();
  assert('报告-非空', report.length > 0, report.slice(0, 50));
  assert('报告-包含Bash', report.includes('Bash'), report.slice(0, 200));
}

// 测试 10：统计包含 lastUsedAt 时间戳
{
  const store = new ToolUsageStore(path.join(tmpDir, 'test10'));
  const before = Date.now();
  store.record({ toolName: 'Edit', durationMs: 60, isError: false });
  const after = Date.now();
  const stats = store.getStats('Edit');
  assert('lastUsedAt-有效', (stats?.lastUsedAt ?? 0) >= before && (stats?.lastUsedAt ?? 0) <= after,
    `lastUsedAt: ${stats?.lastUsedAt}`);
}

cleanup();
console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
