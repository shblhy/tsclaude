/**
 * 测试：CostEfficiencyAnalyzer - 成本效率分析
 *
 * Cycle 32：结合 token 和工具数据进行综合成本分析
 */

import { CostEfficiencyAnalyzer, type SessionMetrics } from '../src/services/cost_efficiency.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

function assertApprox(actual: number, expected: number, tolerance: number, msg: string): void {
  if (Math.abs(actual - expected) <= tolerance) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${actual}, expected ~${expected}±${tolerance}`); }
}

// ── 基本分析 ──

console.log('基本分析');

{
  const metrics: SessionMetrics = {
    totalInputTokens: 10000,
    totalOutputTokens: 5000,
    cacheReadTokens: 3000,
    cacheCreationTokens: 1000,
    apiCalls: 5,
    toolCalls: 10,
    toolErrors: 2,
    userRequests: 3,
    elapsedMs: 60000,
  };

  const analysis = CostEfficiencyAnalyzer.analyze(metrics, 'sonnet');

  assert(analysis.totalCost > 0, '总费用 > 0');
  assert(analysis.costPerApiCall > 0, '每次 API 调用费用 > 0');
  assert(analysis.costPerToolCall > 0, '每次工具调用费用 > 0');
  assert(analysis.tokensPerRequest > 0, '每请求 tokens > 0');
}

// ── 缓存命中率 ──

console.log('缓存命中率');

{
  const metrics: SessionMetrics = {
    totalInputTokens: 10000,
    totalOutputTokens: 5000,
    cacheReadTokens: 4000,
    cacheCreationTokens: 1000,
    apiCalls: 5,
    toolCalls: 10,
    toolErrors: 0,
    userRequests: 3,
    elapsedMs: 60000,
  };

  const analysis = CostEfficiencyAnalyzer.analyze(metrics, 'sonnet');
  // cacheHitRatio = cacheRead / totalInput = 4000 / 10000 = 40%
  assertApprox(analysis.cacheHitRatio, 0.4, 0.01, '缓存命中率 40%');
}

{
  const metrics: SessionMetrics = {
    totalInputTokens: 10000,
    totalOutputTokens: 5000,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
    apiCalls: 5,
    toolCalls: 0,
    toolErrors: 0,
    userRequests: 3,
    elapsedMs: 60000,
  };

  const analysis = CostEfficiencyAnalyzer.analyze(metrics, 'sonnet');
  assertEq(analysis.cacheHitRatio, 0, '无缓存命中率为 0');
}

// ── 工具错误率 ──

console.log('工具错误率');

{
  const metrics: SessionMetrics = {
    totalInputTokens: 5000,
    totalOutputTokens: 2000,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
    apiCalls: 3,
    toolCalls: 10,
    toolErrors: 3,
    userRequests: 2,
    elapsedMs: 30000,
  };

  const analysis = CostEfficiencyAnalyzer.analyze(metrics, 'sonnet');
  assertApprox(analysis.toolErrorRate, 0.3, 0.01, '工具错误率 30%');
}

{
  const metrics: SessionMetrics = {
    totalInputTokens: 5000,
    totalOutputTokens: 2000,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
    apiCalls: 2,
    toolCalls: 0,
    toolErrors: 0,
    userRequests: 2,
    elapsedMs: 30000,
  };

  const analysis = CostEfficiencyAnalyzer.analyze(metrics, 'sonnet');
  assertEq(analysis.toolErrorRate, 0, '无工具调用错误率为 0');
}

// ── 零值安全 ──

console.log('零值安全');

{
  const metrics: SessionMetrics = {
    totalInputTokens: 0,
    totalOutputTokens: 0,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
    apiCalls: 0,
    toolCalls: 0,
    toolErrors: 0,
    userRequests: 0,
    elapsedMs: 0,
  };

  const analysis = CostEfficiencyAnalyzer.analyze(metrics, 'sonnet');
  assertEq(analysis.totalCost, 0, '全零费用为 0');
  assertEq(analysis.costPerApiCall, 0, '全零 costPerApiCall 为 0');
  assertEq(analysis.costPerToolCall, 0, '全零 costPerToolCall 为 0');
  assertEq(analysis.tokensPerRequest, 0, '全零 tokensPerRequest 为 0');
  assertEq(analysis.cacheHitRatio, 0, '全零 cacheHitRatio 为 0');
  assertEq(analysis.toolErrorRate, 0, '全零 toolErrorRate 为 0');
}

// ── 优化建议 ──

console.log('优化建议');

{
  // 低缓存命中率 → 建议启用缓存
  const metrics: SessionMetrics = {
    totalInputTokens: 100000,
    totalOutputTokens: 10000,
    cacheReadTokens: 5000,  // 5% hit rate
    cacheCreationTokens: 0,
    apiCalls: 20,
    toolCalls: 30,
    toolErrors: 0,
    userRequests: 10,
    elapsedMs: 300000,
  };

  const analysis = CostEfficiencyAnalyzer.analyze(metrics, 'sonnet');
  assert(analysis.suggestions.length > 0, '有优化建议');
  assert(analysis.suggestions.some(s => s.includes('缓存')), '建议提到缓存');
}

{
  // 高工具错误率 → 建议检查工具
  const metrics: SessionMetrics = {
    totalInputTokens: 50000,
    totalOutputTokens: 20000,
    cacheReadTokens: 20000,
    cacheCreationTokens: 5000,
    apiCalls: 10,
    toolCalls: 20,
    toolErrors: 8,   // 40% error rate
    userRequests: 5,
    elapsedMs: 120000,
  };

  const analysis = CostEfficiencyAnalyzer.analyze(metrics, 'sonnet');
  assert(analysis.suggestions.some(s => s.includes('错误')), '建议提到错误率');
}

// ── 不同模型费用 ──

console.log('不同模型费用');

{
  const metrics: SessionMetrics = {
    totalInputTokens: 100000,
    totalOutputTokens: 50000,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
    apiCalls: 10,
    toolCalls: 20,
    toolErrors: 0,
    userRequests: 5,
    elapsedMs: 300000,
  };

  const sonnetCost = CostEfficiencyAnalyzer.analyze(metrics, 'sonnet').totalCost;
  const opusCost = CostEfficiencyAnalyzer.analyze(metrics, 'opus').totalCost;
  const haikuCost = CostEfficiencyAnalyzer.analyze(metrics, 'haiku').totalCost;

  assert(opusCost > sonnetCost, 'Opus 比 Sonnet 贵');
  assert(sonnetCost > haikuCost, 'Sonnet 比 Haiku 贵');
}

// ── 格式化输出 ──

console.log('格式化输出');

{
  const metrics: SessionMetrics = {
    totalInputTokens: 50000,
    totalOutputTokens: 20000,
    cacheReadTokens: 15000,
    cacheCreationTokens: 5000,
    apiCalls: 8,
    toolCalls: 15,
    toolErrors: 2,
    userRequests: 4,
    elapsedMs: 180000,
  };

  const text = CostEfficiencyAnalyzer.format(metrics, 'sonnet');
  assert(typeof text === 'string', '返回字符串');
  assert(text.includes('$'), '包含费用');
  assert(text.includes('%'), '包含百分比');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
