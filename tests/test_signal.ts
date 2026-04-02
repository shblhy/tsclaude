/**
 * 测试：Signal 事件原语
 *
 * 对应 Claude Code 的 signal.ts
 * 轻量级事件订阅/发布原语
 *
 * 运行方式：npx tsx tests/test_signal.ts
 */
import { createSignal, type Signal } from '../src/infra/signal.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 基本创建
// ============================================================
{
  const signal = createSignal();
  test('创建成功', signal !== undefined);
  test('有 subscribe', typeof signal.subscribe === 'function');
  test('有 emit', typeof signal.emit === 'function');
  test('有 clear', typeof signal.clear === 'function');
}

// ============================================================
// Test 2: 订阅和发布（无参数）
// ============================================================
{
  const signal = createSignal();
  let called = false;
  signal.subscribe(() => { called = true; });
  signal.emit();
  test('无参数发布', called);
}

// ============================================================
// Test 3: 订阅和发布（带参数）
// ============================================================
{
  const signal = createSignal<[string, number]>();
  let receivedArgs: [string, number] | null = null;
  signal.subscribe((s, n) => { receivedArgs = [s, n]; });
  signal.emit('hello', 42);
  test('带参数发布-字符串', receivedArgs?.[0] === 'hello');
  test('带参数发布-数字', receivedArgs?.[1] === 42);
}

// ============================================================
// Test 4: 多个订阅者
// ============================================================
{
  const signal = createSignal();
  let count = 0;
  signal.subscribe(() => { count++; });
  signal.subscribe(() => { count++; });
  signal.subscribe(() => { count++; });
  signal.emit();
  test('多个订阅者全部通知', count === 3);
}

// ============================================================
// Test 5: 取消订阅
// ============================================================
{
  const signal = createSignal();
  let count = 0;
  const unsub = signal.subscribe(() => { count++; });
  signal.emit(); // count = 1
  unsub();
  signal.emit(); // 不应再增加
  test('取消订阅后不再通知', count === 1);
}

// ============================================================
// Test 6: 取消部分订阅
// ============================================================
{
  const signal = createSignal();
  const calls: string[] = [];
  const unsub1 = signal.subscribe(() => { calls.push('a'); });
  signal.subscribe(() => { calls.push('b'); });
  signal.emit(); // ['a', 'b']
  unsub1();
  signal.emit(); // ['a', 'b', 'b']
  test('取消部分订阅 a 不再调用', calls.filter(c => c === 'a').length === 1);
  test('取消部分订阅 b 仍调用', calls.filter(c => c === 'b').length === 2);
}

// ============================================================
// Test 7: clear 清除所有订阅
// ============================================================
{
  const signal = createSignal();
  let count = 0;
  signal.subscribe(() => { count++; });
  signal.subscribe(() => { count++; });
  signal.clear();
  signal.emit();
  test('clear 后无通知', count === 0);
}

// ============================================================
// Test 8: 多次 emit
// ============================================================
{
  const signal = createSignal<[number]>();
  const values: number[] = [];
  signal.subscribe((v) => { values.push(v); });
  signal.emit(1);
  signal.emit(2);
  signal.emit(3);
  test('多次 emit', values.length === 3);
  test('emit 顺序正确', values[0] === 1 && values[1] === 2 && values[2] === 3);
}

// ============================================================
// Test 9: 无订阅者 emit 不报错
// ============================================================
{
  const signal = createSignal();
  let threw = false;
  try { signal.emit(); } catch { threw = true; }
  test('无订阅者 emit 不报错', !threw);
}

// ============================================================
// Test 10: 重复取消订阅无害
// ============================================================
{
  const signal = createSignal();
  const unsub = signal.subscribe(() => {});
  unsub();
  unsub(); // 第二次不应报错
  let threw = false;
  try { signal.emit(); } catch { threw = true; }
  test('重复取消订阅无害', !threw);
}

// ============================================================
// Test 11: 订阅者中抛异常不影响其他
// ============================================================
{
  const signal = createSignal();
  const calls: string[] = [];
  signal.subscribe(() => { calls.push('a'); });
  signal.subscribe(() => { throw new Error('oops'); });
  signal.subscribe(() => { calls.push('c'); });

  // 注意：原始实现不 catch，所以异常会冒泡
  // 但 a 应该已经被调用了
  let threw = false;
  try { signal.emit(); } catch { threw = true; }
  test('订阅者 a 被调用', calls.includes('a'));
  // 由于没有 try-catch，c 可能不会被调用
  test('异常会冒泡', threw);
}

// ============================================================
// Test 12: 类型安全 - 单参数
// ============================================================
{
  const signal = createSignal<[string]>();
  let received = '';
  signal.subscribe((s) => { received = s; });
  signal.emit('typed');
  test('类型安全单参数', received === 'typed');
}

// ============================================================
// Test 13: 类型安全 - 对象参数
// ============================================================
{
  const signal = createSignal<[{ name: string; value: number }]>();
  let received: { name: string; value: number } | null = null;
  signal.subscribe((obj) => { received = obj; });
  signal.emit({ name: 'test', value: 123 });
  test('对象参数 name', received?.name === 'test');
  test('对象参数 value', received?.value === 123);
}

// ============================================================
// Test 14: 在 emit 中取消订阅
// ============================================================
{
  const signal = createSignal();
  let count = 0;
  const unsub = signal.subscribe(() => {
    count++;
    unsub(); // 在回调中取消
  });
  signal.emit();
  signal.emit(); // 第二次不应调用
  test('emit 中取消订阅', count === 1);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nSignal tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
