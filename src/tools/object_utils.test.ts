import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ObjectUtils } from './object_utils.js';

describe('ObjectUtils', () => {
  it('should deep clone object', () => {
    const obj = { a: 1, b: { c: 2 } };
    const clone = ObjectUtils.deepClone(obj);
    clone.b.c = 3;
    assert.strictEqual(obj.b.c, 2);
  });

  it('should merge objects', () => {
    const result = ObjectUtils.merge({ a: 1, b: 2 }, { b: 3, c: 4 });
    assert.deepStrictEqual(result, { a: 1, b: 3, c: 4 });
  });

  it('should pick properties', () => {
    const obj = { a: 1, b: 2, c: 3 };
    const result = ObjectUtils.pick(obj, ['a', 'c']);
    assert.deepStrictEqual(result, { a: 1, c: 3 });
  });

  it('should omit properties', () => {
    const obj = { a: 1, b: 2, c: 3 };
    const result = ObjectUtils.omit(obj, ['b']);
    assert.deepStrictEqual(result, { a: 1, c: 3 });
  });

  it('should check if empty', () => {
    assert.strictEqual(ObjectUtils.isEmpty({}), true);
    assert.strictEqual(ObjectUtils.isEmpty({ a: 1 }), false);
  });

  it('should get nested value', () => {
    const obj = { a: { b: { c: 42 } } };
    assert.strictEqual(ObjectUtils.get(obj, 'a.b.c'), 42);
    assert.strictEqual(ObjectUtils.get(obj, 'a.b.d'), undefined);
  });

  it('should set nested value', () => {
    const obj = { a: { b: {} } };
    ObjectUtils.set(obj, 'a.b.c', 42);
    assert.strictEqual(obj.a.b.c, 42);
  });

  it('should get keys', () => {
    const obj = { a: 1, b: 2 };
    assert.deepStrictEqual(ObjectUtils.keys(obj), ['a', 'b']);
  });

  it('should get values', () => {
    const obj = { a: 1, b: 2 };
    assert.deepStrictEqual(ObjectUtils.values(obj), [1, 2]);
  });
});
