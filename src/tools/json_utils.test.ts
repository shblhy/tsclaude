import { describe, it } from 'node:test';
import assert from 'node:assert';
import { JSONUtils } from './json_utils.js';

describe('JSONUtils', () => {
  it('should stringify with pretty print', () => {
    const obj = { name: 'John', age: 30 };
    const result = JSONUtils.stringify(obj, true);
    assert.ok(result.includes('\n'));
  });

  it('should parse JSON safely', () => {
    const result = JSONUtils.parse('{"name":"John"}');
    assert.deepStrictEqual(result, { name: 'John' });
  });

  it('should return null for invalid JSON', () => {
    const result = JSONUtils.parse('invalid');
    assert.strictEqual(result, null);
  });

  it('should deep clone object', () => {
    const obj = { a: 1, b: { c: 2 } };
    const clone = JSONUtils.clone(obj);
    clone.b.c = 3;
    assert.strictEqual(obj.b.c, 2);
  });

  it('should check if valid JSON', () => {
    assert.strictEqual(JSONUtils.isValid('{"name":"John"}'), true);
    assert.strictEqual(JSONUtils.isValid('invalid'), false);
  });

  it('should minify JSON', () => {
    const json = '{\n  "name": "John"\n}';
    const result = JSONUtils.minify(json);
    assert.strictEqual(result, '{"name":"John"}');
  });

  it('should get nested value', () => {
    const obj = { a: { b: { c: 42 } } };
    assert.strictEqual(JSONUtils.get(obj, 'a.b.c'), 42);
  });

  it('should set nested value', () => {
    const obj = { a: { b: {} } };
    JSONUtils.set(obj, 'a.b.c', 42);
    assert.strictEqual(obj.a.b.c, 42);
  });
});
