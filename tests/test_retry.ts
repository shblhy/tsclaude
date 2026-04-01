/**
 * 测试：API 自动重试机制（429/529 指数退避）
 */
import * as assert from 'node:assert';

interface RetryableError extends Error {
  status?: number;
}

/** 判断是否应该重试 */
function shouldRetry(error: any): boolean {
  const status = error.status || error.statusCode;
  if (status === 429 || status === 529) return true;
  const msg = (error.message || '').toLowerCase();
  if (msg.includes('rate limit') || msg.includes('overloaded')) return true;
  return false;
}

/** 计算退避延迟（毫秒） */
function getRetryDelay(attempt: number): number {
  // 指数退避：1s, 2s, 4s
  return Math.min(1000 * Math.pow(2, attempt), 8000);
}

/** 带重试的执行器 */
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  onRetry?: (attempt: number, delay: number, error: any) => void,
): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (e: any) {
      lastError = e;
      if (attempt < maxRetries && shouldRetry(e)) {
        const delay = getRetryDelay(attempt);
        onRetry?.(attempt + 1, delay, e);
        await new Promise(r => setTimeout(r, delay));
      } else {
        throw e;
      }
    }
  }
  throw lastError;
}

// --- 测试 1：shouldRetry 判断 429 ---
function test429() {
  assert.ok(shouldRetry({ status: 429, message: 'Rate limit' }));
  console.log('  ✓ 429 应重试');
}

// --- 测试 2：shouldRetry 判断 529 ---
function test529() {
  assert.ok(shouldRetry({ status: 529, message: 'Overloaded' }));
  console.log('  ✓ 529 应重试');
}

// --- 测试 3：shouldRetry 判断 401 不重试 ---
function test401NoRetry() {
  assert.ok(!shouldRetry({ status: 401, message: 'Unauthorized' }));
  console.log('  ✓ 401 不重试');
}

// --- 测试 4：shouldRetry 判断 500 不重试 ---
function test500NoRetry() {
  assert.ok(!shouldRetry({ status: 500, message: 'Server error' }));
  console.log('  ✓ 500 不重试');
}

// --- 测试 5：shouldRetry 根据消息判断 ---
function testMessageRetry() {
  assert.ok(shouldRetry({ message: 'rate limit exceeded' }));
  assert.ok(shouldRetry({ message: 'service overloaded' }));
  assert.ok(!shouldRetry({ message: 'invalid api key' }));
  console.log('  ✓ 消息中的关键词正确识别');
}

// --- 测试 6：指数退避延迟 ---
function testRetryDelay() {
  assert.strictEqual(getRetryDelay(0), 1000);
  assert.strictEqual(getRetryDelay(1), 2000);
  assert.strictEqual(getRetryDelay(2), 4000);
  assert.strictEqual(getRetryDelay(3), 8000);
  assert.strictEqual(getRetryDelay(4), 8000); // 上限
  console.log('  ✓ 指数退避延迟正确');
}

// --- 测试 7：成功无重试 ---
async function testSuccessNoRetry() {
  let callCount = 0;
  const result = await withRetry(async () => {
    callCount++;
    return 'ok';
  });
  assert.strictEqual(result, 'ok');
  assert.strictEqual(callCount, 1);
  console.log('  ✓ 成功时只调用一次');
}

// --- 测试 8：重试后成功 ---
async function testRetryThenSuccess() {
  let callCount = 0;
  const retries: number[] = [];
  const result = await withRetry(
    async () => {
      callCount++;
      if (callCount <= 2) {
        const err: any = new Error('rate limit');
        err.status = 429;
        throw err;
      }
      return 'recovered';
    },
    3,
    (attempt, delay) => retries.push(attempt),
  );
  assert.strictEqual(result, 'recovered');
  assert.strictEqual(callCount, 3);
  assert.deepStrictEqual(retries, [1, 2]);
  console.log('  ✓ 重试后成功');
}

// --- 测试 9：超过最大重试次数 ---
async function testMaxRetriesExceeded() {
  let callCount = 0;
  try {
    await withRetry(
      async () => {
        callCount++;
        const err: any = new Error('overloaded');
        err.status = 529;
        throw err;
      },
      2,
    );
    assert.fail('应该抛出异常');
  } catch (e: any) {
    assert.strictEqual(callCount, 3); // 1 initial + 2 retries
    assert.strictEqual(e.status, 529);
  }
  console.log('  ✓ 超过最大重试次数后抛出');
}

// --- 测试 10：不可重试错误立即抛出 ---
async function testNonRetryableThrows() {
  let callCount = 0;
  try {
    await withRetry(async () => {
      callCount++;
      const err: any = new Error('invalid key');
      err.status = 401;
      throw err;
    });
    assert.fail('应该抛出异常');
  } catch (e: any) {
    assert.strictEqual(callCount, 1);
    assert.strictEqual(e.status, 401);
  }
  console.log('  ✓ 不可重试错误立即抛出');
}

(async () => {
  console.log('\n=== API 自动重试测试 ===');
  test429();
  test529();
  test401NoRetry();
  test500NoRetry();
  testMessageRetry();
  testRetryDelay();
  await testSuccessNoRetry();
  await testRetryThenSuccess();
  await testMaxRetriesExceeded();
  await testNonRetryableThrows();
  console.log('全部通过 ✓\n');
})();
