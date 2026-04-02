/**
 * RateLimiter 测试
 *
 * 运行: npx tsx src/infra/rate_limiter.test.ts
 */

import { RateLimiter } from './rate_limiter.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicRateLimit() {
  const limiter = new RateLimiter({ maxRequests: 2, windowMs: 100 });

  const result1 = await limiter.acquire();
  assert(result1 === true, 'should allow first request');

  const result2 = await limiter.acquire();
  assert(result2 === true, 'should allow second request');

  const result3 = await limiter.tryAcquire();
  assert(result3 === false, 'should reject third request');

  console.log('✓ testBasicRateLimit');
}

async function testWindowReset() {
  const limiter = new RateLimiter({ maxRequests: 2, windowMs: 50 });

  await limiter.acquire();
  await limiter.acquire();

  const result1 = await limiter.tryAcquire();
  assert(result1 === false, 'should reject when limit reached');

  await new Promise(r => setTimeout(r, 60));

  const result2 = await limiter.tryAcquire();
  assert(result2 === true, 'should allow after window reset');

  console.log('✓ testWindowReset');
}

async function testAcquireWaits() {
  const limiter = new RateLimiter({ maxRequests: 1, windowMs: 50 });

  await limiter.acquire();

  const start = Date.now();
  await limiter.acquire();
  const elapsed = Date.now() - start;

  assert(elapsed >= 40, 'should wait for window reset');

  console.log('✓ testAcquireWaits');
}

async function testTryAcquireNoWait() {
  const limiter = new RateLimiter({ maxRequests: 1, windowMs: 100 });

  await limiter.acquire();

  const start = Date.now();
  const result = await limiter.tryAcquire();
  const elapsed = Date.now() - start;

  assert(result === false, 'should return false immediately');
  assert(elapsed < 10, 'should not wait');

  console.log('✓ testTryAcquireNoWait');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicRateLimit();
    await testWindowReset();
    await testAcquireWaits();
    await testTryAcquireNoWait();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
