/**
 * 测试：lazy - 延迟初始化工厂
 *
 * Cycle 63：延迟执行、缓存、异常安全、重试
 */

import { lazy } from '../src/infra/lazy.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 延迟执行 ──

console.log('延迟执行');

{
  let called = false;
  const get = lazy(() => { called = true; return 42; });

  assertEq(called, false, '创建时不调用工厂');
  const val = get();
  assertEq(called, true, '首次调用时执行工厂');
  assertEq(val, 42, '返回工厂值');
}

// ── 缓存 ──

console.log('缓存');

{
  let count = 0;
  const get = lazy(() => { count++; return 'hello'; });

  get();
  get();
  get();
  assertEq(count, 1, '工厂只执行一次');
  assertEq(get(), 'hello', '多次调用返回相同值');
}

// ── 异常安全 ──

console.log('异常安全');

{
  let attempts = 0;
  const get = lazy(() => {
    attempts++;
    if (attempts < 3) throw new Error('not ready');
    return 'ok';
  });

  // 前两次抛异常
  try { get(); } catch {}
  try { get(); } catch {}

  // 第三次成功
  const val = get();
  assertEq(val, 'ok', '重试后成功');
  assertEq(attempts, 3, '失败不缓存，允许重试');

  // 成功后缓存
  const val2 = get();
  assertEq(val2, 'ok', '成功后缓存');
  assertEq(attempts, 3, '成功后不再调用工厂');
}

// ── 不同类型 ──

console.log('不同类型');

{
  const getNum = lazy(() => 123);
  assertEq(getNum(), 123, '数字类型');

  const getArr = lazy(() => [1, 2, 3]);
  const arr = getArr();
  assertEq(arr.length, 3, '数组类型');
  assert(arr === getArr(), '返回同一引用');

  const getObj = lazy(() => ({ name: 'test' }));
  const obj = getObj();
  assertEq(obj.name, 'test', '对象类型');
  assert(obj === getObj(), '对象同一引用');
}

// ── undefined/null 值 ──

console.log('undefined/null 值');

{
  let count = 0;
  const getUndef = lazy(() => { count++; return undefined; });
  assertEq(getUndef(), undefined, 'undefined 被缓存');
  getUndef();
  assertEq(count, 1, 'undefined 值工厂只调用一次');

  let count2 = 0;
  const getNull = lazy(() => { count2++; return null; });
  assertEq(getNull(), null, 'null 被缓存');
  getNull();
  assertEq(count2, 1, 'null 值工厂只调用一次');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
