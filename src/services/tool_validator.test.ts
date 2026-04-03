import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ToolValidator, ValidationRule } from './tool_validator.js';

describe('ToolValidator', () => {
  it('should validate required fields', () => {
    const validator = new ToolValidator({
      file_path: [ValidationRule.Required],
    });

    const result = validator.validate({ file_path: '/test.txt' });
    assert.strictEqual(result.valid, true);
  });

  it('should fail on missing required field', () => {
    const validator = new ToolValidator({
      file_path: [ValidationRule.Required],
    });

    const result = validator.validate({});
    assert.strictEqual(result.valid, false);
    assert.ok(result.errors.length > 0);
  });

  it('should validate string type', () => {
    const validator = new ToolValidator({
      name: [ValidationRule.String],
    });

    assert.strictEqual(validator.validate({ name: 'test' }).valid, true);
    assert.strictEqual(validator.validate({ name: 123 }).valid, false);
  });

  it('should validate number type', () => {
    const validator = new ToolValidator({
      age: [ValidationRule.Number],
    });

    assert.strictEqual(validator.validate({ age: 25 }).valid, true);
    assert.strictEqual(validator.validate({ age: 'twenty' }).valid, false);
  });

  it('should validate path format', () => {
    const validator = new ToolValidator({
      file_path: [ValidationRule.Path],
    });

    assert.strictEqual(validator.validate({ file_path: '/valid/path.txt' }).valid, true);
    assert.strictEqual(validator.validate({ file_path: '../../../etc/passwd' }).valid, false);
  });

  it('should validate multiple rules', () => {
    const validator = new ToolValidator({
      file_path: [ValidationRule.Required, ValidationRule.String, ValidationRule.Path],
    });

    assert.strictEqual(validator.validate({ file_path: '/test.txt' }).valid, true);
    assert.strictEqual(validator.validate({}).valid, false);
    assert.strictEqual(validator.validate({ file_path: 123 }).valid, false);
  });

  it('should validate custom rule', () => {
    const validator = new ToolValidator({
      email: [(value) => {
        if (typeof value !== 'string' || !value.includes('@')) {
          return 'Invalid email';
        }
        return null;
      }],
    });

    assert.strictEqual(validator.validate({ email: 'test@example.com' }).valid, true);
    assert.strictEqual(validator.validate({ email: 'invalid' }).valid, false);
  });

  it('should collect all errors', () => {
    const validator = new ToolValidator({
      name: [ValidationRule.Required, ValidationRule.String],
      age: [ValidationRule.Required, ValidationRule.Number],
    });

    const result = validator.validate({});
    assert.strictEqual(result.valid, false);
    assert.ok(result.errors.length >= 2);
  });
});
