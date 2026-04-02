/**
 * 测试：异步工具函数（Async Utilities）
 *
 * 对应 Claude Code 的 sleep.ts
 * 支持 AbortSignal 的 sleep、withTimeout 超时竞赛
 *
 * 运行方式：npx tsx tests/test_async_utils.ts
 */
import {
  sleep,
  withTimeout,
} from '../src/infra/async_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

async function run() {
  // ============================================================
  // Test 1: sleep 基本等待
  // ============================================================
  {
    const start = Date.now();
    await sleep(50);
    const elapsed = Date.now() - start;
    test('sleep 50ms', elapsed >= 40 && elapsed < 200);
  }

  // ============================================================
  // Test 2: sleep(0) 立即返回
  // ============================================================
  {
    const start = Date.now();
    await sleep(0);
    const elapsed = Date.now() - start;
    test('sleep 0ms', elapsed < 50);
  }

  // ============================================================
  // Test 3: sleep 被 AbortSignal 取消（静默解析）
  // ============================================================
  {
    const ac = new AbortController();
    const start = Date.now();
    setTimeout(() => ac.abort(), 20);
    await sleep(5000, ac.signal);
    const elapsed = Date.now() - start;
    test('abort 静默解析', elapsed < 200);
    test('signal 已中止', ac.signal.aborted);
  }

  // ============================================================
  // Test 4: sleep 已中止的 signal 立即返回
  // ============================================================
  {
    const ac = new AbortController();
    ac.abort();
    const start = Date.now();
    await sleep(5000, ac.signal);
    const elapsed = Date.now() - start;
    test('已中止 signal 立即返回', elapsed < 50);
  }

  // ============================================================
  // Test 5: sleep throwOnAbort
  // ============================================================
  {
    const ac = new AbortController();
    setTimeout(() => ac.abort(), 20);
    let threw = false;
    try {
      await sleep(5000, ac.signal, { throwOnAbort: true });
    } catch (e) {
      threw = true;
      test('throwOnAbort 错误消息', (e as Error).message === 'aborted');
    }
    test('throwOnAbort 抛出异常', threw);
  }

  // ============================================================
  // Test 6: sleep throwOnAbort 已中止 signal
  // ============================================================
  {
    const ac = new AbortController();
    ac.abort();
    let threw = false;
    try {
      await sleep(5000, ac.signal, { throwOnAbort: true });
    } catch {
      threw = true;
    }
    test('已中止 signal + throwOnAbort 抛异常', threw);
  }

  // ============================================================
  // Test 7: sleep 自定义 abortError
  // ============================================================
  {
    const ac = new AbortController();
    setTimeout(() => ac.abort(), 20);
    let errorMsg = '';
    try {
      await sleep(5000, ac.signal, {
        abortError: () => new Error('custom abort'),
      });
    } catch (e) {
      errorMsg = (e as Error).message;
    }
    test('自定义 abortError', errorMsg === 'custom abort');
  }

  // ============================================================
  // Test 8: sleep 无 signal 正常完成
  // ============================================================
  {
    const result = await sleep(10);
    test('sleep 返回 undefined', result === undefined);
  }

  // ============================================================
  // Test 9: withTimeout 正常完成
  // ============================================================
  {
    const result = await withTimeout(
      Promise.resolve(42),
      1000,
      'should not timeout',
    );
    test('withTimeout 正常值', result === 42);
  }

  // ============================================================
  // Test 10: withTimeout 超时
  // ============================================================
  {
    let threw = false;
    let errorMsg = '';
    try {
      await withTimeout(
        new Promise(resolve => setTimeout(resolve, 5000)),
        50,
        'operation timed out',
      );
    } catch (e) {
      threw = true;
      errorMsg = (e as Error).message;
    }
    test('withTimeout 超时抛异常', threw);
    test('withTimeout 超时消息', errorMsg === 'operation timed out');
  }

  // ============================================================
  // Test 11: withTimeout 快速 promise
  // ============================================================
  {
    const start = Date.now();
    const result = await withTimeout(
      new Promise<string>(resolve => setTimeout(() => resolve('fast'), 10)),
      1000,
      'timeout',
    );
    const elapsed = Date.now() - start;
    test('withTimeout 快速完成', result === 'fast');
    test('withTimeout 不等超时', elapsed < 200);
  }

  // ============================================================
  // Test 12: withTimeout promise 拒绝
  // ============================================================
  {
    let threw = false;
    let errorMsg = '';
    try {
      await withTimeout(
        Promise.reject(new Error('inner error')),
        1000,
        'timeout',
      );
    } catch (e) {
      threw = true;
      errorMsg = (e as Error).message;
    }
    test('withTimeout 传递拒绝', threw);
    test('withTimeout 拒绝消息', errorMsg === 'inner error');
  }

  // ============================================================
  // Test 13: withTimeout 返回类型正确
  // ============================================================
  {
    const obj = await withTimeout(
      Promise.resolve({ a: 1, b: 'hello' }),
      1000,
      'timeout',
    );
    test('withTimeout 对象类型', obj.a === 1 && obj.b === 'hello');
  }

  // ============================================================
  // 汇总
  // ============================================================
  console.log(`\nAsync utils tests: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
