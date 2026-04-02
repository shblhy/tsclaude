/**
 * 测试：CircularBuffer 环形缓冲区
 *
 * 对应 Claude Code 的 CircularBuffer.ts
 * 固定大小的环形缓冲区，自动淘汰最旧元素
 *
 * 运行方式：npx tsx tests/test_circular_buffer.ts
 */
import { CircularBuffer } from '../src/infra/circular_buffer.js';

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
  const buf = new CircularBuffer<number>(5);
  test('初始长度为 0', buf.length() === 0);
  test('初始 toArray 为空', buf.toArray().length === 0);
}

// ============================================================
// Test 2: add 与 length
// ============================================================
{
  const buf = new CircularBuffer<number>(3);
  buf.add(1);
  test('add 1 后长度 1', buf.length() === 1);
  buf.add(2);
  buf.add(3);
  test('add 3 后长度 3', buf.length() === 3);
}

// ============================================================
// Test 3: toArray 顺序
// ============================================================
{
  const buf = new CircularBuffer<string>(5);
  buf.add('a');
  buf.add('b');
  buf.add('c');
  const arr = buf.toArray();
  test('toArray 长度', arr.length === 3);
  test('toArray 顺序', arr[0] === 'a' && arr[1] === 'b' && arr[2] === 'c');
}

// ============================================================
// Test 4: 溢出淘汰最旧元素
// ============================================================
{
  const buf = new CircularBuffer<number>(3);
  buf.add(1);
  buf.add(2);
  buf.add(3);
  buf.add(4); // 淘汰 1
  test('溢出后长度不超 capacity', buf.length() === 3);
  const arr = buf.toArray();
  test('溢出后最旧被淘汰', arr[0] === 2 && arr[1] === 3 && arr[2] === 4);
}

// ============================================================
// Test 5: 多次溢出
// ============================================================
{
  const buf = new CircularBuffer<number>(3);
  for (let i = 1; i <= 10; i++) buf.add(i);
  const arr = buf.toArray();
  test('多次溢出后长度', buf.length() === 3);
  test('多次溢出后保留最新 3 个', arr[0] === 8 && arr[1] === 9 && arr[2] === 10);
}

// ============================================================
// Test 6: getRecent
// ============================================================
{
  const buf = new CircularBuffer<number>(5);
  for (let i = 1; i <= 5; i++) buf.add(i);
  const recent3 = buf.getRecent(3);
  test('getRecent 长度', recent3.length === 3);
  test('getRecent 返回最新', recent3[0] === 3 && recent3[1] === 4 && recent3[2] === 5);
}

// ============================================================
// Test 7: getRecent 超过 size
// ============================================================
{
  const buf = new CircularBuffer<number>(10);
  buf.add(1);
  buf.add(2);
  const recent = buf.getRecent(5);
  test('getRecent 超 size 返回全部', recent.length === 2);
  test('getRecent 超 size 值正确', recent[0] === 1 && recent[1] === 2);
}

// ============================================================
// Test 8: getRecent 溢出后
// ============================================================
{
  const buf = new CircularBuffer<number>(3);
  for (let i = 1; i <= 7; i++) buf.add(i);
  const recent2 = buf.getRecent(2);
  test('溢出后 getRecent 长度', recent2.length === 2);
  test('溢出后 getRecent 值', recent2[0] === 6 && recent2[1] === 7);
}

// ============================================================
// Test 9: getRecent(0)
// ============================================================
{
  const buf = new CircularBuffer<number>(5);
  buf.add(1);
  test('getRecent(0) 返回空', buf.getRecent(0).length === 0);
}

// ============================================================
// Test 10: addAll
// ============================================================
{
  const buf = new CircularBuffer<number>(5);
  buf.addAll([1, 2, 3]);
  test('addAll 后长度', buf.length() === 3);
  test('addAll 值正确', JSON.stringify(buf.toArray()) === '[1,2,3]');
}

// ============================================================
// Test 11: addAll 溢出
// ============================================================
{
  const buf = new CircularBuffer<number>(3);
  buf.addAll([1, 2, 3, 4, 5]);
  test('addAll 溢出后长度', buf.length() === 3);
  test('addAll 溢出后值', JSON.stringify(buf.toArray()) === '[3,4,5]');
}

// ============================================================
// Test 12: clear
// ============================================================
{
  const buf = new CircularBuffer<number>(5);
  buf.addAll([1, 2, 3]);
  buf.clear();
  test('clear 后长度 0', buf.length() === 0);
  test('clear 后 toArray 空', buf.toArray().length === 0);
}

// ============================================================
// Test 13: clear 后可继续使用
// ============================================================
{
  const buf = new CircularBuffer<number>(3);
  buf.addAll([1, 2, 3]);
  buf.clear();
  buf.add(10);
  buf.add(20);
  test('clear 后继续 add', buf.length() === 2);
  test('clear 后值正确', JSON.stringify(buf.toArray()) === '[10,20]');
}

// ============================================================
// Test 14: capacity 为 1
// ============================================================
{
  const buf = new CircularBuffer<string>(1);
  buf.add('a');
  test('容量 1 长度', buf.length() === 1);
  test('容量 1 值', buf.toArray()[0] === 'a');
  buf.add('b');
  test('容量 1 覆盖', buf.toArray()[0] === 'b');
  test('容量 1 长度不变', buf.length() === 1);
}

// ============================================================
// Test 15: 类型安全 - 对象
// ============================================================
{
  const buf = new CircularBuffer<{ id: number; name: string }>(2);
  buf.add({ id: 1, name: 'Alice' });
  buf.add({ id: 2, name: 'Bob' });
  const arr = buf.toArray();
  test('对象存储', arr[0]?.name === 'Alice' && arr[1]?.name === 'Bob');
}

// ============================================================
// Test 16: getRecent 全部
// ============================================================
{
  const buf = new CircularBuffer<number>(5);
  buf.addAll([1, 2, 3, 4, 5]);
  const all = buf.getRecent(5);
  test('getRecent 全部', JSON.stringify(all) === '[1,2,3,4,5]');
}

// ============================================================
// Test 17: 空 buffer getRecent
// ============================================================
{
  const buf = new CircularBuffer<number>(5);
  test('空 buffer getRecent', buf.getRecent(3).length === 0);
}

// ============================================================
// Test 18: 精确边界 - 恰好填满
// ============================================================
{
  const buf = new CircularBuffer<number>(3);
  buf.add(1);
  buf.add(2);
  buf.add(3);
  test('恰好填满 toArray', JSON.stringify(buf.toArray()) === '[1,2,3]');
  test('恰好填满 getRecent', JSON.stringify(buf.getRecent(3)) === '[1,2,3]');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nCircularBuffer tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
