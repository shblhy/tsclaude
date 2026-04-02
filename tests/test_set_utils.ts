/**
 * 测试：Set 工具集
 *
 * 对应 Claude Code 的 set.ts
 * 高性能 Set 操作：difference, intersects, every, union
 *
 * 运行方式：npx tsx tests/test_set_utils.ts
 */
import {
  difference,
  intersects,
  every,
  union,
} from '../src/infra/set_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// difference
// ============================================================
{
  const a = new Set([1, 2, 3, 4]);
  const b = new Set([2, 4]);
  const result = difference(a, b);
  test('difference 基本', result.size === 2);
  test('difference 包含 1', result.has(1));
  test('difference 包含 3', result.has(3));
  test('difference 不含 2', !result.has(2));
  test('difference 不含 4', !result.has(4));
}

{
  const result = difference(new Set([1, 2]), new Set([1, 2]));
  test('difference 完全相同', result.size === 0);
}

{
  const result = difference(new Set([1, 2, 3]), new Set<number>());
  test('difference b 为空', result.size === 3);
}

{
  const result = difference(new Set<number>(), new Set([1, 2]));
  test('difference a 为空', result.size === 0);
}

{
  const result = difference(new Set<number>(), new Set<number>());
  test('difference 双空', result.size === 0);
}

{
  const result = difference(new Set([1, 2]), new Set([3, 4]));
  test('difference 无交集', result.size === 2);
}

{
  const a = new Set(['a', 'b', 'c']);
  const b = new Set(['b']);
  const result = difference(a, b);
  test('difference 字符串', result.size === 2 && result.has('a') && result.has('c'));
}

// ============================================================
// intersects
// ============================================================
{
  test('intersects 有交集', intersects(new Set([1, 2, 3]), new Set([3, 4, 5])));
  test('intersects 无交集', !intersects(new Set([1, 2]), new Set([3, 4])));
  test('intersects a 空', !intersects(new Set<number>(), new Set([1])));
  test('intersects b 空', !intersects(new Set([1]), new Set<number>()));
  test('intersects 双空', !intersects(new Set<number>(), new Set<number>()));
  test('intersects 完全重合', intersects(new Set([1, 2]), new Set([1, 2])));
  test('intersects 单元素交', intersects(new Set([1]), new Set([1])));
}

// ============================================================
// every
// ============================================================
{
  test('every 子集', every(new Set([1, 2]), new Set([1, 2, 3])));
  test('every 相等', every(new Set([1, 2, 3]), new Set([1, 2, 3])));
  test('every 非子集', !every(new Set([1, 2, 4]), new Set([1, 2, 3])));
  test('every a 空', every(new Set<number>(), new Set([1, 2])));
  test('every b 空 a 非空', !every(new Set([1]), new Set<number>()));
  test('every 双空', every(new Set<number>(), new Set<number>()));
}

// ============================================================
// union
// ============================================================
{
  const result = union(new Set([1, 2]), new Set([3, 4]));
  test('union 无交集', result.size === 4);
  test('union 包含所有', result.has(1) && result.has(2) && result.has(3) && result.has(4));
}

{
  const result = union(new Set([1, 2, 3]), new Set([2, 3, 4]));
  test('union 有交集', result.size === 4);
}

{
  const result = union(new Set<number>(), new Set([1, 2]));
  test('union a 空', result.size === 2);
}

{
  const result = union(new Set([1, 2]), new Set<number>());
  test('union b 空', result.size === 2);
}

{
  const result = union(new Set<number>(), new Set<number>());
  test('union 双空', result.size === 0);
}

{
  const result = union(new Set([1, 2]), new Set([1, 2]));
  test('union 完全重合', result.size === 2);
}

// ============================================================
// 不修改原始 Set
// ============================================================
{
  const a = new Set([1, 2, 3]);
  const b = new Set([2, 3, 4]);
  difference(a, b);
  union(a, b);
  test('原始 Set 不变 a', a.size === 3);
  test('原始 Set 不变 b', b.size === 3);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nSet utils tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
