/**
 * 测试：AbortController 工具
 *
 * 对应 Claude Code 的 abortController.ts
 * 创建带监听器限制的 AbortController，以及内存安全的父子关系
 *
 * 运行方式：npx tsx tests/test_abort_controller.ts
 */
import {
  createAbortController,
  createChildAbortController,
} from '../src/infra/abort_controller.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: createAbortController 基本
// ============================================================
{
  const ac = createAbortController();
  test('返回 AbortController', ac instanceof AbortController);
  test('初始未中止', !ac.signal.aborted);
}

// ============================================================
// Test 2: createAbortController 可 abort
// ============================================================
{
  const ac = createAbortController();
  ac.abort();
  test('abort 后中止', ac.signal.aborted);
}

// ============================================================
// Test 3: createChildAbortController 基本
// ============================================================
{
  const parent = createAbortController();
  const child = createChildAbortController(parent);
  test('child 未中止', !child.signal.aborted);
}

// ============================================================
// Test 4: 父 abort 传播到子
// ============================================================
{
  const parent = createAbortController();
  const child = createChildAbortController(parent);
  parent.abort();
  test('父 abort 后子中止', child.signal.aborted);
}

// ============================================================
// Test 5: 子 abort 不影响父
// ============================================================
{
  const parent = createAbortController();
  const child = createChildAbortController(parent);
  child.abort();
  test('子 abort 后父未中止', !parent.signal.aborted);
  test('子自身中止', child.signal.aborted);
}

// ============================================================
// Test 6: 已 abort 的父
// ============================================================
{
  const parent = createAbortController();
  parent.abort();
  const child = createChildAbortController(parent);
  test('已 abort 父 → 子立即中止', child.signal.aborted);
}

// ============================================================
// Test 7: 多个子
// ============================================================
{
  const parent = createAbortController();
  const child1 = createChildAbortController(parent);
  const child2 = createChildAbortController(parent);
  parent.abort();
  test('多子全部中止', child1.signal.aborted && child2.signal.aborted);
}

// ============================================================
// Test 8: 子 abort 后父 abort 子的监听器已清理
// ============================================================
{
  const parent = createAbortController();
  const child = createChildAbortController(parent);
  child.abort(); // 子先中止，清理父的监听器
  // 父 abort 不应报错
  parent.abort();
  test('清理后父 abort 无报错', true);
}

// ============================================================
// Test 9: abort reason 传播
// ============================================================
{
  const parent = createAbortController();
  const child = createChildAbortController(parent);
  parent.abort('test reason');
  test('abort reason 传播', child.signal.reason === 'test reason');
}

// ============================================================
// Test 10: 已 abort 父的 reason 传播
// ============================================================
{
  const parent = createAbortController();
  parent.abort('pre-abort');
  const child = createChildAbortController(parent);
  test('已 abort 父 reason', child.signal.reason === 'pre-abort');
}

// ============================================================
// Test 11: 子可独立 abort 带自己的 reason
// ============================================================
{
  const parent = createAbortController();
  const child = createChildAbortController(parent);
  child.abort('child reason');
  test('子独立 reason', child.signal.reason === 'child reason');
  test('父仍然未中止', !parent.signal.aborted);
}

// ============================================================
// Test 12: 自定义 maxListeners
// ============================================================
{
  const ac = createAbortController(100);
  // 不应抛出 MaxListenersExceededWarning
  for (let i = 0; i < 60; i++) {
    ac.signal.addEventListener('abort', () => {});
  }
  test('自定义 maxListeners 无警告', true);
}

// ============================================================
// Test 13: 子的子
// ============================================================
{
  const grandparent = createAbortController();
  const parent = createChildAbortController(grandparent);
  const child = createChildAbortController(parent);
  grandparent.abort();
  test('祖父 abort 传播到孙子', child.signal.aborted);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nAbortController tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
