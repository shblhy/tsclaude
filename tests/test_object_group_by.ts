/**
 * 测试：objectGroupBy - 对象分组工具
 *
 * Cycle 64：基本分组、空输入、index 参数、多组、单组
 */

import { objectGroupBy } from '../src/infra/object_group_by.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本分组 ──

console.log('基本分组');

{
  const items = [
    { type: 'fruit', name: 'apple' },
    { type: 'vegetable', name: 'carrot' },
    { type: 'fruit', name: 'banana' },
    { type: 'vegetable', name: 'broccoli' },
  ];

  const grouped = objectGroupBy(items, (item) => item.type);
  assertEq(grouped['fruit']!.length, 2, '水果 2 个');
  assertEq(grouped['vegetable']!.length, 2, '蔬菜 2 个');
  assertEq(grouped['fruit']![0].name, 'apple', '第一个水果');
  assertEq(grouped['fruit']![1].name, 'banana', '第二个水果');
}

// ── 数字分组 ──

console.log('数字分组');

{
  const nums = [1, 2, 3, 4, 5, 6];
  const grouped = objectGroupBy(nums, (n) => n % 2 === 0 ? 'even' : 'odd');
  assertEq(grouped['even']!.length, 3, '偶数 3 个');
  assertEq(grouped['odd']!.length, 3, '奇数 3 个');
  assert(grouped['even']!.includes(2), '偶数包含 2');
  assert(grouped['odd']!.includes(1), '奇数包含 1');
}

// ── 空输入 ──

console.log('空输入');

{
  const grouped = objectGroupBy([] as string[], (s) => s);
  assertEq(Object.keys(grouped).length, 0, '空数组返回空对象');
}

// ── index 参数 ──

console.log('index 参数');

{
  const items = ['a', 'b', 'c', 'd'];
  const grouped = objectGroupBy(items, (_item, index) => index < 2 ? 'first' : 'second');
  assertEq(grouped['first']!.length, 2, '前两个一组');
  assertEq(grouped['second']!.length, 2, '后两个一组');
}

// ── 单组 ──

console.log('单组');

{
  const items = [1, 2, 3];
  const grouped = objectGroupBy(items, () => 'all');
  assertEq(grouped['all']!.length, 3, '全部归同一组');
}

// ── null prototype ──

console.log('null prototype');

{
  const grouped = objectGroupBy([1], () => 'key');
  assertEq(Object.getPrototypeOf(grouped), null, '返回 null-prototype 对象');
  assert(!('toString' in grouped), '无 toString 属性');
}

// ── 可迭代对象 ──

console.log('可迭代对象');

{
  const set = new Set([1, 2, 3, 4]);
  const grouped = objectGroupBy(set, (n) => n > 2 ? 'big' : 'small');
  assertEq(grouped['big']!.length, 2, 'Set: 大数 2 个');
  assertEq(grouped['small']!.length, 2, 'Set: 小数 2 个');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
