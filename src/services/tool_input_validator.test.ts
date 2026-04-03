/**
 * TDD: ToolInputValidator 测试
 *
 * 覆盖：
 * - validateToolInput 有效输入通过验证
 * - type 不匹配返回错误
 * - required 字段缺失返回错误
 * - string minLength/maxLength 约束
 * - number minimum/maximum 约束
 * - enum 验证枚举值
 * - additionalProperties: false 禁止额外字段
 * - 嵌套 object 递归验证
 * - 多错误同时返回
 * - ToolInputValidator 类绑定 toolName 和 schema
 */
import { describe, it, expect } from 'vitest';
import { validateToolInput, ToolInputValidator } from './tool_input_validator';

describe('validateToolInput', () => {
  it('returns valid for empty schema and empty object', () => {
    const result = validateToolInput({}, {});
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('returns valid for matching type', () => {
    const result = validateToolInput(
      { name: 'hello' },
      { type: 'object', properties: { name: { type: 'string' } } },
    );
    expect(result.valid).toBe(true);
  });

  it('returns error for wrong property type', () => {
    const result = validateToolInput(
      { count: 'not-a-number' },
      { type: 'object', properties: { count: { type: 'number' } } },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0]).toContain('count');
  });

  it('returns error for missing required field', () => {
    const result = validateToolInput(
      {},
      { type: 'object', required: ['name'] },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('name'))).toBe(true);
  });

  it('returns multiple errors for multiple missing required fields', () => {
    const result = validateToolInput(
      {},
      { type: 'object', required: ['a', 'b', 'c'] },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBe(3);
  });

  it('returns error for string shorter than minLength', () => {
    const result = validateToolInput(
      { name: 'ab' },
      { type: 'object', properties: { name: { type: 'string', minLength: 5 } } },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('name'))).toBe(true);
  });

  it('returns error for string longer than maxLength', () => {
    const result = validateToolInput(
      { name: 'abcdefghij' },
      { type: 'object', properties: { name: { type: 'string', maxLength: 5 } } },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('name'))).toBe(true);
  });

  it('passes string matching minLength/maxLength', () => {
    const result = validateToolInput(
      { name: 'hello' },
      { type: 'object', properties: { name: { type: 'string', minLength: 3, maxLength: 10 } } },
    );
    expect(result.valid).toBe(true);
  });

  it('returns error for number below minimum', () => {
    const result = validateToolInput(
      { age: -1 },
      { type: 'object', properties: { age: { type: 'number', minimum: 0 } } },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('age'))).toBe(true);
  });

  it('returns error for number above maximum', () => {
    const result = validateToolInput(
      { score: 150 },
      { type: 'object', properties: { score: { type: 'number', maximum: 100 } } },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('score'))).toBe(true);
  });

  it('returns error for value not in enum', () => {
    const result = validateToolInput(
      { mode: 'invalid' },
      { type: 'object', properties: { mode: { type: 'string', enum: ['a', 'b', 'c'] } } },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('mode'))).toBe(true);
  });

  it('passes value in enum', () => {
    const result = validateToolInput(
      { mode: 'b' },
      { type: 'object', properties: { mode: { type: 'string', enum: ['a', 'b', 'c'] } } },
    );
    expect(result.valid).toBe(true);
  });

  it('returns error for additional properties when disallowed', () => {
    const result = validateToolInput(
      { allowed: 'yes', extra: 'no' },
      {
        type: 'object',
        properties: { allowed: { type: 'string' } },
        additionalProperties: false,
      },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('extra'))).toBe(true);
  });

  it('allows additional properties by default', () => {
    const result = validateToolInput(
      { defined: 'yes', extra: 'also yes' },
      { type: 'object', properties: { defined: { type: 'string' } } },
    );
    expect(result.valid).toBe(true);
  });

  it('validates nested object properties recursively', () => {
    const result = validateToolInput(
      { nested: { value: 'not-a-number' } },
      {
        type: 'object',
        properties: {
          nested: {
            type: 'object',
            properties: {
              value: { type: 'number' },
            },
          },
        },
      },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('value'))).toBe(true);
  });

  it('accumulates multiple errors from different validations', () => {
    const result = validateToolInput(
      { name: 'x', score: 200 },
      {
        type: 'object',
        required: ['required_field'],
        properties: {
          name: { type: 'string', minLength: 5 },
          score: { type: 'number', maximum: 100 },
        },
      },
    );
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(3); // missing required + minLength + maximum
  });
});

describe('ToolInputValidator class', () => {
  it('has correct name from constructor', () => {
    const validator = new ToolInputValidator('ReadFile', {});
    expect(validator.name).toBe('ReadFile');
  });

  it('validate delegates to validateToolInput', () => {
    const validator = new ToolInputValidator('TestTool', {
      type: 'object',
      required: ['path'],
      properties: { path: { type: 'string' } },
    });

    const valid = validator.validate({ path: '/some/path' });
    expect(valid.valid).toBe(true);

    const invalid = validator.validate({});
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.some(e => e.includes('path'))).toBe(true);
  });

  it('reusable across multiple validate calls', () => {
    const validator = new ToolInputValidator('Counter', {
      type: 'object',
      properties: { n: { type: 'number', minimum: 0, maximum: 10 } },
    });

    expect(validator.validate({ n: 5 }).valid).toBe(true);
    expect(validator.validate({ n: -1 }).valid).toBe(false);
    expect(validator.validate({ n: 11 }).valid).toBe(false);
    expect(validator.validate({ n: 0 }).valid).toBe(true);
  });
});
