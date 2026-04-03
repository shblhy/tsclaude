/**
 * TDD: ToolInputSchemaValidator - 工具输入 JSON Schema 校验器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolInputSchemaValidator, ValidationError } from './tool_input_schema_validator.js';

describe('ToolInputSchemaValidator', () => {
  const bashSchema = {
    type: 'object',
    properties: {
      command: { type: 'string' },
      timeout: { type: 'number' },
    },
    required: ['command'],
  } as const;

  it('passes valid input matching schema', () => {
    const v = new ToolInputSchemaValidator();
    const errors = v.validate({ command: 'ls -la', timeout: 30 }, bashSchema);
    assert.equal(errors.length, 0);
  });

  it('returns error for missing required field', () => {
    const v = new ToolInputSchemaValidator();
    const errors = v.validate({ timeout: 30 }, bashSchema);
    assert.equal(errors.length, 1);
    assert.ok(errors[0].path.includes('command'));
  });

  it('returns error for wrong type', () => {
    const v = new ToolInputSchemaValidator();
    const errors = v.validate({ command: 123 }, bashSchema);
    assert.equal(errors.length, 1);
    assert.equal(errors[0].path, 'command');
  });

  it('returns multiple errors when multiple fields invalid', () => {
    const v = new ToolInputSchemaValidator();
    const schema = {
      type: 'object',
      properties: {
        a: { type: 'string' },
        b: { type: 'number' },
      },
      required: ['a', 'b'],
    };
    const errors = v.validate({}, schema);
    assert.equal(errors.length, 2);
  });

  it('validates nested object', () => {
    const v = new ToolInputSchemaValidator();
    const schema = {
      type: 'object',
      properties: {
        opts: {
          type: 'object',
          properties: { flag: { type: 'boolean' } },
          required: ['flag'],
        },
      },
      required: ['opts'],
    };
    const errors = v.validate({ opts: { flag: 'yes' } }, schema);
    assert.equal(errors.length, 1);
    assert.ok(errors[0].path.includes('opts.flag'));
  });

  it('validates array items type', () => {
    const v = new ToolInputSchemaValidator();
    const schema = {
      type: 'object',
      properties: {
        tags: { type: 'array', items: { type: 'string' } },
      },
    };
    const errors = v.validate({ tags: ['a', 2, 'c'] }, schema);
    assert.equal(errors.length, 1);
    assert.ok(errors[0].path.includes('tags[1]'));
  });

  it('passes null for optional field not provided', () => {
    const v = new ToolInputSchemaValidator();
    const errors = v.validate({ command: 'echo hi' }, bashSchema);
    assert.equal(errors.length, 0);
  });

  it('validates enum values', () => {
    const v = new ToolInputSchemaValidator();
    const schema = {
      type: 'object',
      properties: {
        mode: { type: 'string', enum: ['read', 'write', 'append'] },
      },
      required: ['mode'],
    };
    const errors = v.validate({ mode: 'delete' }, schema);
    assert.equal(errors.length, 1);
    assert.ok(errors[0].message.includes('enum'));
  });

  it('isValid() returns true when no errors', () => {
    const v = new ToolInputSchemaValidator();
    assert.equal(v.isValid({ command: 'pwd' }, bashSchema), true);
  });

  it('isValid() returns false when errors exist', () => {
    const v = new ToolInputSchemaValidator();
    assert.equal(v.isValid({}, bashSchema), false);
  });
});
