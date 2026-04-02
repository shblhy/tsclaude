/**
 * 测试：ContextWindowEstimator - 上下文窗口估算
 *
 * Cycle 29：估算上下文使用率、剩余容量、compact 建议
 */

import {
  ContextWindowEstimator,
  getModelContextLimit,
  estimateTokenCount,
} from '../src/services/context_estimator.js';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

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

// ── estimateTokenCount ──

console.log('estimateTokenCount');

{
  // 英文：约 4 字符/token
  assertApprox(estimateTokenCount('hello world'), 3, 1, '英文短句');
  assertApprox(estimateTokenCount('a'.repeat(400)), 100, 20, '400 英文字符约 100 tokens');
}

{
  // 中文：约 2 字符/token
  assertApprox(estimateTokenCount('你好世界'), 3, 1, '中文短句');
}

{
  assertEq(estimateTokenCount(''), 0, '空字符串 0 tokens');
}

// ── getModelContextLimit ──

console.log('getModelContextLimit');

{
  assert(getModelContextLimit('claude-sonnet-4-20250514') > 0, 'sonnet 有上下文限制');
  assert(getModelContextLimit('claude-opus-4-20250514') > 0, 'opus 有上下文限制');
  assert(getModelContextLimit('claude-haiku-4-5-20251001') > 0, 'haiku 有上下文限制');
  assert(getModelContextLimit('unknown-model') > 0, '未知模型有默认值');
}

// ── ContextWindowEstimator 基本 ──

console.log('ContextWindowEstimator 基本');

{
  const estimator = new ContextWindowEstimator('claude-sonnet-4-20250514');
  const messages: MessageParam[] = [];
  const usage = estimator.estimate(messages);

  assertEq(usage.estimatedTokens, 0, '空消息 0 tokens');
  assertEq(usage.usagePercent, 0, '空消息 0%');
  assertEq(usage.shouldCompact, false, '空消息不需要 compact');
}

// ── 估算消息 token 数 ──

console.log('估算消息 token 数');

{
  const estimator = new ContextWindowEstimator('claude-sonnet-4-20250514');
  const messages: MessageParam[] = [
    { role: 'user', content: 'a'.repeat(4000) },   // ~1000 tokens
    { role: 'assistant', content: 'b'.repeat(4000) }, // ~1000 tokens
  ];
  const usage = estimator.estimate(messages);

  assert(usage.estimatedTokens > 0, '估算 token > 0');
  assert(usage.usagePercent > 0, '使用率 > 0');
  assert(usage.usagePercent < 100, '使用率 < 100');
  assert(usage.remainingTokens > 0, '剩余 token > 0');
}

// ── shouldCompact 阈值 ──

console.log('shouldCompact');

{
  // 创建一个小上下文窗口模型来测试
  const estimator = new ContextWindowEstimator('claude-sonnet-4-20250514');
  // 默认阈值是 80%

  // 模拟大量内容
  const bigContent = 'x'.repeat(800_000); // 约 200K tokens
  const messages: MessageParam[] = [
    { role: 'user', content: bigContent },
  ];
  const usage = estimator.estimate(messages);
  // 200K context, 200K tokens → 100% → should compact
  assert(usage.usagePercent > 50, '大量内容高使用率');
}

// ── 自定义阈值 ──

console.log('自定义阈值');

{
  const estimator = new ContextWindowEstimator('claude-sonnet-4-20250514', { compactThreshold: 0.5 });
  const messages: MessageParam[] = [
    { role: 'user', content: 'x'.repeat(400_000) }, // 约 100K tokens, ~50% of 200K
  ];
  const usage = estimator.estimate(messages);
  // 50% 阈值下更容易触发
  assert(typeof usage.shouldCompact === 'boolean', 'shouldCompact 是布尔值');
}

// ── 自定义上下文大小 ──

console.log('自定义上下文大小');

{
  const estimator = new ContextWindowEstimator('custom-model', { contextLimit: 1000 });
  const messages: MessageParam[] = [
    { role: 'user', content: 'a'.repeat(4000) }, // 约 1000 tokens
  ];
  const usage = estimator.estimate(messages);
  assert(usage.usagePercent >= 90, '自定义上下文 1000, 使用约 1000 → 高使用率');
  assert(usage.shouldCompact, '应该 compact');
}

// ── 包含工具结果的消息 ──

console.log('包含工具结果');

{
  const estimator = new ContextWindowEstimator('claude-sonnet-4-20250514');
  const messages: MessageParam[] = [
    { role: 'user', content: 'test' },
    {
      role: 'assistant',
      content: [
        { type: 'text', text: 'I will read the file' },
        { type: 'tool_use', id: 'tc1', name: 'Read', input: { file_path: 'test.ts' } },
      ],
    },
    {
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'tc1', content: 'file content here '.repeat(100) },
      ],
    },
  ];
  const usage = estimator.estimate(messages);
  assert(usage.estimatedTokens > 10, '工具结果计入 token');
}

// ── formatUsage ──

console.log('formatUsage');

{
  const estimator = new ContextWindowEstimator('claude-sonnet-4-20250514');
  const messages: MessageParam[] = [
    { role: 'user', content: 'hello' },
    { role: 'assistant', content: 'hi there' },
  ];
  const text = estimator.formatUsage(messages);
  assert(typeof text === 'string', '返回字符串');
  assert(text.includes('%'), '包含百分比');
}

// ── 系统提示 token 估算 ──

console.log('系统提示计入');

{
  const estimator = new ContextWindowEstimator('claude-sonnet-4-20250514', {
    systemPromptTokens: 5000,
  });
  const messages: MessageParam[] = [
    { role: 'user', content: 'hi' },
  ];
  const usage = estimator.estimate(messages);
  assert(usage.estimatedTokens > 5000, '系统提示 token 被计入');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
