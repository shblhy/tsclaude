/**
 * 测试：CombinedAbortSignal 组合中止信号
 *
 * 对应 Claude Code 的 combinedAbortSignal.ts
 * 多信号 + 超时合并
 *
 * 运行方式：npx tsx tests/test_combined_abort_signal.ts
 */
import { createCombinedAbortSignal } from '../src/infra/combined_abort_signal.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

async function run() {
  // ============================================================
  // Test 1: 基本创建（无选项）
  // ============================================================
  {
    const ac = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(ac.signal);
    test('基本创建未中止', !signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 2: undefined signal
  // ============================================================
  {
    const { signal, cleanup } = createCombinedAbortSignal(undefined);
    test('undefined signal 未中止', !signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 3: signal A abort 传播
  // ============================================================
  {
    const ac = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(ac.signal);
    ac.abort();
    test('signal A abort 传播', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 4: signal B abort 传播
  // ============================================================
  {
    const acA = new AbortController();
    const acB = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(acA.signal, { signalB: acB.signal });
    acB.abort();
    test('signal B abort 传播', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 5: 已 abort 的 signal A
  // ============================================================
  {
    const ac = new AbortController();
    ac.abort();
    const { signal, cleanup } = createCombinedAbortSignal(ac.signal);
    test('已 abort signal A', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 6: 已 abort 的 signal B
  // ============================================================
  {
    const acA = new AbortController();
    const acB = new AbortController();
    acB.abort();
    const { signal, cleanup } = createCombinedAbortSignal(acA.signal, { signalB: acB.signal });
    test('已 abort signal B', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 7: timeout 超时触发 abort
  // ============================================================
  {
    const ac = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(ac.signal, { timeoutMs: 50 });
    test('timeout 前未中止', !signal.aborted);
    await new Promise(resolve => setTimeout(resolve, 100));
    test('timeout 后已中止', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 8: cleanup 后 timeout 不触发
  // ============================================================
  {
    const ac = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(ac.signal, { timeoutMs: 50 });
    cleanup();
    await new Promise(resolve => setTimeout(resolve, 100));
    // cleanup 清除了 timer，但 combined 本身未 abort
    // 注意：cleanup 只清除监听器和 timer，不 abort combined
    test('cleanup 后 timeout 不触发', !signal.aborted);
  }

  // ============================================================
  // Test 9: cleanup 后 signal abort 不传播
  // ============================================================
  {
    const ac = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(ac.signal);
    cleanup();
    ac.abort();
    test('cleanup 后 signal abort 不传播', !signal.aborted);
  }

  // ============================================================
  // Test 10: 双信号 + 超时，A 先 abort
  // ============================================================
  {
    const acA = new AbortController();
    const acB = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(acA.signal, {
      signalB: acB.signal,
      timeoutMs: 5000,
    });
    acA.abort();
    test('双信号 A 先 abort', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 11: 双信号 + 超时，B 先 abort
  // ============================================================
  {
    const acA = new AbortController();
    const acB = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(acA.signal, {
      signalB: acB.signal,
      timeoutMs: 5000,
    });
    acB.abort();
    test('双信号 B 先 abort', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 12: 返回类型正确
  // ============================================================
  {
    const { signal, cleanup } = createCombinedAbortSignal(undefined);
    test('signal 是 AbortSignal', signal instanceof AbortSignal);
    test('cleanup 是函数', typeof cleanup === 'function');
    cleanup();
  }

  // ============================================================
  // Test 13: 多次 cleanup 不报错
  // ============================================================
  {
    const ac = new AbortController();
    const { cleanup } = createCombinedAbortSignal(ac.signal, { timeoutMs: 100 });
    cleanup();
    cleanup();
    cleanup();
    test('多次 cleanup 无报错', true);
  }

  // ============================================================
  // Test 14: 无选项参数
  // ============================================================
  {
    const ac = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(ac.signal);
    test('无选项参数工作', !signal.aborted);
    ac.abort();
    test('无选项参数 abort 传播', signal.aborted);
    cleanup();
  }

  // ============================================================
  // 汇总
  // ============================================================
  console.log(`\nCombinedAbortSignal tests: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

run().catch(e => { console.error(e); process.exit(1); });
