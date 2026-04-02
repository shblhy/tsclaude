/**
 * 测试：API 重试机制（withRetry）
 *
 * 对应 Claude Code 的 withRetry.ts
 * 指数退避+抖动、错误分类、可中止重试
 *
 * 运行方式：npx tsx tests/test_with_retry.ts
 */
import {
  withRetry,
  getRetryDelay,
  shouldRetryStatus,
  type RetryOptions,
} from '../src/services/with_retry.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

async function run() {
  // ============================================================
  // Test 1: getRetryDelay 指数增长
  // ============================================================
  {
    const d1 = getRetryDelay(1);
    const d2 = getRetryDelay(2);
    const d3 = getRetryDelay(3);

    test('第1次延迟 >= 500ms', d1 >= 500);
    test('第1次延迟 < 750ms', d1 < 750); // base 500 + max 25% jitter
    test('第2次 > 第1次', d2 > d1);
    test('第3次 > 第2次', d3 > d2);
  }

  // ============================================================
  // Test 2: getRetryDelay 最大延迟
  // ============================================================
  {
    const d10 = getRetryDelay(10);
    const d20 = getRetryDelay(20);

    test('第10次延迟 <= 40000', d10 <= 40000); // 32000 + 25% jitter
    test('第20次不超过最大值', d20 <= 40000);
  }

  // ============================================================
  // Test 3: getRetryDelay 自定义最大值
  // ============================================================
  {
    const d = getRetryDelay(10, { maxDelayMs: 5000 });
    test('自定义最大值 <= 6250', d <= 6250); // 5000 + 25% jitter
  }

  // ============================================================
  // Test 4: getRetryDelay 带 retryAfter
  // ============================================================
  {
    const d = getRetryDelay(1, { retryAfterSeconds: 10 });
    test('retryAfter 覆盖计算', d === 10000);
  }

  // ============================================================
  // Test 5: shouldRetryStatus
  // ============================================================
  {
    test('429 应重试', shouldRetryStatus(429));
    test('529 应重试', shouldRetryStatus(529));
    test('500 应重试', shouldRetryStatus(500));
    test('502 应重试', shouldRetryStatus(502));
    test('503 应重试', shouldRetryStatus(503));
    test('408 应重试', shouldRetryStatus(408));
    test('409 应重试', shouldRetryStatus(409));
    test('400 不重试', !shouldRetryStatus(400));
    test('401 不重试', !shouldRetryStatus(401));
    test('403 不重试', !shouldRetryStatus(403));
    test('404 不重试', !shouldRetryStatus(404));
    test('200 不重试', !shouldRetryStatus(200));
  }

  // ============================================================
  // Test 6: withRetry 成功不重试
  // ============================================================
  {
    let callCount = 0;
    const result = await withRetry(async () => {
      callCount++;
      return 'ok';
    });
    test('成功只调用 1 次', callCount === 1);
    test('成功返回值正确', result === 'ok');
  }

  // ============================================================
  // Test 7: withRetry 失败后重试成功
  // ============================================================
  {
    let callCount = 0;
    const result = await withRetry(async () => {
      callCount++;
      if (callCount < 3) {
        const err = new Error('overloaded') as any;
        err.status = 529;
        throw err;
      }
      return 'recovered';
    }, { maxRetries: 5, baseDelayMs: 10 });

    test('失败后重试调用 3 次', callCount === 3);
    test('重试后返回值正确', result === 'recovered');
  }

  // ============================================================
  // Test 8: withRetry 超过最大重试次数
  // ============================================================
  {
    let callCount = 0;
    let caught = false;
    try {
      await withRetry(async () => {
        callCount++;
        const err = new Error('always fail') as any;
        err.status = 500;
        throw err;
      }, { maxRetries: 3, baseDelayMs: 10 });
    } catch (e) {
      caught = true;
      test('最终错误消息', (e as Error).message === 'always fail');
    }
    test('超过最大重试抛异常', caught);
    test('调用次数 = maxRetries + 1', callCount === 4); // 1 initial + 3 retries
  }

  // ============================================================
  // Test 9: withRetry 不可重试错误立即抛出
  // ============================================================
  {
    let callCount = 0;
    let caught = false;
    try {
      await withRetry(async () => {
        callCount++;
        const err = new Error('bad request') as any;
        err.status = 400;
        throw err;
      }, { maxRetries: 5, baseDelayMs: 10 });
    } catch {
      caught = true;
    }
    test('不可重试错误只调用 1 次', callCount === 1);
    test('不可重试错误立即抛出', caught);
  }

  // ============================================================
  // Test 10: withRetry 无 status 的错误不重试
  // ============================================================
  {
    let callCount = 0;
    let caught = false;
    try {
      await withRetry(async () => {
        callCount++;
        throw new Error('generic error');
      }, { maxRetries: 5, baseDelayMs: 10 });
    } catch {
      caught = true;
    }
    test('无 status 错误只调用 1 次', callCount === 1);
    test('无 status 错误抛出', caught);
  }

  // ============================================================
  // Test 11: withRetry AbortSignal 取消
  // ============================================================
  {
    const ac = new AbortController();
    let callCount = 0;
    setTimeout(() => ac.abort(), 50);

    let caught = false;
    let errorMsg = '';
    try {
      await withRetry(async () => {
        callCount++;
        const err = new Error('overloaded') as any;
        err.status = 529;
        throw err;
      }, { maxRetries: 100, baseDelayMs: 30, signal: ac.signal });
    } catch (e) {
      caught = true;
      errorMsg = (e as Error).message;
    }
    test('abort 取消重试', caught);
    test('abort 错误消息', errorMsg === 'aborted');
    test('abort 后调用次数合理', callCount >= 1 && callCount <= 5);
  }

  // ============================================================
  // Test 12: withRetry onRetry 回调
  // ============================================================
  {
    const retries: number[] = [];
    let callCount = 0;
    await withRetry(async () => {
      callCount++;
      if (callCount < 3) {
        const err = new Error('fail') as any;
        err.status = 500;
        throw err;
      }
      return 'ok';
    }, {
      maxRetries: 5,
      baseDelayMs: 10,
      onRetry: (attempt, error) => {
        retries.push(attempt);
      },
    });
    test('onRetry 被调用 2 次', retries.length === 2);
    test('onRetry attempt 递增', retries[0] === 1 && retries[1] === 2);
  }

  // ============================================================
  // Test 13: withRetry 自定义 shouldRetry
  // ============================================================
  {
    let callCount = 0;
    let caught = false;
    try {
      await withRetry(async () => {
        callCount++;
        const err = new Error('custom retryable') as any;
        err.status = 418; // I'm a teapot - normally not retried
        throw err;
      }, {
        maxRetries: 2,
        baseDelayMs: 10,
        shouldRetry: (error) => (error as any).status === 418,
      });
    } catch {
      caught = true;
    }
    test('自定义 shouldRetry 重试', callCount === 3); // 1 + 2 retries
    test('自定义 shouldRetry 最终抛出', caught);
  }

  // ============================================================
  // Test 14: withRetry 默认参数
  // ============================================================
  {
    let callCount = 0;
    const result = await withRetry(async () => {
      callCount++;
      return 42;
    });
    test('默认参数正常工作', callCount === 1 && result === 42);
  }

  // ============================================================
  // 汇总
  // ============================================================
  console.log(`\nwithRetry tests: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
