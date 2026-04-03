/**
 * JsonSchemaGenerator TDD 测试
 * 从示例数据生成 JSON Schema：string/number/boolean/null/object/array
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { JsonSchemaGenerator } from './json_schema_generator.js';

describe('JsonSchemaGenerator.generate – primitives', () => {
  it('infers string type', () => {
    const schema = JsonSchemaGenerator.generate('hello');
    assert.equal(schema.type, 'string');
  });

  it('infers number type', () => {
    const schema = JsonSchemaGenerator.generate(42);
    assert.equal(schema.type, 'number');
  });

  it('infers boolean type', () => {
    const schema = JsonSchemaGenerator.generate(true);
    assert.equal(schema.type, 'boolean');
  });

  it('infers null type', () => {
    const schema = JsonSchemaGenerator.generate(null);
    assert.equal(schema.type, 'null');
  });
});

describe('JsonSchemaGenerator.generate – objects', () => {
  it('infers object type with properties', () => {
    const schema = JsonSchemaGenerator.generate({ name: 'Alice', age: 30 });
    assert.equal(schema.type, 'object');
    assert.ok(schema.properties !== undefined);
    assert.equal(schema.properties!['name'].type, 'string');
    assert.equal(schema.properties!['age'].type, 'number');
  });

  it('includes required array with all keys', () => {
    const schema = JsonSchemaGenerator.generate({ x: 1, y: 2 });
    assert.ok(Array.isArray(schema.required));
    assert.ok(schema.required!.includes('x'));
    assert.ok(schema.required!.includes('y'));
  });

  it('handles nested objects recursively', () => {
    const schema = JsonSchemaGenerator.generate({ user: { id: 1, name: 'Bob' } });
    assert.equal(schema.type, 'object');
    const userSchema = schema.properties!['user'];
    assert.equal(userSchema.type, 'object');
    assert.equal(userSchema.properties!['id'].type, 'number');
    assert.equal(userSchema.properties!['name'].type, 'string');
  });

  it('handles empty object', () => {
    const schema = JsonSchemaGenerator.generate({});
    assert.equal(schema.type, 'object');
    assert.deepEqual(schema.properties, {});
    // Empty required should be undefined or empty
    assert.ok(!schema.required || schema.required.length === 0);
  });
});

describe('JsonSchemaGenerator.generate – arrays', () => {
  it('infers array type', () => {
    const schema = JsonSchemaGenerator.generate([1, 2, 3]);
    assert.equal(schema.type, 'array');
  });

  it('infers items type from first element', () => {
    const schema = JsonSchemaGenerator.generate(['a', 'b', 'c']);
    assert.equal(schema.type, 'array');
    assert.equal(schema.items!.type, 'string');
  });

  it('handles empty array (no items inference)', () => {
    const schema = JsonSchemaGenerator.generate([]);
    assert.equal(schema.type, 'array');
    // items may be undefined for empty array
  });

  it('infers items type for object array', () => {
    const schema = JsonSchemaGenerator.generate([{ id: 1 }, { id: 2 }]);
    assert.equal(schema.type, 'array');
    assert.equal(schema.items!.type, 'object');
  });

  it('handles array of booleans', () => {
    const schema = JsonSchemaGenerator.generate([true, false]);
    assert.equal(schema.items!.type, 'boolean');
  });
});

describe('JsonSchemaGenerator.generate – mixed values', () => {
  it('generates schema for complex nested structure', () => {
    const data = {
      id: 42,
      name: 'test',
      active: true,
      tags: ['a', 'b'],
      meta: { created: '2024-01-01' },
    };
    const schema = JsonSchemaGenerator.generate(data);
    assert.equal(schema.type, 'object');
    assert.equal(schema.properties!['id'].type, 'number');
    assert.equal(schema.properties!['name'].type, 'string');
    assert.equal(schema.properties!['active'].type, 'boolean');
    assert.equal(schema.properties!['tags'].type, 'array');
    assert.equal(schema.properties!['meta'].type, 'object');
  });
});
