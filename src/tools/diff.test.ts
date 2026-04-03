import { test } from 'node:test';
import assert from 'node:assert';
import { Diff } from './diff.js';

(async () => {
  await test('应该找到新增的项', () => {
    const result = Diff.arrays([1, 2], [1, 2, 3]);
    assert.deepStrictEqual(result.added, [3]);
    assert.deepStrictEqual(result.removed, []);
  });

  await test('应该找到删除的项', () => {
    const result = Diff.arrays([1, 2, 3], [1, 2]);
    assert.deepStrictEqual(result.added, []);
    assert.deepStrictEqual(result.removed, [3]);
  });

  await test('应该同时找到新增和删除的项', () => {
    const result = Diff.arrays([1, 2, 3], [2, 3, 4]);
    assert.deepStrictEqual(result.added, [4]);
    assert.deepStrictEqual(result.removed, [1]);
  });

  await test('应该对比对象', () => {
    const result = Diff.objects({ a: 1, b: 2 }, { a: 1, c: 3 });
    assert.deepStrictEqual(result.added, { c: 3 });
    assert.deepStrictEqual(result.removed, { b: 2 });
    assert.deepStrictEqual(result.changed, {});
  });

  await test('应该找到对象中变化的值', () => {
    const result = Diff.objects({ a: 1, b: 2 }, { a: 2, b: 2 });
    assert.deepStrictEqual(result.changed, { a: { old: 1, new: 2 } });
  });

  await test('应该对比字符串', () => {
    const result = Diff.strings('hello', 'hallo');
    assert.ok(result.length > 0);
  });

  console.log('✅ All tests passed');
})();
