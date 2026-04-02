/**
 * 测试：ToolCallStats - 工具调用统计
 *
 * 对应 Cycle 21：跟踪工具调用次数、耗时、成功/失败率
 */

import { ToolCallStats, type ToolCallRecord, type ToolSummary } from '../src/services/tool_call_stats.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) {
    passed++;
  } else {
    failed++;
    console.error(`  FAIL: ${msg}`);
  }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) {
    passed++;
  } else {
    failed++;
    console.error(`  FAIL: ${msg} — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

function assertApprox(actual: number, expected: number, tolerance: number, msg: string): void {
  if (Math.abs(actual - expected) <= tolerance) {
    passed++;
  } else {
    failed++;
    console.error(`  FAIL: ${msg} — expected ~${expected}±${tolerance}, got ${actual}`);
  }
}

// ── 基本功能 ──

console.log('基本功能');

{
  const stats = new ToolCallStats();
  assertEq(stats.totalCalls(), 0, '初始状态 totalCalls=0');
  assertEq(stats.totalErrors(), 0, '初始状态 totalErrors=0');
  assertEq(stats.records().length, 0, '初始状态 records 为空');
}

// ── 记录工具调用 ──

console.log('记录工具调用');

{
  const stats = new ToolCallStats();
  stats.record({ toolName: 'Read', durationMs: 50, isError: false });
  stats.record({ toolName: 'Read', durationMs: 30, isError: false });
  stats.record({ toolName: 'Bash', durationMs: 200, isError: false });
  stats.record({ toolName: 'Read', durationMs: 100, isError: true });

  assertEq(stats.totalCalls(), 4, '总调用次数=4');
  assertEq(stats.totalErrors(), 1, '总错误次数=1');
  assertEq(stats.records().length, 4, 'records 长度=4');
}

// ── 按工具汇总 ──

console.log('按工具汇总');

{
  const stats = new ToolCallStats();
  stats.record({ toolName: 'Read', durationMs: 50, isError: false });
  stats.record({ toolName: 'Read', durationMs: 30, isError: false });
  stats.record({ toolName: 'Read', durationMs: 100, isError: true });
  stats.record({ toolName: 'Bash', durationMs: 200, isError: false });
  stats.record({ toolName: 'Edit', durationMs: 80, isError: false });
  stats.record({ toolName: 'Edit', durationMs: 120, isError: true });

  const summary = stats.summaryByTool();

  // Read: 3 calls, 1 error, avg 60ms, total 180ms
  const readSummary = summary.find(s => s.toolName === 'Read')!;
  assert(readSummary !== undefined, 'Read 存在于汇总中');
  assertEq(readSummary.callCount, 3, 'Read callCount=3');
  assertEq(readSummary.errorCount, 1, 'Read errorCount=1');
  assertEq(readSummary.totalDurationMs, 180, 'Read totalDuration=180');
  assertApprox(readSummary.avgDurationMs, 60, 0.01, 'Read avgDuration≈60');

  // Bash: 1 call, 0 errors
  const bashSummary = summary.find(s => s.toolName === 'Bash')!;
  assertEq(bashSummary.callCount, 1, 'Bash callCount=1');
  assertEq(bashSummary.errorCount, 0, 'Bash errorCount=0');
  assertEq(bashSummary.totalDurationMs, 200, 'Bash totalDuration=200');

  // Edit: 2 calls, 1 error
  const editSummary = summary.find(s => s.toolName === 'Edit')!;
  assertEq(editSummary.callCount, 2, 'Edit callCount=2');
  assertEq(editSummary.errorCount, 1, 'Edit errorCount=1');
}

// ── 排序：按调用次数降序 ──

console.log('排序：按调用次数降序');

{
  const stats = new ToolCallStats();
  stats.record({ toolName: 'Bash', durationMs: 10, isError: false });
  stats.record({ toolName: 'Read', durationMs: 10, isError: false });
  stats.record({ toolName: 'Read', durationMs: 10, isError: false });
  stats.record({ toolName: 'Read', durationMs: 10, isError: false });
  stats.record({ toolName: 'Edit', durationMs: 10, isError: false });
  stats.record({ toolName: 'Edit', durationMs: 10, isError: false });

  const summary = stats.summaryByTool();
  assertEq(summary[0].toolName, 'Read', '第一名是 Read (3次)');
  assertEq(summary[1].toolName, 'Edit', '第二名是 Edit (2次)');
  assertEq(summary[2].toolName, 'Bash', '第三名是 Bash (1次)');
}

// ── 开始/结束计时 ──

console.log('开始/结束计时');

{
  const stats = new ToolCallStats();
  const callId = stats.startCall('Read');
  // 模拟一些时间
  const start = Date.now();
  while (Date.now() - start < 10) { /* busy wait */ }
  stats.endCall(callId, false);

  assertEq(stats.totalCalls(), 1, 'startCall+endCall 产生一条记录');
  const rec = stats.records()[0];
  assert(rec.durationMs >= 5, 'duration >= 5ms（有实际耗时）');
  assertEq(rec.isError, false, 'isError=false');
  assertEq(rec.toolName, 'Read', 'toolName=Read');
}

// ── endCall 标记错误 ──

console.log('endCall 标记错误');

{
  const stats = new ToolCallStats();
  const callId = stats.startCall('Bash');
  stats.endCall(callId, true);

  assertEq(stats.totalErrors(), 1, 'endCall(true) 标记为错误');
  assertEq(stats.records()[0].isError, true, 'record.isError=true');
}

// ── endCall 未知 ID 不抛错 ──

console.log('endCall 未知 ID');

{
  const stats = new ToolCallStats();
  stats.endCall('nonexistent', false); // should not throw
  assertEq(stats.totalCalls(), 0, '未知 ID 不产生记录');
}

// ── reset 清空所有数据 ──

console.log('reset 清空');

{
  const stats = new ToolCallStats();
  stats.record({ toolName: 'Read', durationMs: 50, isError: false });
  stats.record({ toolName: 'Bash', durationMs: 100, isError: true });
  assertEq(stats.totalCalls(), 2, 'reset 前有2条');
  stats.reset();
  assertEq(stats.totalCalls(), 0, 'reset 后为0');
  assertEq(stats.records().length, 0, 'reset 后 records 为空');
  assertEq(stats.summaryByTool().length, 0, 'reset 后 summary 为空');
}

// ── records 返回副本（不可变） ──

console.log('records 返回副本');

{
  const stats = new ToolCallStats();
  stats.record({ toolName: 'Read', durationMs: 50, isError: false });
  const recs = stats.records();
  recs.push({ toolName: 'Fake', durationMs: 0, isError: false, timestamp: 0 });
  assertEq(stats.records().length, 1, '外部修改不影响内部数据');
}

// ── 总耗时 ──

console.log('总耗时统计');

{
  const stats = new ToolCallStats();
  stats.record({ toolName: 'Read', durationMs: 50, isError: false });
  stats.record({ toolName: 'Bash', durationMs: 200, isError: false });
  stats.record({ toolName: 'Read', durationMs: 100, isError: true });
  assertEq(stats.totalDurationMs(), 350, '总耗时=350ms');
}

// ── 格式化输出 ──

console.log('格式化输出');

{
  const stats = new ToolCallStats();
  stats.record({ toolName: 'Read', durationMs: 50, isError: false });
  stats.record({ toolName: 'Read', durationMs: 30, isError: false });
  stats.record({ toolName: 'Bash', durationMs: 2500, isError: true });

  const output = stats.formatSummary();
  assert(typeof output === 'string', 'formatSummary 返回字符串');
  assert(output.includes('Read'), '输出包含 Read');
  assert(output.includes('Bash'), '输出包含 Bash');
  assert(output.includes('3'), '输出包含总次数 3');
  assert(output.includes('1'), '输出包含错误次数');
}

// ── 空状态格式化 ──

console.log('空状态格式化');

{
  const stats = new ToolCallStats();
  const output = stats.formatSummary();
  assert(output.includes('无') || output.includes('暂无') || output.includes('0'), '空状态有提示');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
