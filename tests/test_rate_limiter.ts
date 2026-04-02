/**
 * 测试：rate_limiter - 速率限制器
 *
 * Cycle 80：令牌桶算法、突发允许、等待时间计算、重置、配置
 */

import { RateLimiter } from '../src/infra/rate_limiter.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本令牌消耗 ──

console.log('基本令牌消耗');

{
  const limiter = new RateLimiter({ maxTokens: 5, refillRate: 1 });

  assertEq(limiter.tryConsume(), true, '第 1 次允许');
  assertEq(limiter.tryConsume(), true, '第 2 次允许');
  assertEq(limiter.tryConsume(), true, '第 3 次允许');
  assertEq(limiter.tryConsume(), true, '第 4 次允许');
  assertEq(limiter.tryConsume(), true, '第 5 次允许');
  assertEq(limiter.tryConsume(), false, '第 6 次拒绝（桶空）');
}

// ── 多令牌消耗 ──

console.log('多令牌消耗');

{
  const limiter = new RateLimiter({ maxTokens: 10, refillRate: 1 });

  assertEq(limiter.tryConsume(5), true, '消耗 5 个允许');
  assertEq(limiter.tryConsume(5), true, '再消耗 5 个允许');
  assertEq(limiter.tryConsume(1), false, '超出拒绝');
}

// ── 令牌补充 ──

console.log('令牌补充');

{
  const limiter = new RateLimiter({ maxTokens: 3, refillRate: 1000 }); // 1000/sec

  limiter.tryConsume(3); // 用完

  // 模拟时间流逝
  const start = performance.now();
  while (performance.now() - start < 5) {} // 等待 5ms

  // refillRate 是 1000/sec = 1/ms，5ms 应补充约 5 个，但 max=3
  assertEq(limiter.tryConsume(), true, '补充后可消耗');
}

// ── availableTokens ──

console.log('availableTokens');

{
  const limiter = new RateLimiter({ maxTokens: 10, refillRate: 0 });
  assertEq(limiter.availableTokens, 10, '初始满桶');

  limiter.tryConsume(3);
  assertEq(limiter.availableTokens, 7, '消耗后 7');

  limiter.tryConsume(7);
  assertEq(limiter.availableTokens, 0, '消耗后 0');
}

// ── waitTime ──

console.log('waitTime');

{
  const limiter = new RateLimiter({ maxTokens: 5, refillRate: 10 }); // 10/sec
  limiter.tryConsume(5); // 用完

  const wait = limiter.getWaitTimeMs();
  assert(wait > 0, '需要等待');
  assert(wait <= 150, '等待时间合理（约 100ms for 1 token at 10/sec）');

  const wait3 = limiter.getWaitTimeMs(3);
  assert(wait3 > wait, '消耗更多需等更久');
}

// ── reset ──

console.log('reset');

{
  const limiter = new RateLimiter({ maxTokens: 5, refillRate: 0 });
  limiter.tryConsume(5);
  assertEq(limiter.availableTokens, 0, '消耗后 0');

  limiter.reset();
  assertEq(limiter.availableTokens, 5, 'reset 后满桶');
}

// ── refillRate=0（不补充） ──

console.log('不补充');

{
  const limiter = new RateLimiter({ maxTokens: 2, refillRate: 0 });
  limiter.tryConsume(2);

  const start = performance.now();
  while (performance.now() - start < 10) {}

  assertEq(limiter.tryConsume(), false, '不补充时一直拒绝');
}

// ── 不超过 maxTokens ──

console.log('不超过 maxTokens');

{
  const limiter = new RateLimiter({ maxTokens: 5, refillRate: 10000 }); // 极高补充率

  const start = performance.now();
  while (performance.now() - start < 10) {}

  // 即使补充了很多，也不超过 maxTokens
  assert(limiter.availableTokens <= 5, '不超过 maxTokens');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
