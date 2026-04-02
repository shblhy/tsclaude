/**
 * 测试：Sleep 与 WithTimeout 异步工具
 *
 * 对应 Claude Code 的 sleep.ts
 * abort-responsive sleep + promise timeout 竞速
 *
 * 运行方式：npx tsx tests/test_sleep.ts
 */
import { sleep, withTimeout } from '../src/infra/sleep.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

async function run() {
  // ============================================================
  // Test 1: sleep 基本延时
  // ============================================================
  {
    const start = Date.now();
    await sleep(50);
    const elapsed = Date.now() - start;
    test('sleep 基本延时', elapsed >= 40, `elapsed=${elapsed}`);
  }

  // ============================================================
  // Test 2: sleep 返回 Promise<void>
  // ============================================================
  {
    const result = await sleep(10);
    test('sleep 返回 void', result === undefined);
  }

  // ============================================================
  // Test 3: sleep 已 abort 的 signal（默认静默 resolve）
  // ============================================================
  {
    const ac = new AbortController();
    ac.abort();
    const start = Date.now();
    await sleep(1000, ac.signal);
    const elapsed = Date.now() - start;
    test('已 abort signal 立即 resolve', elapsed < 50);
  }

  // ============================================================
  // Test 4: sleep 已 abort 的 signal + throwOnAbort
  // ============================================================
  {
    const ac = new AbortController();
    ac.abort();
    let caught = false;
    try {
      await sleep(1000, ac.signal, { throwOnAbort: true });
    } catch (e: any) {
      caught = true;
      test('throwOnAbort 错误信息', e.message === 'aborted');
    }
    test('throwOnAbort 抛出异常', caught);
  }

  // ============================================================
  // Test 5: sleep 已 abort + 自定义 abortError
  // ============================================================
  {
    const ac = new AbortController();
    ac.abort();
    let caught = false;
    try {
      await sleep(1000, ac.signal, { abortError: () => new Error('custom abort') });
    } catch (e: any) {
      caught = true;
      test('自定义 abortError 信息', e.message === 'custom abort');
    }
    test('自定义 abortError 抛出', caught);
  }

  // ============================================================
  // Test 6: sleep 中途 abort 静默 resolve
  // ============================================================
  {
    const ac = new AbortController();
    const start = Date.now();
    setTimeout(() => ac.abort(), 30);
    await sleep(5000, ac.signal);
    const elapsed = Date.now() - start;
    test('中途 abort 静默 resolve', elapsed < 200);
  }

  // ============================================================
  // Test 7: sleep 中途 abort + throwOnAbort
  // ============================================================
  {
    const ac = new AbortController();
    let caught = false;
    setTimeout(() => ac.abort(), 30);
    try {
      await sleep(5000, ac.signal, { throwOnAbort: true });
    } catch (e: any) {
      caught = true;
    }
    test('中途 abort + throwOnAbort', caught);
  }

  // ============================================================
  // Test 8: sleep 无 signal 正常完成
  // ============================================================
  {
    const start = Date.now();
    await sleep(30);
    const elapsed = Date.now() - start;
    test('无 signal 正常完成', elapsed >= 20);
  }

  // ============================================================
  // Test 9: sleep 0ms
  // ============================================================
  {
    const start = Date.now();
    await sleep(0);
    const elapsed = Date.now() - start;
    test('sleep 0ms', elapsed < 50);
  }

  // ============================================================
  // Test 10: withTimeout 正常完成
  // ============================================================
  {
    const result = await withTimeout(
      Promise.resolve(42),
      1000,
      'should not timeout',
    );
    test('withTimeout 正常完成', result === 42);
  }

  // ============================================================
  // Test 11: withTimeout 超时
  // ============================================================
  {
    let caught = false;
    try {
      await withTimeout(
        new Promise(resolve => setTimeout(resolve, 5000)),
        50,
        'timed out!',
      );
    } catch (e: any) {
      caught = true;
      test('withTimeout 超时信息', e.message === 'timed out!');
    }
    test('withTimeout 超时抛出', caught);
  }

  // ============================================================
  // Test 12: withTimeout 不影响快速完成的 promise
  // ============================================================
  {
    const start = Date.now();
    const result = await withTimeout(
      new Promise<string>(resolve => setTimeout(() => resolve('fast'), 20)),
      1000,
      'timeout',
    );
    const elapsed = Date.now() - start;
    test('withTimeout 快速完成值', result === 'fast');
    test('withTimeout 快速完成时间', elapsed < 200);
  }

  // ============================================================
  // Test 13: withTimeout promise reject 传播
  // ============================================================
  {
    let caught = false;
    try {
      await withTimeout(
        Promise.reject(new Error('original error')),
        1000,
        'timeout',
      );
    } catch (e: any) {
      caught = true;
      test('withTimeout reject 传播', e.message === 'original error');
    }
    test('withTimeout reject 捕获', caught);
  }

  // ============================================================
  // Test 14: withTimeout 类型保持
  // ============================================================
  {
    const numResult = await withTimeout(Promise.resolve(123), 1000, 'timeout');
    test('withTimeout 类型保持 number', typeof numResult === 'number');

    const strResult = await withTimeout(Promise.resolve('hello'), 1000, 'timeout');
    test('withTimeout 类型保持 string', typeof strResult === 'string');
  }

  // ============================================================
  // Test 15: sleep abortError 隐含 throwOnAbort
  // ============================================================
  {
    const ac = new AbortController();
    setTimeout(() => ac.abort(), 20);
    let caught = false;
    try {
      await sleep(5000, ac.signal, { abortError: () => new Error('my error') });
    } catch (e: any) {
      caught = true;
      test('abortError 隐含 throwOnAbort 信息', e.message === 'my error');
    }
    test('abortError 隐含 throwOnAbort', caught);
  }

  // ============================================================
  // 汇总
  // ============================================================
  console.log(`\nSleep tests: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

run().catch(e => { console.error(e); process.exit(1); });
