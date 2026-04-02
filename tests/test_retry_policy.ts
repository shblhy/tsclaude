/**
 * 测试：RetryPolicy - 可配置的重试策略
 *
 * Cycle 25：指数退避、抖动、重试条件分类、回调
 */

import {
  RetryPolicy,
  type RetryOptions,
  isRetryableHttpStatus,
  isRetryableNetworkError,
  classifyError,
} from '../src/infra/retry_policy.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 错误分类 ──

console.log('HTTP 状态码分类');

assertEq(isRetryableHttpStatus(429), true, '429 可重试');
assertEq(isRetryableHttpStatus(529), true, '529 可重试');
assertEq(isRetryableHttpStatus(500), true, '500 可重试');
assertEq(isRetryableHttpStatus(502), true, '502 可重试');
assertEq(isRetryableHttpStatus(503), true, '503 可重试');
assertEq(isRetryableHttpStatus(400), false, '400 不可重试');
assertEq(isRetryableHttpStatus(401), false, '401 不可重试');
assertEq(isRetryableHttpStatus(403), false, '403 不可重试');
assertEq(isRetryableHttpStatus(404), false, '404 不可重试');
assertEq(isRetryableHttpStatus(200), false, '200 不可重试');

console.log('网络错误分类');

assertEq(isRetryableNetworkError('ECONNRESET'), true, 'ECONNRESET 可重试');
assertEq(isRetryableNetworkError('ECONNREFUSED'), true, 'ECONNREFUSED 可重试');
assertEq(isRetryableNetworkError('ETIMEDOUT'), true, 'ETIMEDOUT 可重试');
assertEq(isRetryableNetworkError('EPIPE'), true, 'EPIPE 可重试');
assertEq(isRetryableNetworkError('ENOTFOUND'), false, 'ENOTFOUND 不可重试');
assertEq(isRetryableNetworkError(''), false, '空字符串不可重试');

console.log('classifyError');

{
  assertEq(classifyError({ status: 429 }), 'retryable', 'status 429 → retryable');
  assertEq(classifyError({ statusCode: 503 }), 'retryable', 'statusCode 503 → retryable');
  assertEq(classifyError({ code: 'ECONNRESET' }), 'retryable', 'code ECONNRESET → retryable');
  assertEq(classifyError({ status: 401 }), 'fatal', 'status 401 → fatal');
  assertEq(classifyError(new Error('random')), 'unknown', '普通 Error → unknown');
  assertEq(classifyError(null), 'unknown', 'null → unknown');
}

// ── 退避计算 ──

console.log('退避计算');

{
  const policy = new RetryPolicy({ maxRetries: 3, baseDelayMs: 1000, maxDelayMs: 8000, jitter: false });

  assertEq(policy.getDelay(0), 1000, 'attempt 0 → 1000ms');
  assertEq(policy.getDelay(1), 2000, 'attempt 1 → 2000ms');
  assertEq(policy.getDelay(2), 4000, 'attempt 2 → 4000ms');
  assertEq(policy.getDelay(3), 8000, 'attempt 3 → 8000ms（上限）');
  assertEq(policy.getDelay(10), 8000, 'attempt 10 → 8000ms（不超上限）');
}

console.log('带抖动的退避');

{
  const policy = new RetryPolicy({ maxRetries: 3, baseDelayMs: 1000, maxDelayMs: 8000, jitter: true });

  // 带抖动的延迟应在 [0, baseDelay * 2^attempt] 范围内
  let allInRange = true;
  for (let i = 0; i < 20; i++) {
    const delay = policy.getDelay(1);
    if (delay < 0 || delay > 2000) {
      allInRange = false;
      break;
    }
  }
  assert(allInRange, '抖动延迟在合理范围内');
}

// ── shouldRetry ──

console.log('shouldRetry');

{
  const policy = new RetryPolicy({ maxRetries: 2 });

  assertEq(policy.shouldRetry(0, { status: 429 }), true, 'attempt 0, 429 → retry');
  assertEq(policy.shouldRetry(1, { status: 429 }), true, 'attempt 1, 429 → retry');
  assertEq(policy.shouldRetry(2, { status: 429 }), false, 'attempt 2 = maxRetries → no retry');
  assertEq(policy.shouldRetry(0, { status: 401 }), false, '401 → no retry');
  assertEq(policy.shouldRetry(0, { code: 'ECONNRESET' }), true, 'ECONNRESET → retry');
}

