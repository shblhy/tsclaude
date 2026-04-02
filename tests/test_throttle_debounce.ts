/**
 * 测试：ThrottleDebounce - 节流/防抖工具
 *
 * Cycle 58：throttle、debounce、leading/trailing、cancel
 */

import { throttle, debounce, type ThrottledFn, type DebouncedFn } from '../src/infra/throttle_debounce.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

async function runTests() {

// ── throttle 基本 ──

console.log('throttle 基本');

{
  let count = 0;
  const fn = throttle(() => { count++; }, 100);

  fn(); fn(); fn(); fn(); fn();
  assertEq(count, 1, '多次调用只执行一次（leading）');

  await new Promise(r => setTimeout(r, 150));
  fn();
  assertEq(count, 2, '间隔后再次执行');
}

// ── throttle trailing ──

console.log('throttle trailing');

{
  let count = 0;
  const fn = throttle(() => { count++; }, 50, { trailing: true });

  fn(); fn(); fn();
  assertEq(count, 1, 'leading 执行 1 次');

  await new Promise(r => setTimeout(r, 100));
  assert(count >= 2, 'trailing 也执行了');
}

// ── throttle cancel ──

console.log('throttle cancel');

{
  let count = 0;
  const fn = throttle(() => { count++; }, 50, { trailing: true });

  fn();
  fn.cancel();

  await new Promise(r => setTimeout(r, 100));
  assertEq(count, 1, '取消后 trailing 不执行');
}

// ── debounce 基本 ──

console.log('debounce 基本');

{
  let count = 0;
  const fn = debounce(() => { count++; }, 50);

  fn(); fn(); fn(); fn(); fn();
  assertEq(count, 0, '立即调用时不执行');

  await new Promise(r => setTimeout(r, 100));
  assertEq(count, 1, '延迟后执行一次');
}

// ── debounce 连续调用 ──

console.log('debounce 连续调用');

{
  let count = 0;
  const fn = debounce(() => { count++; }, 50);

  fn();
  await new Promise(r => setTimeout(r, 30));
  fn(); // 重置计时器
  await new Promise(r => setTimeout(r, 30));
  fn(); // 再次重置

  await new Promise(r => setTimeout(r, 100));
  assertEq(count, 1, '连续调用只执行最后一次');
}

// ── debounce leading ──

console.log('debounce leading');

{
  let count = 0;
  const fn = debounce(() => { count++; }, 50, { leading: true });

  fn();
  assertEq(count, 1, 'leading 立即执行');

  fn(); fn();
  await new Promise(r => setTimeout(r, 100));
  assert(count >= 2, 'trailing 也执行');
}

// ── debounce cancel ──

console.log('debounce cancel');

{
  let count = 0;
  const fn = debounce(() => { count++; }, 50);

  fn();
  fn.cancel();

  await new Promise(r => setTimeout(r, 100));
  assertEq(count, 0, '取消后不执行');
}

// ── debounce 参数传递 ──

console.log('参数传递');

{
  let lastArg = '';
  const fn = debounce((msg: string) => { lastArg = msg; }, 50);

  fn('hello');
  fn('world');

  await new Promise(r => setTimeout(r, 100));
  assertEq(lastArg, 'world', '只保留最后一次的参数');
}

// ── throttle 参数传递 ──

{
  let lastArg = '';
  const fn = throttle((msg: string) => { lastArg = msg; }, 100);

  fn('first');
  assertEq(lastArg, 'first', 'throttle 传递参数');
}

// ── debounce flush ──

console.log('flush');

{
  let count = 0;
  const fn = debounce(() => { count++; }, 500);

  fn();
  assertEq(count, 0, 'flush 前未执行');

  fn.flush();
  assertEq(count, 1, 'flush 立即执行');
}

// ── pending 状态 ──

console.log('pending 状态');

{
  const fn = debounce(() => {}, 50);

  assertEq(fn.pending, false, '初始无 pending');

  fn();
  assertEq(fn.pending, true, '调用后 pending');

  fn.cancel();
  assertEq(fn.pending, false, '取消后无 pending');
}

} // end runTests

runTests().then(() => {
  console.log(`\n结果: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}).catch(e => {
  console.error('测试异常:', e);
  process.exit(1);
});
