/**
 * array_utils 测试
 *
 * 核心场景：
 * 1. intersperse - 插入分隔元素
 * 2. count - 计数满足条件的元素
 * 3. uniq - 去重保持顺序
 */

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

function assertDeepEqual(actual: unknown, expected: unknown, message: string) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${message}: expected ${e}, got ${a}`);
}

import { intersperse, count, uniq } from './array_utils.js';

(async () => {
  await test('intersperse 应在元素间插入分隔符', () => {
    const result = intersperse([1, 2, 3], () => 0);
    assertDeepEqual(result, [1, 0, 2, 0, 3], '结果不符');
  });

  await test('intersperse 单元素不插入分隔符', () => {
    const result = intersperse(['a'], () => '-');
    assertDeepEqual(result, ['a'], '单元素应原样返回');
  });

  await test('intersperse 空数组返回空数组', () => {
    const result = intersperse([], () => 0);
    assertDeepEqual(result, [], '空数组应返回空数组');
  });

  await test('intersperse 应传递正确的索引给分隔符', () => {
    const indices: number[] = [];
    intersperse([1, 2, 3], (i) => { indices.push(i); return 0; });
    assertDeepEqual(indices, [1, 2], '索引应从1开始');
  });

  await test('count 应计数满足条件的元素', () => {
    const result = count([1, 2, 3, 4, 5], x => x % 2 === 0);
    assert(result === 2, `期望2，得到${result}`);
  });

  await test('count 空数组返回0', () => {
    const result = count([], () => true);
    assert(result === 0, `期望0，得到${result}`);
  });

  await test('count 无匹配返回0', () => {
    const result = count([1, 3, 5], x => x % 2 === 0);
    assert(result === 0, `期望0，得到${result}`);
  });

  await test('count 全匹配返回数组长度', () => {
    const result = count([2, 4, 6], x => x % 2 === 0);
    assert(result === 3, `期望3，得到${result}`);
  });

  await test('uniq 应去除重复元素', () => {
    const result = uniq([1, 2, 2, 3, 1]);
    assertDeepEqual(result, [1, 2, 3], '结果不符');
  });

  await test('uniq 应保持首次出现顺序', () => {
    const result = uniq([3, 1, 2, 1, 3]);
    assertDeepEqual(result, [3, 1, 2], '顺序不符');
  });

  await test('uniq 空数组返回空数组', () => {
    assertDeepEqual(uniq([]), [], '空数组应返回空数组');
  });

  await test('uniq 支持字符串', () => {
    const result = uniq(['a', 'b', 'a', 'c']);
    assertDeepEqual(result, ['a', 'b', 'c'], '字符串去重不符');
  });

  await test('uniq 支持 Set 输入', () => {
    const result = uniq(new Set([1, 2, 3]));
    assertDeepEqual(result, [1, 2, 3], 'Set输入不符');
  });

  console.log('\n所有测试通过！');
})();