// ── 自定义重试条件 ──

console.log('自定义重试条件');

{
  const policy = new RetryPolicy({
    maxRetries: 3,
    shouldRetryFn: (err) => {
      // 只重试特定消息
      return err?.message === 'temporary';
    },
  });

  assertEq(policy.shouldRetry(0, { message: 'temporary' }), true, '匹配自定义条件');
  assertEq(policy.shouldRetry(0, { message: 'permanent' }), false, '不匹配自定义条件');
}

// ── 异步测试包装 ──

async function runAsyncTests() {

// ── execute 成功 ──

console.log('execute 成功');

{
  const policy = new RetryPolicy({ maxRetries: 3 });
  let attempts = 0;

  const result = await policy.execute(async () => {
    attempts++;
    return 42;
  });

  assertEq(result, 42, '返回结果');
  assertEq(attempts, 1, '只执行一次');
}

// ── execute 重试后成功 ──

console.log('execute 重试后成功');

{
  const policy = new RetryPolicy({ maxRetries: 3, baseDelayMs: 10, jitter: false });
  let attempts = 0;

  const result = await policy.execute(async () => {
    attempts++;
    if (attempts < 3) {
      const err: any = new Error('overloaded');
      err.status = 529;
      throw err;
    }
    return 'success';
  });

  assertEq(result, 'success', '最终返回成功');
  assertEq(attempts, 3, '执行了 3 次');
}

// ── execute 超过最大重试 ──

console.log('execute 超过最大重试');

{
  const policy = new RetryPolicy({ maxRetries: 2, baseDelayMs: 10, jitter: false });
  let attempts = 0;

  try {
    await policy.execute(async () => {
      attempts++;
      const err: any = new Error('always fails');
      err.status = 500;
      throw err;
    });
    assert(false, '应该抛错');
  } catch (e: any) {
    assert(e.message === 'always fails', '抛出最后的错误');
    assertEq(attempts, 3, '1 + 2 retries = 3 次');
  }
}

// ── execute 不可重试错误立即抛出 ──

console.log('execute 不可重试立即抛出');

{
  const policy = new RetryPolicy({ maxRetries: 3, baseDelayMs: 10 });
  let attempts = 0;

  try {
    await policy.execute(async () => {
      attempts++;
      const err: any = new Error('unauthorized');
      err.status = 401;
      throw err;
    });
    assert(false, '应该抛错');
  } catch (e: any) {
    assertEq(attempts, 1, '不可重试错误只执行 1 次');
  }
}

// ── onRetry 回调 ──

console.log('onRetry 回调');

{
  const retryLog: Array<{ attempt: number; delay: number }> = [];
  const policy = new RetryPolicy({
    maxRetries: 3,
    baseDelayMs: 10,
    jitter: false,
    onRetry: (attempt, delay) => { retryLog.push({ attempt, delay }); },
  });
  let attempts = 0;

  try {
    await policy.execute(async () => {
      attempts++;
      const err: any = new Error('fail');
      err.status = 500;
      throw err;
    });
  } catch {
    // expected
  }

  assertEq(retryLog.length, 3, '3 次重试回调');
  assertEq(retryLog[0].attempt, 1, '第一次重试 attempt=1');
  assertEq(retryLog[0].delay, 10, '第一次重试 delay=10');
  assertEq(retryLog[1].delay, 20, '第二次重试 delay=20');
  assertEq(retryLog[2].delay, 40, '第三次重试 delay=40');
}

// ── 默认配置 ──

console.log('默认配置');

{
  const policy = new RetryPolicy();
  assertEq(policy.shouldRetry(0, { status: 429 }), true, '默认配置允许重试');
}

} // end runAsyncTests

// ── 运行 ──

runAsyncTests().then(() => {
  console.log(`\n结果: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}).catch(e => {
  console.error('测试异常:', e);
  process.exit(1);
});
