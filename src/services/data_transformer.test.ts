/**
 * DataTransformer 单元测试
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DataTransformer } from './data_transformer.js';

describe('DataTransformer', () => {
  it('pick 选取指定字段', () => {
    const result = DataTransformer.pick({ a: 1, b: 2, c: 3 }, ['a', 'c']);
    assert.deepEqual(result, { a: 1, c: 3 });
  });

  it('omit 排除指定字段', () => {
    const result = DataTransformer.omit({ a: 1, b: 2, c: 3 }, ['b']);
    assert.deepEqual(result, { a: 1, c: 3 });
  });

  it('rename 重命名字段', () => {
    const result = DataTransformer.rename({ firstName: 'John', age: 30 }, { firstName: 'name' });
    assert.deepEqual(result, { name: 'John', age: 30 });
  });

  it('flatten 展平嵌套对象（一层）', () => {
    const result = DataTransformer.flatten({ a: { b: 1, c: 2 }, d: 3 });
    assert.equal(result['a.b'], 1);
    assert.equal(result['a.c'], 2);
    assert.equal(result['d'], 3);
  });

  it('mapValues 转换所有值', () => {
    const result = DataTransformer.mapValues({ x: 1, y: 2 }, v => v * 10);
    assert.deepEqual(result, { x: 10, y: 20 });
  });

  it('filterKeys 按条件过滤字段', () => {
    const result = DataTransformer.filterKeys({ a: 1, b: 2, c: 3 }, k => k !== 'b');
    assert.deepEqual(result, { a: 1, c: 3 });
  });

  it('camelToSnake 驼峰转下划线', () => {
    const result = DataTransformer.camelToSnake({ firstName: 'Jane', lastName: 'Doe' });
    assert.deepEqual(result, { first_name: 'Jane', last_name: 'Doe' });
  });

  it('snakeToCamel 下划线转驼峰', () => {
    const result = DataTransformer.snakeToCamel({ first_name: 'Jane', last_name: 'Doe' });
    assert.deepEqual(result, { firstName: 'Jane', lastName: 'Doe' });
  });

  it('groupBy 按字段分组', () => {
    const items = [
      { type: 'fruit', name: 'apple' },
      { type: 'veggie', name: 'carrot' },
      { type: 'fruit', name: 'banana' },
    ];
    const grouped = DataTransformer.groupBy(items, 'type');
    assert.equal(grouped['fruit'].length, 2);
    assert.equal(grouped['veggie'].length, 1);
  });
});
