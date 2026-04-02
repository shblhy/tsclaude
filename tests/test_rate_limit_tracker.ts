/**
 * 测试：RateLimitTracker - 速率限制追踪
 *
 * Cycle 38：追踪 API 速率限制状态、预测安全请求时机
 */

import { RateLimitTracker, type RateLimitInfo } from '../src/services/rate_limit_tracker.js';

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
  const tracker = new RateLimitTracker();
  assertEq(tracker.isLimited(), false, '初始未限速');
  assertEq(tracker.getWaitMs(), 0, '不需要等待');
  assertEq(tracker.getInfo(), undefined, '无限速信息');
}

// ── 更新限速信息 ──

console.log('更新限速信息');

{
  const tracker = new RateLimitTracker();
  tracker.update({
    requestsRemaining: 50,
    requestsLimit: 100,
    tokensRemaining: 40000,
    tokensLimit: 80000,
    resetAtMs: Date.now() + 60000,
  });

  const info = tracker.getInfo()!;
  assert(info !== undefined, '有限速信息');
  assertEq(info.requestsRemaining, 50, 'requests remaining=50');
  assertEq(info.requestsLimit, 100, 'requests limit=100');
}

// ── 请求配额用尽 ──

console.log('请求配额用尽');

{
  const tracker = new RateLimitTracker();
  tracker.update({
    requestsRemaining: 0,
    requestsLimit: 100,
    tokensRemaining: 40000,
    tokensLimit: 80000,
    resetAtMs: Date.now() + 30000,
  });

  assertEq(tracker.isLimited(), true, '配额用尽时受限');
  assert(tracker.getWaitMs() > 0, '需要等待时间 > 0');
  assert(tracker.getWaitMs() <= 30000, '等待时间 <= 30s');
}

// ── token 配额用尽 ──

console.log('token 配额用尽');

{
  const tracker = new RateLimitTracker();
  tracker.update({
    requestsRemaining: 50,
    requestsLimit: 100,
    tokensRemaining: 0,
    tokensLimit: 80000,
    resetAtMs: Date.now() + 20000,
  });

  assertEq(tracker.isLimited(), true, 'token 用尽时受限');
}

// ── 已过重置时间 ──

console.log('已过重置时间');

{
  const tracker = new RateLimitTracker();
  tracker.update({
    requestsRemaining: 0,
    requestsLimit: 100,
    tokensRemaining: 0,
    tokensLimit: 80000,
    resetAtMs: Date.now() - 1000, // 1 秒前已重置
  });

  assertEq(tracker.isLimited(), false, '过了重置时间不再受限');
  assertEq(tracker.getWaitMs(), 0, '不需要等待');
}

// ── 接近限速阈值 ──

console.log('接近限速阈值');

{
  const tracker = new RateLimitTracker();
  tracker.update({
    requestsRemaining: 5,
    requestsLimit: 100,
    tokensRemaining: 2000,
    tokensLimit: 80000,
    resetAtMs: Date.now() + 60000,
  });

  assert(tracker.isNearLimit(), '配额低于 10% 时接近限速');
  assert(tracker.isNearLimit(0.1), '自定义阈值 10%');
}

{
  const tracker = new RateLimitTracker();
  tracker.update({
    requestsRemaining: 50,
    requestsLimit: 100,
    tokensRemaining: 40000,
    tokensLimit: 80000,
    resetAtMs: Date.now() + 60000,
  });

  assertEq(tracker.isNearLimit(), false, '配额充足不接近限速');
}

// ── 记录 429 事件 ──

console.log('记录 429 事件');

{
  const tracker = new RateLimitTracker();
  tracker.record429(5000); // retry-after 5 秒

  assertEq(tracker.isLimited(), true, '429 后受限');
  assert(tracker.getWaitMs() > 0, '需要等待');
  assert(tracker.getWaitMs() <= 5000, '等待时间不超过 retry-after');
  assertEq(tracker.get429Count(), 1, '429 计数为 1');
}

{
  const tracker = new RateLimitTracker();
  tracker.record429(1000);
  tracker.record429(2000);
  tracker.record429(3000);
  assertEq(tracker.get429Count(), 3, '3 次 429');
}

// ── 使用率 ──

console.log('使用率');

{
  const tracker = new RateLimitTracker();
  tracker.update({
    requestsRemaining: 30,
    requestsLimit: 100,
    tokensRemaining: 20000,
    tokensLimit: 80000,
    resetAtMs: Date.now() + 60000,
  });

  assertEq(tracker.requestUsagePercent(), 70, '请求使用率 70%');
  assertEq(tracker.tokenUsagePercent(), 75, 'token 使用率 75%');
}

{
  const tracker = new RateLimitTracker();
  assertEq(tracker.requestUsagePercent(), 0, '无信息时使用率 0');
}

// ── reset ──

console.log('reset');

{
  const tracker = new RateLimitTracker();
  tracker.update({
    requestsRemaining: 0,
    requestsLimit: 100,
    tokensRemaining: 0,
    tokensLimit: 80000,
    resetAtMs: Date.now() + 60000,
  });
  tracker.record429(5000);
  tracker.reset();

  assertEq(tracker.isLimited(), false, 'reset 后不受限');
  assertEq(tracker.get429Count(), 0, 'reset 后 429 计数为 0');
  assertEq(tracker.getInfo(), undefined, 'reset 后无信息');
}

// ── formatStatus ──

console.log('formatStatus');

{
  const tracker = new RateLimitTracker();
  tracker.update({
    requestsRemaining: 45,
    requestsLimit: 100,
    tokensRemaining: 35000,
    tokensLimit: 80000,
    resetAtMs: Date.now() + 30000,
  });

  const text = tracker.formatStatus();
  assert(typeof text === 'string', '返回字符串');
  assert(text.includes('45') || text.includes('55'), '包含配额数字');
}

{
  const tracker = new RateLimitTracker();
  const text = tracker.formatStatus();
  assert(text.includes('无') || text.includes('未'), '无信息时有提示');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
