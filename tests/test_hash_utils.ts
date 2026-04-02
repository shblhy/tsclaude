/**
 * 测试：哈希工具与 objectGroupBy
 *
 * 对应 Claude Code 的 hash.ts + objectGroupBy.ts
 * djb2 哈希 + 内容哈希 + objectGroupBy polyfill
 *
 * 运行方式：npx tsx tests/test_hash_utils.ts
 */
import {
  djb2Hash,
  hashContent,
  hashPair,
} from '../src/infra/hash_utils.js';
import { objectGroupBy } from '../src/infra/object_group_by.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// djb2Hash
// ============================================================
{
  test('djb2Hash 返回 number', typeof djb2Hash('hello') === 'number');
  test('djb2Hash 确定性', djb2Hash('hello') === djb2Hash('hello'));
  test('djb2Hash 不同输入不同', djb2Hash('hello') !== djb2Hash('world'));
  test('djb2Hash 空字符串', djb2Hash('') === 0);
  test('djb2Hash 32 位范围', Math.abs(djb2Hash('test string')) <= 2147483647);
}

// ============================================================
// hashContent
// ============================================================
{
  const h1 = hashContent('hello');
  const h2 = hashContent('hello');
  const h3 = hashContent('world');
  test('hashContent 返回字符串', typeof h1 === 'string');
  test('hashContent 确定性', h1 === h2);
  test('hashContent 不同输入不同', h1 !== h3);
  test('hashContent 非空', h1.length > 0);
}

// ============================================================
// hashPair
// ============================================================
{
  const p1 = hashPair('a', 'b');
  const p2 = hashPair('a', 'b');
  const p3 = hashPair('b', 'a');
  const p4 = hashPair('ab', '');
  test('hashPair 返回字符串', typeof p1 === 'string');
  test('hashPair 确定性', p1 === p2);
  test('hashPair 顺序敏感', p1 !== p3);
  test('hashPair 区分边界', p1 !== p4);
  test('hashPair 非空', p1.length > 0);
}

// ============================================================
// objectGroupBy 基本
// ============================================================
{
  const items = [1, 2, 3, 4, 5, 6];
  const result = objectGroupBy(items, n => n % 2 === 0 ? 'even' : 'odd');
  test('groupBy even', JSON.stringify(result.even) === '[2,4,6]');
  test('groupBy odd', JSON.stringify(result.odd) === '[1,3,5]');
}

// ============================================================
// objectGroupBy 字符串键
// ============================================================
{
  const items = ['apple', 'avocado', 'banana', 'blueberry'];
  const result = objectGroupBy(items, s => s[0]!);
  test('groupBy 字符串键 a', result.a?.length === 2);
  test('groupBy 字符串键 b', result.b?.length === 2);
}

// ============================================================
// objectGroupBy 空数组
// ============================================================
{
  const result = objectGroupBy([], () => 'x');
  test('groupBy 空数组', Object.keys(result).length === 0);
}

// ============================================================
// objectGroupBy 单元素
// ============================================================
{
  const result = objectGroupBy([42], () => 'only');
  test('groupBy 单元素', result.only?.length === 1 && result.only[0] === 42);
}

// ============================================================
// objectGroupBy index 参数
// ============================================================
{
  const items = ['a', 'b', 'c'];
  const result = objectGroupBy(items, (_, i) => i < 2 ? 'first' : 'rest');
  test('groupBy index first', result.first?.length === 2);
  test('groupBy index rest', result.rest?.length === 1);
}

// ============================================================
// objectGroupBy 保持顺序
// ============================================================
{
  const items = [3, 1, 4, 1, 5, 9, 2, 6];
  const result = objectGroupBy(items, n => n > 3 ? 'big' : 'small');
  test('groupBy 保持顺序', JSON.stringify(result.big) === '[4,5,9,6]');
  test('groupBy 保持顺序 small', JSON.stringify(result.small) === '[3,1,1,2]');
}

// ============================================================
// objectGroupBy 接受 Iterable
// ============================================================
{
  const set = new Set([1, 2, 3, 4]);
  const result = objectGroupBy(set, n => n % 2 === 0 ? 'even' : 'odd');
  test('groupBy Set', result.even?.length === 2 && result.odd?.length === 2);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nHash + groupBy tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
