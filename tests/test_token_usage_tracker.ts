/**
 * 测试：TokenUsageTracker - Token 使用量跟踪
 *
 * Cycle 26：跟踪整个会话的 token 消耗、分轮记录、费用估算
 */

import { TokenUsageTracker, type TurnUsage } from '../src/services/token_usage_tracker.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

function assertApprox(actual: number, expected: number, tolerance: number, msg: string): void {
  if (Math.abs(actual - expected) <= tolerance) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${actual}, expected ~${expected}`); }
}

// ── 初始状态 ──

console.log('初始状态');

{
  const tracker = new TokenUsageTracker();
  assertEq(tracker.totalInputTokens(), 0, '初始 input=0');
  assertEq(tracker.totalOutputTokens(), 0, '初始 output=0');
  assertEq(tracker.totalCacheReadTokens(), 0, '初始 cacheRead=0');
  assertEq(tracker.totalCacheCreationTokens(), 0, '初始 cacheCreation=0');
  assertEq(tracker.turnCount(), 0, '初始 turns=0');
  assertEq(tracker.turns().length, 0, '初始 turns 列表为空');
}

// ── 记录 turn ──

console.log('记录 turn');

{
  const tracker = new TokenUsageTracker();
  tracker.recordTurn({
    inputTokens: 1000,
    outputTokens: 500,
    cacheReadTokens: 200,
    cacheCreationTokens: 50,
  });
  tracker.recordTurn({
    inputTokens: 1200,
    outputTokens: 300,
    cacheReadTokens: 400,
    cacheCreationTokens: 0,
  });

  assertEq(tracker.totalInputTokens(), 2200, '累计 input=2200');
  assertEq(tracker.totalOutputTokens(), 800, '累计 output=800');
  assertEq(tracker.totalCacheReadTokens(), 600, '累计 cacheRead=600');
  assertEq(tracker.totalCacheCreationTokens(), 50, '累计 cacheCreation=50');
  assertEq(tracker.turnCount(), 2, '2 轮');
}

// ── 部分字段省略 ──

console.log('部分字段省略');

{
  const tracker = new TokenUsageTracker();
  tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
  assertEq(tracker.totalCacheReadTokens(), 0, '未提供 cacheRead 默认为0');
  assertEq(tracker.totalCacheCreationTokens(), 0, '未提供 cacheCreation 默认为0');
}

// ── turns 返回副本 ──

console.log('turns 返回副本');

{
  const tracker = new TokenUsageTracker();
  tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
  const turns = tracker.turns();
  turns.push({ inputTokens: 999, outputTokens: 999, cacheReadTokens: 0, cacheCreationTokens: 0, timestamp: 0 });
  assertEq(tracker.turns().length, 1, '外部修改不影响内部');
}

// ── 总 token 数 ──

console.log('总 token 数');

{
  const tracker = new TokenUsageTracker();
  tracker.recordTurn({ inputTokens: 1000, outputTokens: 500, cacheReadTokens: 200, cacheCreationTokens: 50 });
  // 总 token = input + output（cache 是 input 的子集，不重复计算）
  assertEq(tracker.totalTokens(), 1500, '总 token = input + output');
}

// ── 费用估算 ──

console.log('费用估算');

{
  const tracker = new TokenUsageTracker();
  // Sonnet 定价: input $3/M, output $15/M, cache_read $0.30/M, cache_creation $3.75/M
  tracker.recordTurn({
    inputTokens: 1_000_000,
    outputTokens: 100_000,
    cacheReadTokens: 500_000,
    cacheCreationTokens: 200_000,
  });

  const cost = tracker.estimateCost('sonnet');
  // input: (1M - 500K_cacheRead - 200K_cacheCreation) * 3/M = 300K * 3/M = 0.9
  // output: 100K * 15/M = 1.5
  // cacheRead: 500K * 0.30/M = 0.15
  // cacheCreation: 200K * 3.75/M = 0.75
  // total: 0.9 + 1.5 + 0.15 + 0.75 = 3.3
  assertApprox(cost, 3.3, 0.01, 'Sonnet 费用估算');
}

{
  const tracker = new TokenUsageTracker();
  tracker.recordTurn({ inputTokens: 0, outputTokens: 0 });
  assertEq(tracker.estimateCost('sonnet'), 0, '零 token 零费用');
}

{
  const tracker = new TokenUsageTracker();
  tracker.recordTurn({ inputTokens: 1000, outputTokens: 500 });
  const cost = tracker.estimateCost('opus');
  // Opus: input $15/M, output $75/M
  // input: 1000 * 15/1M = 0.015
  // output: 500 * 75/1M = 0.0375
  assertApprox(cost, 0.0525, 0.001, 'Opus 费用估算');
}

{
  const tracker = new TokenUsageTracker();
  tracker.recordTurn({ inputTokens: 1000, outputTokens: 500 });
  const cost = tracker.estimateCost('haiku');
  // Haiku: input $0.25/M, output $1.25/M
  assertApprox(cost, 0.000875, 0.00001, 'Haiku 费用估算');
}

// ── reset ──

console.log('reset');

{
  const tracker = new TokenUsageTracker();
  tracker.recordTurn({ inputTokens: 1000, outputTokens: 500 });
  tracker.reset();
  assertEq(tracker.totalInputTokens(), 0, 'reset 后 input=0');
  assertEq(tracker.turnCount(), 0, 'reset 后 turns=0');
}

// ── formatSummary ──

console.log('格式化摘要');

{
  const tracker = new TokenUsageTracker();
  tracker.recordTurn({ inputTokens: 5000, outputTokens: 2000, cacheReadTokens: 1000, cacheCreationTokens: 500 });
  tracker.recordTurn({ inputTokens: 6000, outputTokens: 1500, cacheReadTokens: 2000, cacheCreationTokens: 0 });

  const text = tracker.formatSummary('sonnet');
  assert(typeof text === 'string', '返回字符串');
  assert(text.includes('11,000') || text.includes('11000'), '包含总 input');
  assert(text.includes('3,500') || text.includes('3500'), '包含总 output');
  assert(text.includes('$') || text.includes('费用'), '包含费用');
  assert(text.includes('2'), '包含轮数');
}

{
  const tracker = new TokenUsageTracker();
  const text = tracker.formatSummary('sonnet');
  assert(text.includes('0') || text.includes('暂无'), '空状态有提示');
}

// ── 平均值 ──

console.log('平均值');

{
  const tracker = new TokenUsageTracker();
  tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
  tracker.recordTurn({ inputTokens: 200, outputTokens: 100 });
  tracker.recordTurn({ inputTokens: 300, outputTokens: 150 });

  assertEq(tracker.avgInputTokens(), 200, '平均 input=200');
  assertEq(tracker.avgOutputTokens(), 100, '平均 output=100');
}

{
  const tracker = new TokenUsageTracker();
  assertEq(tracker.avgInputTokens(), 0, '空时平均=0');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
